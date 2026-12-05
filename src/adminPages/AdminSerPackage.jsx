import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
    AlertCircle,
    CalendarDays,
    CheckCircle2,
    Filter,
    ImagePlus,
    Layers,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Sparkles,
    Trash2,
    Upload,
    X,
} from "lucide-react";
import { serviceCategoryUrl, serviceUrl } from "../config/config";
import { handleAdminAuthError } from "./adminAuthGuard";
import fallbackImg from "../assets/fallback.jpeg";
import RichTextEditor from "../component/RichTextEditor";
import { isEmptyRichHtml, normalizeRichHtml, sanitizeRichHtml, stripHtml } from "../utils/richText";
import { getServiceImages } from "../utils/serviceImages";

const TOKEN_KEY = "admin_gupt";
const MAX_IMG_BYTES = 200 * 1024;
const MAX_IMG_COUNT = 5;
const knownCategoryLabels = {
    regular_puja: "Regular Puja",
    havan: "Havan / Yagya",
    seva: "Seva",
    special_puja: "Special / Festival Puja",
};
const formatCategoryLabel = (name = "") => knownCategoryLabels[name] || name;
const isRegularPujaCategory = (name = "") =>
    String(name).trim().toLowerCase().replace(/\s+/g, "_") === "regular_puja";

const frequencies = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "half_yearly", label: "Half-yearly" },
    { value: "yearly", label: "Yearly" },
];
const fieldClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-[#e7c66b] focus:ring-2 focus:ring-[#e7c66b]/20";
const labelClass = "mb-2 block text-[11px] font-semibold uppercase tracking-wider text-gray-500";
const emptyForm = {
    serviceName: "",
    category: "static",
    serviceCategory: "",
    order: "",
    serviceDescription: "",
    status: "published",
    active: true,
    startDate: "",
    endDate: "",
    serviceAmounts: [{ amount: "", label: "", frequency: "", serviceSubCategory: "" }],
    serviceBenefits: [""],
    serviceRules: [""],
};

const getSortableOrder = (value) => (
    value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value))
        ? Number(value)
        : Number.MAX_SAFE_INTEGER
);

const formatCurrency = (amount) => new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
}).format(Number(amount) || 0);

const formatDate = (date) => (
    date
        ? new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : "N/A"
);

const toDatetimeLocal = (value) => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const getSubCategoryId = (value) => {
    const id = value && typeof value === "object" ? value._id : value;
    return id?.toString().trim() || "";
};

const requestPackages = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const response = await axios.get(serviceUrl.adminAll, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.data?.success) throw new Error("Unable to fetch services.");
    return response.data.packages || [];
};

const requestCategories = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const response = await axios.get(serviceCategoryUrl.list, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.data?.success) throw new Error("Unable to fetch service categories.");
    return response.data.serviceCategories || [];
};

const requestSubCategories = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const response = await axios.get(serviceUrl.subCategories, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.data?.success) throw new Error("Unable to fetch service subcategories.");
    return response.data.serviceSubCategories || [];
};

const AdminServicePage = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [packages, setPackages] = useState([]);
    const [categories, setCategories] = useState([]);
    const [categoryError, setCategoryError] = useState("");
    const [subCategories, setSubCategories] = useState([]);
    const [subCategoryError, setSubCategoryError] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);
    const [imageFiles, setImageFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [imageError, setImageError] = useState("");
    const previewUrlsRef = useRef([]);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        previewUrlsRef.current = imagePreviews;
    }, [imagePreviews]);

    useEffect(() => {
        return () => {
            previewUrlsRef.current.forEach((url) => {
                if (url.startsWith("blob:")) URL.revokeObjectURL(url);
            });
        };
    }, []);

    const fetchPackages = useCallback(async () => {
        try {
            const items = await requestPackages();
            setError("");
            setPackages(items);
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setError(err.response?.data?.message || err.message || "Unable to fetch services.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        let cancelled = false;
        requestPackages()
            .then((items) => {
                if (cancelled) return;
                setError("");
                setPackages(items);
            })
            .catch((err) => {
                if (cancelled) return;
                if (handleAdminAuthError(err, navigate)) return;
                setError(err.response?.data?.message || err.message || "Unable to fetch services.");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [navigate]);

    const fetchCategories = useCallback(async () => {
        try {
            const items = await requestCategories();
            setCategories(items);
            setCategoryError("");
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setCategoryError(err.response?.data?.message || err.message || "Unable to fetch service categories.");
        }
    }, [navigate]);

    useEffect(() => {
        let cancelled = false;
        requestCategories()
            .then((items) => {
                if (!cancelled) {
                    setCategories(items);
                    setCategoryError("");
                }
            })
            .catch((err) => {
                if (cancelled) return;
                if (handleAdminAuthError(err, navigate)) return;
                setCategoryError(err.response?.data?.message || err.message || "Unable to fetch service categories.");
            });
        return () => { cancelled = true; };
    }, [navigate]);

    useEffect(() => {
        let cancelled = false;
        requestSubCategories()
            .then((items) => {
                if (!cancelled) {
                    setSubCategories(items);
                    setSubCategoryError("");
                }
            })
            .catch((err) => {
                if (cancelled) return;
                if (handleAdminAuthError(err, navigate)) return;
                setSubCategoryError(err.response?.data?.message || err.message || "Unable to fetch service subcategories.");
            });
        return () => { cancelled = true; };
    }, [navigate]);

    const stats = useMemo(() => ({
        total: packages.length,
        published: packages.filter((item) => item.status === "published" && item.active).length,
        drafts: packages.filter((item) => item.status === "draft").length,
        categories: new Set(packages.map((item) => item.serviceCategory)).size,
    }), [packages]);

    const filteredPackages = useMemo(() => {
        const query = search.trim().toLowerCase();
        return packages
            .filter((item) => {
                const matchesSearch = !query
                    || item.serviceName?.toLowerCase().includes(query)
                    || stripHtml(item.serviceDescription).toLowerCase().includes(query);
                const matchesCategory = categoryFilter === "all" || item.serviceCategory === categoryFilter;
                const matchesStatus = statusFilter === "all"
                    || (statusFilter === "published" && item.status === "published" && item.active)
                    || (statusFilter === "draft" && item.status === "draft")
                    || (statusFilter === "archived" && item.status === "archived")
                    || (statusFilter === "inactive" && !item.active);
                return matchesSearch && matchesCategory && matchesStatus;
            })
            .sort((a, b) => getSortableOrder(a.order) - getSortableOrder(b.order));
    }, [packages, search, categoryFilter, statusFilter]);

    const setField = (name, value) => setForm((previous) => ({ ...previous, [name]: value }));
    const setArrayItem = (key, index, value, subKey) => setForm((previous) => {
        const next = [...previous[key]];
        next[index] = subKey ? { ...next[index], [subKey]: value } : value;
        return { ...previous, [key]: next };
    });
    const addArrayItem = (key, value) => setForm((previous) => ({
        ...previous,
        [key]: [...previous[key], value],
    }));
    const removeArrayItem = (key, index) => setForm((previous) => ({
        ...previous,
        [key]: previous[key].filter((_, itemIndex) => itemIndex !== index),
    }));

    const clearSelectedImages = () => {
        imagePreviews.forEach((url) => {
            if (url.startsWith("blob:")) URL.revokeObjectURL(url);
        });
        setImageFiles([]);
        setImagePreviews([]);
        setImageError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const openCreate = () => {
        setEditing(null);
        setForm({
            ...emptyForm,
            serviceCategory: categories[0]?.name || "",
            serviceAmounts: [{ amount: "", label: "", frequency: "", serviceSubCategory: "" }],
            serviceBenefits: [""],
            serviceRules: [""],
        });
        clearSelectedImages();
        setExistingImages([]);
        setFormError("");
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditing(item);
        setForm({
            serviceName: item.serviceName || "",
            category: item.category || "static",
            serviceCategory: item.serviceCategory || categories[0]?.name || "",
            order: item.order !== null && item.order !== undefined ? String(item.order) : "",
            serviceDescription: normalizeRichHtml(item.serviceDescription || ""),
            status: item.status || "draft",
            active: item.active !== false,
            startDate: item.startDate ? toDatetimeLocal(item.startDate) : "",
            endDate: item.endDate ? toDatetimeLocal(item.endDate) : "",
            serviceAmounts: item.serviceAmounts?.length
                ? item.serviceAmounts.map((amount) => ({
                    amount: amount.amount ?? "",
                    label: amount.label || "",
                    frequency: amount.frequency || "",
                    serviceSubCategory: getSubCategoryId(amount.serviceSubCategory),
                }))
                : [{ amount: "", label: "", frequency: "", serviceSubCategory: "" }],
            serviceBenefits: item.serviceBenefits?.length ? [...item.serviceBenefits] : [""],
            serviceRules: item.serviceRules?.length ? [...item.serviceRules] : [""],
        });
        clearSelectedImages();
        // Keep the complete image objects so the backend can identify removed
        // Cloudinary assets by publicId when the service is updated.
        setExistingImages(
            (item.serviceImg || []).filter((image) => image?.url)
        );
        setFormError("");
        setModalOpen(true);
    };

    const handleImageChange = (event) => {
        const selected = Array.from(event.target.files || []);
        event.target.value = "";
        if (!selected.length) return;

        if (existingImages.length + imageFiles.length + selected.length > MAX_IMG_COUNT) {
            setImageError(`A maximum of ${MAX_IMG_COUNT} service images are allowed.`);
            return;
        }

        const invalidType = selected.find((file) => !file.type.startsWith("image/"));
        if (invalidType) {
            setImageError("Only PNG, JPG or WEBP images are allowed.");
            return;
        }

        const oversized = selected.find((file) => file.size > MAX_IMG_BYTES);
        if (oversized) {
            setImageError(`"${oversized.name}" exceeds 200KB. Each image must be 200KB or smaller.`);
            return;
        }

        setImageError("");
        const newUrls = selected.map((file) => URL.createObjectURL(file));
        setImageFiles((prev) => [...prev, ...selected]);
        setImagePreviews((prev) => [...prev, ...newUrls]);
    };

    const removeNewImage = (index) => {
        const targetUrl = imagePreviews[index];
        if (targetUrl?.startsWith("blob:")) URL.revokeObjectURL(targetUrl);
        setImageFiles((prev) => prev.filter((_, i) => i !== index));
        setImagePreviews((prev) => prev.filter((_, i) => i !== index));
        setImageError("");
    };

    const removeExistingImage = (index) => {
        setExistingImages((prev) => prev.filter((_, i) => i !== index));
        setImageError("");
    };

    const validateForm = () => {
        if (!form.serviceName.trim()) return "Service name is required.";
        if (!form.serviceCategory) return "Service category is required.";
        if (form.order !== "" && !/^\d+$/.test(String(form.order).trim())) {
            return "Display order must be a valid non-negative integer.";
        }
        const amounts = form.serviceAmounts.filter((item) => Number(item.amount) >= 1);
        if (!amounts.length) return "Add at least one amount option of ₹1 or more.";
        if (amounts.some((item) => !item.serviceSubCategory)) return "Select a subcategory for each amount option.";
        if (form.serviceAmounts.some((item) => item.amount && Number(item.amount) < 1)) {
            return "Each amount must be at least ₹1.";
        }
        if (isRegularPujaCategory(form.serviceCategory)) {
            if (amounts.some((item) => !item.frequency)) return "Select a frequency for each regular puja amount.";
            const subCategoryFrequencyPairs = amounts.map((item) => (
                `${getSubCategoryId(item.serviceSubCategory)}:${item.frequency}`
            ));
            if (new Set(subCategoryFrequencyPairs).size !== subCategoryFrequencyPairs.length) {
                return "Each regular puja subcategory and frequency combination must be unique.";
            }
        }
        if (form.category === "dynamic") {
            if (!form.startDate || !form.endDate) {
                return "Dynamic packages require a start and end date.";
            }
            if (new Date(form.startDate) >= new Date(form.endDate)) {
                return "Start date must be before the end date.";
            }
        }
        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const validation = validateForm();
        if (validation) {
            setFormError(validation);
            return;
        }
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            setFormError("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }

        const payload = new FormData();
        payload.append("serviceName", form.serviceName.trim());
        payload.append("category", form.category);
        payload.append("serviceCategory", form.serviceCategory);
        if (form.order !== "") {
            payload.append("order", String(Number(form.order)));
        }
        payload.append(
            "serviceDescription",
            isEmptyRichHtml(form.serviceDescription) ? "" : sanitizeRichHtml(form.serviceDescription),
        );
        payload.append("status", form.status);
        payload.append("active", String(form.active));
        if (form.category === "dynamic") {
            payload.append("startDate", new Date(form.startDate).toISOString());
            payload.append("endDate", new Date(form.endDate).toISOString());
        }
        payload.append("serviceAmounts", JSON.stringify(form.serviceAmounts
            .filter((item) => Number(item.amount) >= 1)
            .map((item) => ({
                amount: Number(item.amount),
                ...(item.label.trim() && { label: item.label.trim() }),
                ...(isRegularPujaCategory(form.serviceCategory) && { frequency: item.frequency }),
                serviceSubCategory: getSubCategoryId(item.serviceSubCategory),
            }))));
        payload.append("serviceBenefits", JSON.stringify(form.serviceBenefits.map((item) => item.trim()).filter(Boolean)));
        payload.append("serviceRules", JSON.stringify(form.serviceRules.map((item) => item.trim()).filter(Boolean)));
        // Send the existing images that the admin has chosen to retain.
        // The backend compares this list with the previous images and deletes
        // removed Cloudinary assets using their publicId values.
        if (editing) {
            payload.append("serviceImg", JSON.stringify(existingImages));
        }

        // Upload any newly selected images.
        imageFiles.forEach((file) => {
            payload.append("serviceImg", file);
        });

        setSaving(true);
        setFormError("");
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            if (editing) {
                await axios.patch(serviceUrl.update(editing._id), payload, config);
                toast.success("Service updated.");
            } else {
                await axios.post(serviceUrl.create, payload, config);
                toast.success("Service created.");
            }
            setModalOpen(false);
            await fetchPackages();
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setFormError(err.response?.data?.message || "Unable to save this service.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            toast.error("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }
        setDeleting(true);
        try {
            await axios.delete(serviceUrl.delete(deleteTarget._id), {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast.success("Service deleted.");
            setDeleteTarget(null);
            await fetchPackages();
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            toast.error(err.response?.data?.message || "Unable to delete this service.");
        } finally {
            setDeleting(false);
        }
    };

    const closeModal = () => {
        if (!saving) setModalOpen(false);
    };

    return (
        <div className="min-h-screen bg-[#faf8f3] p-4 sm:p-6 lg:p-8">
            <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#98701b]">Gupt Upasana Administration</p>
                    <h1 className="mt-1 text-2xl font-bold text-[#4a0a0d] sm:text-3xl">Service Packages</h1>
                    <p className="mt-1 text-sm text-gray-500">Create and manage puja, havan and seva offerings.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => { setLoading(true); setError(""); fetchPackages(); fetchCategories(); }} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#eee8dc] bg-white px-4 py-3 text-sm font-semibold text-[#4a0a0d] disabled:opacity-60">
                        <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
                    </button>
                    <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#4a0a0d] px-4 py-3 text-sm font-semibold text-[#e7c66b]">
                        <Plus size={16} /> New Service
                    </button>
                </div>
            </header>

            <section className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                    ["All services", stats.total],
                    ["Published & active", stats.published],
                    ["Drafts", stats.drafts],
                    ["Categories used", stats.categories],
                ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">{label}</p>
                        <p className="mt-2 text-2xl font-bold text-[#4a0a0d]">{value}</p>
                    </div>
                ))}
            </section>

            {error && (
                <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={19} /><span className="flex-1">{error}</span>
                    <button onClick={() => { setLoading(true); setError(""); fetchPackages(); }} className="font-semibold underline">Retry</button>
                </div>
            )}

            <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#eee8dc] bg-white p-4 sm:flex-row">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services..." className={`${fieldClass} pl-10`} />
                </div>
                <div className="relative">
                    <Filter size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className={`${fieldClass} min-w-48 pl-9`}>
                        <option value="all">All categories</option>
                        {categories.map((category) => (
                            <option key={category._id} value={category.name}>{formatCategoryLabel(category.name)}</option>
                        ))}
                    </select>
                </div>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={`${fieldClass} sm:w-48`}>
                    <option value="all">All statuses</option>
                    <option value="published">Published & active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                    <option value="inactive">Inactive</option>
                </select>
            </section>

            {loading ? (
                <div className="rounded-2xl border border-[#eee8dc] bg-white py-20 text-center text-sm text-gray-500">
                    <RefreshCw size={22} className="mx-auto mb-3 animate-spin text-[#98701b]" /> Loading services...
                </div>
            ) : filteredPackages.length === 0 ? (
                <div className="rounded-2xl border border-[#eee8dc] bg-white py-16 text-center">
                    <Sparkles size={30} className="mx-auto text-[#98701b]" />
                    <h2 className="mt-3 font-bold text-[#4a0a0d]">No services found</h2>
                    <p className="mt-1 text-sm text-gray-500">Create a service package or adjust your filters.</p>
                    {!packages.length && <button onClick={openCreate} className="mt-5 rounded-xl bg-[#4a0a0d] px-4 py-2.5 text-sm font-semibold text-[#e7c66b]">Create a service</button>}
                </div>
            ) : (
                <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
                    {filteredPackages.map((item) => {
                        const cardImages = getServiceImages(item);
                        return (
                            <article key={item._id} className="flex flex-col overflow-hidden rounded-2xl border border-[#eee8dc] bg-white shadow-sm">
                                <div className="h-1.5 bg-gradient-to-r from-[#4a0a0d] via-[#e7c66b] to-[#4a0a0d]" />
                                <div className="relative h-40 bg-[#fcfaf5]">
                                    <img src={cardImages[0] || fallbackImg} alt={item.serviceName} onError={(event) => { event.currentTarget.src = fallbackImg; }} className="h-full w-full object-cover" />
                                    {cardImages.length > 1 && (
                                        <span className="absolute right-2.5 bottom-2.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                                            {cardImages.length} photos
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-1 flex-col p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <h2 className="font-bold text-[#4a0a0d]">{item.serviceName}</h2>
                                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${item.active ? "border-green-200 bg-green-50 text-green-700" : "border-gray-200 bg-gray-50 text-gray-500"}`}>
                                            {item.active ? "Active" : "Inactive"}
                                        </span>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-full border border-[#efdfae] bg-[#fbf2d9] px-2.5 py-1 text-xs font-semibold text-[#98701b]">
                                            <Layers size={12} /> {formatCategoryLabel(item.serviceCategory)}
                                        </span>
                                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${item.category === "dynamic" ? "border-indigo-200 bg-indigo-50 text-indigo-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}>
                                            {item.category === "dynamic" ? "Dynamic" : "Static"}
                                        </span>
                                        <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold capitalize text-gray-600">{item.status}</span>
                                        {item.order !== null && item.order !== undefined && item.order !== "" && (
                                            <span className="rounded-full border border-[#e7c66b]/50 bg-white px-2.5 py-1 text-xs font-semibold text-[#4a0a0d]">
                                                Order #{item.order}
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-3 line-clamp-2 text-sm text-gray-500">{stripHtml(item.serviceDescription) || "No description provided."}</p>
                                    <div className="mt-4 rounded-xl border border-[#f0ece4] bg-[#fcfaf5] p-3">
                                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Amounts</p>
                                        <div className="flex flex-wrap gap-2">
                                            {item.serviceAmounts?.map((amount) => (
                                                <span key={amount._id} className="rounded-lg border border-[#eee8dc] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4a0a0d]">
                                                    {formatCurrency(amount.amount)}{amount.label ? ` · ${amount.label}` : ""}
                                                    {amount.frequency ? ` · ${frequencies.find((frequency) => frequency.value === amount.frequency)?.label || amount.frequency}` : ""}
                                                    {amount.serviceSubCategory?.name ? ` · ${amount.serviceSubCategory.name}` : ""}
                                                </span>
                                            ))}
                                        </div>
                                        {item.category === "dynamic" && (
                                            <p className="mt-3 flex items-center gap-2 border-t border-[#f0ece4] pt-2 text-xs font-semibold text-[#4a0a0d]">
                                                <CalendarDays size={14} className="text-[#98701b]" />
                                                {formatDate(item.startDate)} – {formatDate(item.endDate)}
                                            </p>
                                        )}
                                    </div>
                                    {item.serviceBenefits?.length > 0 && (
                                        <ul className="mt-4 space-y-1.5">
                                            {item.serviceBenefits.slice(0, 3).map((benefit, index) => <li key={`${benefit}-${index}`} className="flex gap-2 text-xs text-gray-600"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-green-600" />{benefit}</li>)}
                                        </ul>
                                    )}
                                    <div className="mt-auto flex justify-end gap-2 border-t border-[#f0ece4] pt-4">
                                        <button onClick={() => openEdit(item)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#fbf2d9] px-4 py-2.5 text-sm font-semibold text-[#4a0a0d]"><Pencil size={14} /> Edit</button>
                                        <button onClick={() => setDeleteTarget(item)} className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600"><Trash2 size={14} /> Delete</button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={closeModal}>
                    <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
                        <header className="sticky top-0 z-10 flex items-center justify-between bg-[#4a0a0d] px-6 py-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-[#e7c66b]">{editing ? "Edit Service" : "New Service"}</p>
                                <h2 className="mt-1 text-lg font-bold text-white">{editing ? editing.serviceName : "Create Service Package"}</h2>
                            </div>
                            <button onClick={closeModal} disabled={saving} aria-label="Close form" className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 disabled:opacity-50"><X size={19} /></button>
                        </header>
                        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
                            <section className="grid gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Service name *</label>
                                    <input required value={form.serviceName} onChange={(event) => setField("serviceName", event.target.value)} className={fieldClass} placeholder="e.g. Maa Mahakali Puja" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Description</label>
                                    <RichTextEditor
                                        key={editing?._id || "new-service"}
                                        value={form.serviceDescription}
                                        onChange={(html) => setField("serviceDescription", html)}
                                        placeholder="Describe this service..."
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Service Category *</label>
                                    <select required value={form.serviceCategory} onChange={(event) => setForm((previous) => ({
                                        ...previous,
                                        serviceCategory: event.target.value,
                                        serviceAmounts: previous.serviceAmounts.map((amount) => ({ ...amount, serviceSubCategory: "" })),
                                    }))} className={fieldClass}>
                                        <option value="">Select service category</option>
                                        {categories.map((category) => (
                                            <option key={category._id} value={category.name}>{formatCategoryLabel(category.name)}</option>
                                        ))}
                                        {editing && form.serviceCategory && !categories.some((c) => c.name === form.serviceCategory) && (
                                            <option value={form.serviceCategory}>{formatCategoryLabel(form.serviceCategory)}</option>
                                        )}
                                    </select>
                                    {categoryError && <p className="mt-1 text-xs text-red-600">{categoryError}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>Category *</label>
                                    <select
                                        value={form.category}
                                        onChange={(event) => {
                                            const nextCategory = event.target.value;
                                            setForm((previous) => ({
                                                ...previous,
                                                category: nextCategory,
                                                ...(nextCategory === "static" ? { startDate: "", endDate: "" } : {}),
                                            }));
                                        }}
                                        className={fieldClass}
                                    >
                                        <option value="static">Static</option>
                                        <option value="dynamic">Dynamic</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Publication status</label>
                                    <select value={form.status} onChange={(event) => setField("status", event.target.value)} className={fieldClass}>
                                        <option value="draft">Draft</option>
                                        <option value="published">Published</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Display Order</label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        value={form.order}
                                        onChange={(event) => {
                                            const digitsOnly = event.target.value.replace(/\D/g, "");
                                            setField("order", digitsOnly);
                                        }}
                                        placeholder="e.g. 1"
                                        className={fieldClass}
                                    />
                                </div>
                                <div className="flex items-center pb-1 sm:col-span-2">
                                    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700">
                                        <input type="checkbox" checked={form.active} onChange={(event) => setField("active", event.target.checked)} className="h-4 w-4 accent-[#4a0a0d]" />
                                        Service is active and available to devotees
                                    </label>
                                </div>
                            </section>

                            {form.category === "dynamic" && (
                                <section className="rounded-2xl border border-[#f0ece4] bg-[#fcfaf5] p-4 sm:p-5">
                                    <div className="mb-4 flex items-center gap-2">
                                        <CalendarDays size={17} className="text-[#98701b]" />
                                        <h3 className="text-sm font-bold text-[#4a0a0d]">Availability Window</h3>
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className={labelClass}>Start Date &amp; Time *</label>
                                            <input
                                                type="datetime-local"
                                                required
                                                value={form.startDate}
                                                onChange={(event) => setField("startDate", event.target.value)}
                                                className={fieldClass}
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>End Date &amp; Time *</label>
                                            <input
                                                type="datetime-local"
                                                required
                                                value={form.endDate}
                                                onChange={(event) => setField("endDate", event.target.value)}
                                                className={fieldClass}
                                            />
                                        </div>
                                    </div>
                                </section>
                            )}

                            <section className="rounded-2xl border border-[#f0ece4] bg-[#fcfaf5] p-4 sm:p-5">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <ImagePlus size={17} className="text-[#98701b]" />
                                        <h3 className="text-sm font-bold text-[#4a0a0d]">Service images</h3>
                                        <span className="text-xs text-gray-400">(up to {MAX_IMG_COUNT} images, max 200KB each)</span>
                                    </div>
                                    <span className="rounded-full bg-[#fbf2d9] px-2.5 py-0.5 text-xs font-semibold text-[#98701b]">
                                        {existingImages.length + imageFiles.length}/{MAX_IMG_COUNT} images
                                    </span>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            multiple
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            disabled={existingImages.length + imageFiles.length >= MAX_IMG_COUNT}
                                            onClick={() => fileInputRef.current?.click()}
                                            className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#4a0a0d] px-4 py-2.5 text-sm font-semibold text-[#e7c66b] disabled:opacity-50"
                                        >
                                            <Upload size={15} />
                                            {existingImages.length + imageFiles.length > 0 ? "Add more images" : "Upload images"}
                                        </button>
                                        {imagePreviews.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={clearSelectedImages}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                                            >
                                                <X size={14} /> Clear selection
                                            </button>
                                        )}
                                    </div>

                                    {existingImages.length > 0 || imagePreviews.length > 0 ? (
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                                            {existingImages.map((image, idx) => (
                                                <div
                                                    key={image.publicId || image.url || `existing-${idx}`}
                                                    className="group relative aspect-square overflow-hidden rounded-xl border border-[#e0d9c8] bg-white"
                                                >
                                                    <img
                                                        src={image.url}
                                                        alt={`Saved service image ${idx + 1}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeExistingImage(idx)}
                                                        aria-label={`Remove saved image ${idx + 1}`}
                                                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-red-600"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}

                                            {imagePreviews.map((url, idx) => (
                                                <div
                                                    key={`${url}-${idx}`}
                                                    className="group relative aspect-square overflow-hidden rounded-xl border border-[#e0d9c8] bg-white"
                                                >
                                                    <img
                                                        src={url}
                                                        alt={`New image preview ${idx + 1}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeNewImage(idx)}
                                                        aria-label={`Remove new image ${idx + 1}`}
                                                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-red-600"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[#e0d9c8] bg-white text-gray-400">
                                            <div className="flex flex-col items-center gap-1.5">
                                                <ImagePlus size={24} className="text-gray-300" />
                                                <span className="text-xs">No images selected</span>
                                            </div>
                                        </div>
                                    )}

                                    <p className="text-xs text-gray-400">
                                        PNG, JPG or WEBP (max 5 images, 200KB each). {editing ? "Existing images stay unless new ones are uploaded." : ""}
                                    </p>
                                    {imageError && <p className="text-xs text-red-600">{imageError}</p>}
                                </div>
                            </section>

                            <section className="rounded-2xl border border-[#f0ece4] bg-[#fcfaf5] p-4 sm:p-5">
                                <h3 className="mb-4 text-sm font-bold text-[#4a0a0d]">Service amount options</h3>
                                {subCategoryError && <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{subCategoryError}</p>}
                                {!subCategories.some((item) => item.serviceCategory === form.serviceCategory) && (
                                    <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Create a subcategory for this service category before adding amount options.</p>
                                )}
                                <div className="space-y-3">
                                    {form.serviceAmounts.map((amount, index) => (
                                        <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1.2fr_1fr_1fr_auto]">
                                            <input type="number" min="1" step="1" value={amount.amount} onChange={(event) => setArrayItem("serviceAmounts", index, event.target.value, "amount")} placeholder="Amount (₹)" className={fieldClass} />
                                            <input value={amount.label} onChange={(event) => setArrayItem("serviceAmounts", index, event.target.value, "label")} placeholder="Label (optional)" className={fieldClass} />
                                            <select value={getSubCategoryId(amount.serviceSubCategory)} onChange={(event) => setArrayItem("serviceAmounts", index, event.target.value, "serviceSubCategory")} className={fieldClass}>
                                                <option value="">Select subcategory</option>
                                                {subCategories.filter((item) => item.serviceCategory === form.serviceCategory).map((item) => (
                                                    <option key={item._id} value={item._id}>{item.name}</option>
                                                ))}
                                            </select>
                                            {isRegularPujaCategory(form.serviceCategory) ? (
                                                <select value={amount.frequency} onChange={(event) => setArrayItem("serviceAmounts", index, event.target.value, "frequency")} className={fieldClass}>
                                                    <option value="">Select frequency</option>
                                                    {frequencies.map((frequency) => <option key={frequency.value} value={frequency.value}>{frequency.label}</option>)}
                                                </select>
                                            ) : <div className="hidden sm:block" />}
                                            <button type="button" onClick={() => removeArrayItem("serviceAmounts", index)} disabled={form.serviceAmounts.length === 1} aria-label="Remove amount" className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600 disabled:opacity-40"><Trash2 size={16} /></button>
                                        </div>
                                    ))}
                                    <button type="button" onClick={() => addArrayItem("serviceAmounts", { amount: "", label: "", frequency: "", serviceSubCategory: "" })} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#98701b]"><Plus size={15} /> Add amount option</button>
                                </div>
                            </section>

                            {[
                                ["serviceBenefits", "Benefits", "Add benefit"],
                                ["serviceRules", "Rules", "Add rule"],
                            ].map(([key, title, addLabel]) => (
                                <section key={key} className="rounded-2xl border border-[#f0ece4] bg-[#fcfaf5] p-4 sm:p-5">
                                    <h3 className="mb-4 text-sm font-bold text-[#4a0a0d]">{title}</h3>
                                    <div className="space-y-3">
                                        {form[key].map((value, index) => (
                                            <div key={index} className="flex gap-3">
                                                <input value={value} onChange={(event) => setArrayItem(key, index, event.target.value)} placeholder={title === "Benefits" ? "e.g. Receive puja prasad" : "e.g. Booking is subject to confirmation"} className={fieldClass} />
                                                <button type="button" onClick={() => removeArrayItem(key, index)} disabled={form[key].length === 1} aria-label={`Remove ${title.toLowerCase()}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 disabled:opacity-40"><Trash2 size={16} /></button>
                                            </div>
                                        ))}
                                        <button type="button" onClick={() => addArrayItem(key, "")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#98701b]"><Plus size={15} /> {addLabel}</button>
                                    </div>
                                </section>
                            ))}

                            {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>}
                            <footer className="flex justify-end gap-3">
                                <button type="button" onClick={closeModal} disabled={saving} className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600">Cancel</button>
                                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#4a0a0d] px-5 py-3 text-sm font-semibold text-[#e7c66b] disabled:opacity-60">
                                    {saving ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                                    {saving ? "Saving..." : editing ? "Update service" : "Create service"}
                                </button>
                            </footer>
                        </form>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => !deleting && setDeleteTarget(null)}>
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl" onClick={(event) => event.stopPropagation()}>
                        <Trash2 size={27} className="mx-auto text-red-600" />
                        <h2 className="mt-3 font-bold text-[#4a0a0d]">Delete service?</h2>
                        <p className="mt-2 text-sm text-gray-500">This will permanently delete <strong>{deleteTarget.serviceName}</strong>.</p>
                        <div className="mt-6 flex justify-center gap-3">
                            <button onClick={() => setDeleteTarget(null)} disabled={deleting} className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600">Cancel</button>
                            <button onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">{deleting && <RefreshCw size={14} className="animate-spin" />}Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminServicePage;
