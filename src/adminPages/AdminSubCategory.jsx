import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { CheckCircle2, Pencil, Plus, RefreshCw, Tags, Trash2, X } from "lucide-react";
import { serviceCategoryUrl, serviceUrl } from "../config/config";
import { handleAdminAuthError } from "./adminAuthGuard";

const TOKEN_KEY = "admin_gupt";
const fieldClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-[#e7c66b] focus:ring-2 focus:ring-[#e7c66b]/20";

const AdminSubCategory = () => {
    const navigate = useNavigate();
    const [subCategories, setSubCategories] = useState([]);
    const [categories, setCategories] = useState([]);          // ← fetched from API
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState("");
    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [editing, setEditing] = useState(null);
    const [name, setName] = useState("");
    const [serviceCategory, setServiceCategory] = useState("");

    const fetchSubCategories = useCallback(async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        const response = await axios.get(serviceUrl.subCategories, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.data?.success) throw new Error("Unable to fetch service subcategories.");
        return response.data.serviceSubCategories || [];
    }, []);

    const fetchCategories = useCallback(async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        const response = await axios.get(serviceCategoryUrl.list, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!response.data?.success) throw new Error("Unable to fetch service categories.");
        return response.data.serviceCategories || [];
    }, []);

    useEffect(() => {
        let cancelled = false;
        const loadData = async () => {
            try {
                const [subItems, catItems] = await Promise.all([
                    fetchSubCategories(),
                    fetchCategories(),
                ]);
                if (!cancelled) {
                    setSubCategories(subItems);
                    setCategories(catItems);
                    setServiceCategory((prev) => prev || catItems[0]?.name || "");
                    setError("");
                }
            } catch (err) {
                if (cancelled || handleAdminAuthError(err, navigate)) return;
                setError(err.response?.data?.message || err.message || "Unable to fetch service subcategories.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        loadData();
        return () => { cancelled = true; };
    }, [fetchSubCategories, fetchCategories, navigate]);

    const resetForm = () => {
        setEditing(null);
        setName("");
        setServiceCategory(categories[0]?.name || "");
        setFormError("");
    };

    const startEdit = (item) => {
        setEditing(item);
        setName(item.name);
        setServiceCategory(item.serviceCategory);
        setFormError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!serviceCategory) {
            setFormError("Please select a service category.");
            return;
        }
        if (!name.trim()) {
            setFormError("Subcategory name is required.");
            return;
        }
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            setFormError("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }
        setSaving(true);
        setFormError("");
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const payload = { name: name.trim(), serviceCategory };
            if (editing) {
                await axios.patch(serviceUrl.subCategory(editing._id), payload, config);
                toast.success("Subcategory updated.");
            } else {
                await axios.post(serviceUrl.subCategories, payload, config);
                toast.success("Subcategory created.");
            }
            resetForm();
            setSubCategories(await fetchSubCategories());
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setFormError(err.response?.data?.message || "Unable to save this subcategory.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Delete the "${item.name}" subcategory?`)) return;
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            toast.error("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }
        setDeletingId(item._id);
        try {
            await axios.delete(serviceUrl.subCategory(item._id), {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast.success("Subcategory deleted.");
            if (editing?._id === item._id) resetForm();
            setSubCategories(await fetchSubCategories());
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            toast.error(err.response?.data?.message || "Unable to delete this subcategory.");
        } finally {
            setDeletingId("");
        }
    };

    const handleRefresh = async () => {
        setLoading(true);
        setError("");
        try {
            const [subItems, catItems] = await Promise.all([
                fetchSubCategories(),
                fetchCategories(),
            ]);
            setSubCategories(subItems);
            setCategories(catItems);
            setServiceCategory((prev) => prev || catItems[0]?.name || "");
        } catch (err) {
            if (!handleAdminAuthError(err, navigate)) {
                setError(err.response?.data?.message || err.message || "Unable to fetch service subcategories.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#faf8f3] p-4 sm:p-6 lg:p-8">
            <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#98701b]">Gupt Upasana Administration</p>
                    <h1 className="mt-1 text-2xl font-bold text-[#4a0a0d] sm:text-3xl">Service Subcategories</h1>
                    <p className="mt-1 text-sm text-gray-500">Organize service offerings under their service category.</p>
                </div>
                <button type="button" onClick={handleRefresh} disabled={loading} className="inline-flex items-center gap-2 self-start rounded-xl border border-[#eee8dc] bg-white px-4 py-3 text-sm font-semibold text-[#4a0a0d] disabled:opacity-60 sm:self-auto">
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </header>

            {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

            <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.75fr)]">
                <div className="rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-2">
                        <Tags size={18} className="text-[#98701b]" />
                        <h2 className="font-bold text-[#4a0a0d]">Existing subcategories</h2>
                        <span className="ml-auto rounded-full bg-[#fbf2d9] px-3 py-1 text-xs font-semibold text-[#98701b]">{subCategories.length}</span>
                    </div>
                    {loading ? (
                        <div className="py-12 text-center text-sm text-gray-500"><RefreshCw size={20} className="mx-auto mb-2 animate-spin text-[#98701b]" />Loading subcategories...</div>
                    ) : subCategories.length === 0 ? (
                        <p className="rounded-xl bg-[#fcfaf5] p-6 text-center text-sm text-gray-500">No subcategories yet. Create one to use it in a service package.</p>
                    ) : (
                        <div className="space-y-3">
                            {subCategories.map((item) => (
                                <article key={item._id} className="flex flex-col gap-3 rounded-xl border border-[#f0ece4] p-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold text-[#4a0a0d]">{item.name}</h3>
                                        <p className="mt-1 text-xs font-medium text-[#98701b]">{categories.find((c) => c.name === item.serviceCategory)?.name || item.serviceCategory}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => startEdit(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#fbf2d9] px-3 py-2 text-xs font-semibold text-[#4a0a0d]"><Pencil size={14} /> Edit</button>
                                        <button type="button" onClick={() => handleDelete(item)} disabled={deletingId === item._id} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 disabled:opacity-50">{deletingId === item._id ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />} Delete</button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-bold text-[#4a0a0d]">{editing ? "Edit subcategory" : "Create subcategory"}</h2>
                        {editing && <button type="button" onClick={resetForm} aria-label="Cancel editing" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X size={17} /></button>}
                    </div>
                    <label className="block text-xs font-semibold text-gray-600">
                        Service category *
                        <select required value={serviceCategory} onChange={(event) => setServiceCategory(event.target.value)} className={`${fieldClass} mt-2`}>
                            <option value="">Select category</option>
                            {categories.map((cat) => (
                                <option key={cat._id} value={cat.name}>{cat.name}</option>
                            ))}
                            {editing && serviceCategory && !categories.some((cat) => cat.name === serviceCategory) && (
                                <option value={serviceCategory}>{serviceCategory}</option>
                            )}
                        </select>
                    </label>
                    <label className="block text-xs font-semibold text-gray-600">
                        Subcategory name *
                        <input required value={name} onChange={(event) => setName(event.target.value)} className={`${fieldClass} mt-2`} placeholder="e.g. Rudrabhishek" />
                    </label>
                    {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>}
                    <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4a0a0d] px-5 py-3 text-sm font-semibold text-[#e7c66b] disabled:opacity-60">
                        {saving ? <RefreshCw size={16} className="animate-spin" /> : editing ? <CheckCircle2 size={16} /> : <Plus size={16} />}
                        {saving ? "Saving..." : editing ? "Update subcategory" : "Create subcategory"}
                    </button>
                </form>
            </section>
        </main>
    );
};

export default AdminSubCategory;
