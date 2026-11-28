import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    CircleAlert,
    ImagePlus,
    LockKeyhole,
    MapPin,
    Plus,
    RefreshCw,
    ShieldCheck,
    Sparkles,
    Trash2,
} from "lucide-react";

import { serviceBookingUrl, serviceUrl } from "../config/config";
import { useAuth } from "../context/AuthContext";
import { useRazorpay } from "../hooks/useRazorpay";
import fallbackImg from "../assets/fallback.jpeg";

const MAX_IMG_BYTES = 200 * 1024;
const MAX_PEOPLE_PER_BOOKING = 10;

const categoryNames = {
    regular_puja: "Regular Puja",
    havan: "Havan / Yagya",
    seva: "Seva",
    special_puja: "Special / Festival Puja",
};

// Per-category accent colours used on badges and filter tabs
const categoryColors = {
    regular_puja:  { badge: "bg-amber-100 text-amber-800",  dot: "bg-amber-500",  tab: "border-amber-400 text-amber-800"  },
    havan:         { badge: "bg-orange-100 text-orange-800", dot: "bg-orange-500", tab: "border-orange-400 text-orange-800" },
    seva:          { badge: "bg-green-100 text-green-800",   dot: "bg-green-500",  tab: "border-green-400 text-green-800"   },
    special_puja:  { badge: "bg-purple-100 text-purple-800", dot: "bg-purple-500", tab: "border-purple-400 text-purple-800" },
};
const fallbackColor = { badge: "bg-gray-100 text-gray-700", dot: "bg-gray-400", tab: "border-gray-400 text-gray-700" };

const fieldClass =
    "w-full rounded-xl border border-[#e7c66b]/40 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#8B0000] focus:ring-4 focus:ring-[#8B0000]/10";
const labelClass = "mb-2 block text-xs font-semibold text-gray-700";

const formatCurrency = (amount, currency = "INR") =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(amount) || 0);

const frequencyNames = { weekly: "Weekly", monthly: "Monthly", half_yearly: "Half-yearly", yearly: "Yearly" };

const getSubCategoryId = (option) => option?.serviceSubCategory?._id || option?.serviceSubCategory || "";
const makePerson = () => ({ id: `${Date.now()}-${Math.random()}`, name: "", relation: "", gotra: "", photo: null });

/* ─── Photo input ─── */
const PhotoInput = ({ label, file, onChange, required = false }) => (
    <label className="block">
        <span className={labelClass}>{label}{required ? " *" : " (optional)"}</span>
        <span className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#dfd5bd] bg-white px-3 py-2.5 text-sm text-gray-600 hover:border-[#98701b]">
            <ImagePlus size={17} className="shrink-0 text-[#98701b]" />
            <span className="min-w-0 flex-1 truncate">{file?.name || "Choose photo (max 200KB)"}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onChange} className="sr-only" />
        </span>
    </label>
);

/* ─── Service card in the flat catalog grid ─── */
const ServiceCard = ({ item, onSelect }) => {
    const colors = categoryColors[item.serviceCategory] || fallbackColor;
    const minPrice = Math.min(...(item.serviceAmounts || []).map((a) => Number(a.amount) || 0).filter(Boolean));

    return (
        <button
            type="button"
            onClick={() => onSelect(item)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#e7c66b]/30 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000]/30"
        >
            {/* thumbnail */}
            <div className="relative h-44 w-full overflow-hidden">
                <img
                    src={item.serviceImg?.url || fallbackImg}
                    alt={item.serviceName}
                    onError={(e) => { e.currentTarget.src = fallbackImg; }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {/* category badge overlaid on photo */}
                <span className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-sm ${colors.badge}`}>
                    {categoryNames[item.serviceCategory] || item.serviceCategory}
                </span>
            </div>

            {/* text info */}
            <div className="flex flex-1 flex-col p-4">
                <h3 className="font-bold leading-snug text-[#4a0a0d] transition group-hover:text-[#8B0000]">
                    {item.serviceName}
                </h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-gray-500">
                    {item.serviceDescription || "A sacred service offering at Gupt Upasana Temple."}
                </p>
                <div className="mt-3 flex items-center justify-between">
                    {minPrice > 0
                        ? <span className="text-xs font-semibold text-[#98701b]">From {formatCurrency(minPrice)}</span>
                        : <span className="text-xs text-gray-400">See options</span>}
                    <span className="rounded-lg bg-[#4a0a0d] px-3 py-1.5 text-xs font-bold text-[#e7c66b] transition group-hover:bg-[#8B0000]">
                        Book →
                    </span>
                </div>
            </div>
        </button>
    );
};

/* ─── Booking detail panel ─── */
const BookingPanel = ({ packages, initialPackage, onBack, onBooked }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isLoggedIn, user, authHeader } = useAuth();
    const { openCheckout } = useRazorpay();

    const [selectedPackageId, setSelectedPackageId] = useState(initialPackage._id);
    const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(getSubCategoryId(initialPackage.serviceAmounts?.[0]));
    const [selectedAmountId, setSelectedAmountId] = useState(initialPackage.serviceAmounts?.[0]?._id || "");

    const [devoteeType, setDevoteeType] = useState("individual");
    const [devoteeName, setDevoteeName] = useState("");
    const [devoteeCompanyName, setDevoteeCompanyName] = useState("");
    const [devoteeDesignation, setDevoteeDesignation] = useState("");
    const [devoteePhoto, setDevoteePhoto] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [familyMembers, setFamilyMembers] = useState([]);
    const [traditionalIntention, setTraditionalIntention] = useState("");
    const [gotra, setGotra] = useState("");
    const [sankalp, setSankalp] = useState("");
    const [preferredDate, setPreferredDate] = useState("");
    const [formError, setFormError] = useState("");
    const [paying, setPaying] = useState(false);

    const siblingPackages = packages.filter((p) => p.serviceCategory === initialPackage.serviceCategory);

    const selectedPackage = useMemo(
        () => packages.find((p) => p._id === selectedPackageId) || initialPackage,
        [packages, selectedPackageId, initialPackage],
    );

    const availableSubCategories = useMemo(() => {
        const seen = new Set();
        return (selectedPackage?.serviceAmounts || []).reduce((acc, option) => {
            const sc = option.serviceSubCategory;
            const id = getSubCategoryId(option);
            if (sc && typeof sc === "object" && id && !seen.has(id)) { seen.add(id); acc.push(sc); }
            return acc;
        }, []);
    }, [selectedPackage]);

    const availableAmounts = useMemo(
        () => (selectedPackage?.serviceAmounts || []).filter((o) => getSubCategoryId(o) === selectedSubCategoryId),
        [selectedPackage, selectedSubCategoryId],
    );
    const selectedAmount = availableAmounts.find((o) => o._id === selectedAmountId);

    const switchPackage = (pkg) => {
        const first = pkg.serviceAmounts?.[0];
        setSelectedPackageId(pkg._id);
        setSelectedSubCategoryId(getSubCategoryId(first));
        setSelectedAmountId(first?._id || "");
    };

    const chooseSubCategory = (id) => {
        setSelectedSubCategoryId(id);
        const first = selectedPackage?.serviceAmounts?.find((o) => getSubCategoryId(o) === id);
        setSelectedAmountId(first?._id || "");
    };

    const choosePhoto = (setter) => (e) => {
        const file = e.target.files?.[0] || null;
        e.target.value = "";
        if (!file) return;
        if (!file.type.startsWith("image/")) { setFormError("Photos must be image files."); return; }
        if (file.size > MAX_IMG_BYTES) { setFormError("Each photo must be 200 KB or smaller."); return; }
        setFormError("");
        setter(file);
    };

    const updatePerson = (setter, people, id, key, value) =>
        setter(people.map((p) => (p.id === id ? { ...p, [key]: value } : p)));
    const addPerson    = (setter, people) => setter([...people, makePerson()]);
    const removePerson = (setter, people, id) => setter(people.filter((p) => p.id !== id));

    const validateForm = () => {
        if (!selectedPackage)      return "Choose an available service.";
        if (!selectedSubCategoryId) return "Choose a service subcategory.";
        if (!selectedAmount)        return "Choose a service amount.";
        if (!devoteeName.trim())    return devoteeType === "organization" ? "Contact person's name is required." : "Devotee name is required.";
        if (devoteeType === "organization" && !devoteeCompanyName.trim()) return "Organization name is required.";
        const people = devoteeType === "organization" ? employees : familyMembers;
        for (const [i, p] of people.entries()) {
            const label = devoteeType === "organization" ? "Employee" : "Family member";
            if (!p.name.trim()) return `${label} ${i + 1}: enter a name.`;
            if (devoteeType === "individual" && !p.relation.trim()) return `Family member ${i + 1}: enter their relation.`;
        }
        return "";
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!isLoggedIn) { navigate("/auth", { state: { from: `${location.pathname}${location.search}` } }); return; }
        const err = validateForm();
        if (err) { setFormError(err); return; }

        const fd = new FormData();
        fd.append("servicePackageId", selectedPackage._id);
        fd.append("serviceAmountId", selectedAmountId);
        fd.append("devoteeType", devoteeType);
        fd.append("devoteeName", devoteeName.trim());
        fd.append("devoteeCompanyName", devoteeCompanyName.trim());
        fd.append("devoteeDesignation", devoteeDesignation.trim());
        fd.append("traditionalIntention", traditionalIntention.trim());
        fd.append("gotra", gotra.trim());
        fd.append("sankalp", sankalp.trim());
        fd.append("preferredDate", preferredDate);
        fd.append("employees", JSON.stringify(devoteeType === "organization"
            ? employees.map(({ name, gotra }) => ({ name: name.trim(), gotra: gotra.trim() })) : []));
        fd.append("familyMembers", JSON.stringify(devoteeType === "individual"
            ? familyMembers.map(({ name, relation, gotra }) => ({ name: name.trim(), relation: relation.trim(), gotra: gotra.trim() })) : []));
        if (devoteePhoto) fd.append("devoteePhoto", devoteePhoto);
        if (devoteeType === "organization") {
            const idx = [];
            employees.forEach((p, i) => { if (p.photo) { fd.append("employeePhotos", p.photo); idx.push(i); } });
            fd.append("employeePhotoIndexes", JSON.stringify(idx));
        } else {
            const idx = [];
            familyMembers.forEach((p, i) => { if (p.photo) { fd.append("familyPhotos", p.photo); idx.push(i); } });
            fd.append("familyPhotoIndexes", JSON.stringify(idx));
        }

        setPaying(true);
        setFormError("");
        const tid = toast.loading("Preparing your service booking...");
        try {
            const orderRes = await axios.post(serviceBookingUrl.createOrder, fd, { headers: authHeader, withCredentials: true });
            if (!orderRes.data?.success || !orderRes.data?.razorpay?.orderId)
                throw new Error(orderRes.data?.message || "Could not create a payment order.");
            const { serviceBookingId, bookingNo, razorpay: rp, user: bu } = orderRes.data;
            toast.loading("Opening secure Razorpay checkout...", { id: tid });
            const payRes = await openCheckout({
                key: rp.keyId, amount: rp.amount, currency: rp.currency, order_id: rp.orderId,
                name: "Gupt Upasana Temple", description: selectedPackage.serviceName, image: "/logo.png",
                prefill: { name: bu?.name || user?.name || "", email: bu?.email || user?.email || "", contact: bu?.contact || user?.phone || "" },
                notes: { serviceName: selectedPackage.serviceName, bookingNo },
                theme: { color: "#4A0A0D" },
            });
            toast.loading("Verifying your payment...", { id: tid });
            const verRes = await axios.post(serviceBookingUrl.verifyPayment, {
                serviceBookingId,
                razorpay_order_id: payRes.razorpay_order_id,
                razorpay_payment_id: payRes.razorpay_payment_id,
                razorpay_signature: payRes.razorpay_signature,
            }, { headers: authHeader, withCredentials: true });
            if (!verRes.data?.success) throw new Error(verRes.data?.message || "Payment verification failed.");
            toast.success("Service booking confirmed. 🙏", { id: tid });
            onBooked(verRes.data.serviceBooking);
        } catch (err) {
            const msg = err.response?.data?.message || err.message || "Booking could not be completed.";
            if (msg.toLowerCase().includes("dismiss"))
                toast.error("Payment cancelled. Your booking has not been confirmed.", { id: tid });
            else { toast.error(msg, { id: tid }); setFormError(msg); }
        } finally {
            setPaying(false);
        }
    };

    const colors = categoryColors[selectedPackage?.serviceCategory] || fallbackColor;

    return (
        <div className="max-w-7xl mx-auto">
            <button
                type="button"
                onClick={onBack}
                className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#e7c66b]/40 bg-white px-4 py-2.5 text-sm font-semibold text-[#4a0a0d] shadow-sm transition hover:bg-[#fcf8f0]"
            >
                <ArrowLeft size={15} /> 
            </button>

            <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.2fr]">
                {/* ── Left: service info ── */}
                <section className="space-y-5">
                    <div className="overflow-hidden rounded-2xl">
                        <img
                            src={selectedPackage?.serviceImg?.url || fallbackImg}
                            alt={selectedPackage?.serviceName}
                            onError={(e) => { e.currentTarget.src = fallbackImg; }}
                            className="h-56 w-full object-cover sm:h-72"
                        />
                    </div>

                    <div>
                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${colors.badge}`}>
                            {categoryNames[selectedPackage?.serviceCategory] || selectedPackage?.serviceCategory}
                        </span>
                        <h2 className="mt-2 font-serif text-2xl font-black text-[#4a0a0d]">{selectedPackage?.serviceName}</h2>
                        {selectedPackage?.serviceDescription && (
                            <p className="mt-2 text-sm leading-relaxed text-gray-600">{selectedPackage.serviceDescription}</p>
                        )}
                    </div>

                    {siblingPackages.length > 1 && (
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">More in this category</p>
                            <div className="flex flex-wrap gap-2">
                                {siblingPackages.map((pkg) => (
                                    <button
                                        key={pkg._id}
                                        type="button"
                                        onClick={() => switchPackage(pkg)}
                                        className={`flex items-center gap-2 overflow-hidden rounded-xl border p-2 text-left shadow-sm transition bg-white ${pkg._id === selectedPackageId ? "border-[#8B0000] ring-2 ring-[#8B0000]/10" : "border-[#e7c66b]/30 hover:border-[#e7c66b]"}`}
                                    >
                                        <img src={pkg.serviceImg?.url || fallbackImg} alt="" onError={(e) => { e.currentTarget.src = fallbackImg; }} className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                                        <span className="max-w-[120px] pr-1 text-xs font-semibold leading-tight text-[#4a0a0d]">{pkg.serviceName}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {selectedPackage?.serviceBenefits?.length > 0 && (
                        <div className="rounded-2xl border border-[#e7c66b]/30 bg-white p-5">
                            <h3 className="font-bold text-[#4a0a0d]">Benefits</h3>
                            <ul className="mt-3 space-y-2">
                                {selectedPackage.serviceBenefits.map((b, i) => (
                                    <li key={`${b}-${i}`} className="flex gap-2 text-sm text-gray-600">
                                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-green-600" />{b}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {selectedPackage?.serviceRules?.length > 0 && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                            <strong>Before booking</strong>
                            <ul className="mt-2 list-inside list-disc space-y-1">
                                {selectedPackage.serviceRules.map((r, i) => <li key={`${r}-${i}`}>{r}</li>)}
                            </ul>
                        </div>
                    )}
                </section>

                {/* ── Right: booking form ── */}
                <form onSubmit={handleBooking} className="space-y-6 rounded-3xl border border-[#e7c66b]/35 bg-white p-5 shadow-lg sm:p-7">
                    <div>
                        <h2 className="font-serif text-xl font-black text-[#4a0a0d]">Booking details</h2>
                        <p className="mt-1 text-sm text-gray-500">Your payment amount is securely confirmed by the server.</p>
                    </div>

                    {availableSubCategories.length > 0 && (
                        <div>
                            <label className={labelClass} htmlFor="service-subcategory">Service Subcategory *</label>
                            <div className="relative">
                                <select id="service-subcategory" required value={selectedSubCategoryId} onChange={(e) => chooseSubCategory(e.target.value)} className={`${fieldClass} appearance-none pr-10`}>
                                    <option value="">Select a subcategory</option>
                                    {availableSubCategories.map((sc) => <option key={sc._id} value={sc._id}>{sc.name}</option>)}
                                </select>
                                <ChevronDown size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8B0000]" />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className={labelClass} htmlFor="service-amount">Offering amount *</label>
                        <div className="relative">
                            <select id="service-amount" required value={selectedAmountId} onChange={(e) => setSelectedAmountId(e.target.value)} className={`${fieldClass} appearance-none pr-10`}>
                                {availableAmounts.map((opt) => (
                                    <option key={opt._id} value={opt._id}>
                                        {opt.label || selectedPackage?.serviceName}
                                        {opt.frequency ? ` · ${frequencyNames[opt.frequency] || opt.frequency}` : ""} — {formatCurrency(opt.amount)}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8B0000]" />
                        </div>
                        {selectedAmount && <p className="mt-2 text-right text-sm font-bold text-[#4a0a0d]">{formatCurrency(selectedAmount.amount)}</p>}
                    </div>

                    <fieldset>
                        <legend className={`${labelClass} mb-3`}>Booking for</legend>
                        <div className="grid grid-cols-2 gap-3">
                            {[["individual", "Individual / Family"], ["organization", "Organization"]].map(([value, label]) => (
                                <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold ${devoteeType === value ? "border-[#8B0000] bg-[#8B0000]/5 text-[#4a0a0d]" : "border-gray-200 text-gray-600"}`}>
                                    <input type="radio" name="devoteeType" value={value} checked={devoteeType === value} onChange={() => { setDevoteeType(value); setFormError(""); }} className="accent-[#8B0000]" />
                                    {label}
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass} htmlFor="devotee-name">{devoteeType === "organization" ? "Contact person's name *" : "Devotee name *"}</label>
                            <input id="devotee-name" required value={devoteeName} onChange={(e) => setDevoteeName(e.target.value)} className={fieldClass} placeholder="Full name" />
                        </div>
                        <PhotoInput label="Devotee photo" file={devoteePhoto} onChange={choosePhoto(setDevoteePhoto)} />
                        {devoteeType === "organization" && (
                            <>
                                <div>
                                    <label className={labelClass} htmlFor="company-name">Organization name *</label>
                                    <input id="company-name" required value={devoteeCompanyName} onChange={(e) => setDevoteeCompanyName(e.target.value)} className={fieldClass} placeholder="Organization" />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="designation">Designation</label>
                                    <input id="designation" value={devoteeDesignation} onChange={(e) => setDevoteeDesignation(e.target.value)} className={fieldClass} placeholder="Role / designation" />
                                </div>
                            </>
                        )}
                    </div>

                    {devoteeType === "individual" ? (
                        <section className="space-y-3 rounded-2xl bg-[#fcfaf5] p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-bold text-[#4a0a0d]">Family members</h3>
                                    <p className="mt-1 text-xs text-gray-500">Optional; add name, relation and gotra (up to 10).</p>
                                </div>
                                <button type="button" disabled={familyMembers.length >= MAX_PEOPLE_PER_BOOKING} onClick={() => addPerson(setFamilyMembers, familyMembers)} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#4a0a0d] shadow-sm disabled:opacity-50">
                                    <Plus size={14} /> Add
                                </button>
                            </div>
                            {familyMembers.map((p, i) => (
                                <div key={p.id} className="grid gap-3 rounded-xl border border-[#eee8dc] bg-white p-3 sm:grid-cols-2">
                                    <input aria-label={`Family member ${i + 1} name`} value={p.name} onChange={(e) => updatePerson(setFamilyMembers, familyMembers, p.id, "name", e.target.value)} className={fieldClass} placeholder="Name" />
                                    <input aria-label={`Family member ${i + 1} relation`} value={p.relation} onChange={(e) => updatePerson(setFamilyMembers, familyMembers, p.id, "relation", e.target.value)} className={fieldClass} placeholder="Relation" />
                                    <input aria-label={`Family member ${i + 1} gotra`} value={p.gotra} onChange={(e) => updatePerson(setFamilyMembers, familyMembers, p.id, "gotra", e.target.value)} className={fieldClass} placeholder="Gotra (optional)" />
                                    <button type="button" onClick={() => removePerson(setFamilyMembers, familyMembers, p.id)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                                        <Trash2 size={14} /> Remove
                                    </button>
                                </div>
                            ))}
                        </section>
                    ) : (
                        <section className="space-y-3 rounded-2xl bg-[#fcfaf5] p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-bold text-[#4a0a0d]">Employees</h3>
                                    <p className="mt-1 text-xs text-gray-500">Optional; add name and gotra (up to 10).</p>
                                </div>
                                <button type="button" disabled={employees.length >= MAX_PEOPLE_PER_BOOKING} onClick={() => addPerson(setEmployees, employees)} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#4a0a0d] shadow-sm disabled:opacity-50">
                                    <Plus size={14} /> Add
                                </button>
                            </div>
                            {employees.map((p, i) => (
                                <div key={p.id} className="grid gap-3 rounded-xl border border-[#eee8dc] bg-white p-3 sm:grid-cols-2">
                                    <input aria-label={`Employee ${i + 1} name`} value={p.name} onChange={(e) => updatePerson(setEmployees, employees, p.id, "name", e.target.value)} className={fieldClass} placeholder="Employee name" />
                                    <input aria-label={`Employee ${i + 1} gotra`} value={p.gotra} onChange={(e) => updatePerson(setEmployees, employees, p.id, "gotra", e.target.value)} className={fieldClass} placeholder="Gotra (optional)" />
                                    <button type="button" onClick={() => removePerson(setEmployees, employees, p.id)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                                        <Trash2 size={14} /> Remove employee
                                    </button>
                                </div>
                            ))}
                        </section>
                    )}

                    <section className="space-y-4">
                        <h3 className="text-sm font-bold text-[#4a0a0d]">Sankalp and preferences</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className={labelClass} htmlFor="gotra">Devotee Gotra</label>
                                <input id="gotra" value={gotra} onChange={(e) => setGotra(e.target.value)} className={fieldClass} placeholder="Gotra (optional)" />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="preferred-date">Preferred date</label>
                                <input id="preferred-date" type="date" min={new Date().toISOString().slice(0, 10)} value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className={fieldClass} />
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass} htmlFor="intention">Special Request</label>
                                <textarea id="intention" rows={2} value={traditionalIntention} onChange={(e) => setTraditionalIntention(e.target.value)} className={`${fieldClass} resize-y`} placeholder="Optional" />
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass} htmlFor="sankalp">Sankalp details</label>
                                <textarea id="sankalp" rows={2} value={sankalp} onChange={(e) => setSankalp(e.target.value)} className={`${fieldClass} resize-y`} placeholder="Optional" />
                            </div>
                        </div>
                    </section>

                    {formError && (
                        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>
                    )}

                    <div className="rounded-2xl border border-green-100 bg-green-50/70 p-4">
                        <div className="flex items-start gap-3">
                            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-green-700" />
                            <div>
                                <p className="text-sm font-bold text-green-900">Secure Razorpay payment</p>
                                <p className="mt-1 text-xs leading-relaxed text-green-800">The amount is verified against the selected service on our server before the booking is confirmed.</p>
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={paying} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4a0a0d] to-[#721117] px-5 py-4 text-sm font-bold text-[#e7c66b] shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500">
                        {paying
                            ? <><RefreshCw size={16} className="animate-spin" />Connecting to secure checkout...</>
                            : <>{isLoggedIn ? `Continue to payment${selectedAmount ? ` · ${formatCurrency(selectedAmount.amount)}` : ""}` : "Sign in to book"}<ArrowRight size={16} /></>}
                    </button>
                    <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-gray-400">
                        <LockKeyhole size={12} />Payment is processed securely by Razorpay.
                    </p>
                </form>
            </div>
        </div>
    );
};

/* ══════════════════════════════════════════
   Main page
══════════════════════════════════════════ */
const ServiceBookingPage = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [selectedService, setSelectedService] = useState(null);
    const [completedBooking, setCompletedBooking] = useState(null);
    const [activeCategory, setActiveCategory] = useState("all");

    useEffect(() => {
        let cancelled = false;
        const fetchPackages = async () => {
            try {
                const res = await axios.get(serviceUrl.packages);
                if (!res.data?.success) throw new Error("Unable to load service packages.");
                if (!cancelled) {
                    const available = (res.data.packages || []).filter((p) => p.active && p.status === "published");
                    setPackages(available);
                }
            } catch (err) {
                if (!cancelled) setLoadError(err.response?.data?.message || err.message || "Could not load services.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        fetchPackages();
        return () => { cancelled = true; };
    }, []);

    // All distinct categories present in loaded packages
    const categories = useMemo(
        () => ["all", ...new Set(packages.map((p) => p.serviceCategory))],
        [packages],
    );

    // Flat filtered list — no grouping
    const visiblePackages = useMemo(
        () => (activeCategory === "all" ? packages : packages.filter((p) => p.serviceCategory === activeCategory)),
        [packages, activeCategory],
    );

    const handleSelectService = (item) => {
        setSelectedService(item);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const handleBack = () => { setSelectedService(null); window.scrollTo({ top: 0, behavior: "smooth" }); };
    const handleBooked = (booking) => { setCompletedBooking(booking); setSelectedService(null); window.scrollTo({ top: 0, behavior: "smooth" }); };

    return (
        <div className="min-h-screen bg-[#FAF6EE] text-gray-800 ">
            {/* Hero */}
            <section className="relative overflow-hidden border-b-4 border-[#e7c66b] bg-gradient-to-br from-[#1c0406] via-[#4a0a0d] to-[#1a0305] px-5 py-14 text-center text-white sm:py-20">
                <h1 className="font-serif text-3xl font-black text-[#e7c66b] sm:text-5xl">Book a Sacred Service</h1>
                <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                    Choose a puja, havan or seva offering and share the details for your sankalp.
                </p>
            </section>

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">

                {/* ── Success screen ── */}
                {completedBooking ? (
                    <section className="mx-auto max-w-2xl rounded-3xl border border-green-200 bg-white p-7 text-center shadow-xl sm:p-10">
                        <CheckCircle2 size={50} className="mx-auto text-green-600" />
                        <h2 className="mt-5 font-serif text-2xl font-black text-[#4a0a0d]">Booking received</h2>
                        <p className="mt-2 text-sm text-gray-600">Your payment was verified. The temple team will follow up to confirm the service details.</p>
                        <div className="mt-6 rounded-2xl bg-[#fcfaf5] p-5 text-left">
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Booking number</p>
                            <p className="mt-1 text-lg font-bold text-[#4a0a0d]">{completedBooking.bookingNo}</p>
                            <div className="mt-4 flex justify-between gap-3 text-sm">
                                <span>{completedBooking.serviceNameSnapshot}</span>
                                <strong>{formatCurrency(completedBooking.amount, completedBooking.currency)}</strong>
                            </div>
                            <p className="mt-2 text-xs text-gray-500">
                                Payment status: <span className="font-semibold capitalize text-green-700">{completedBooking.paymentStatus}</span>
                            </p>
                        </div>
                        <button onClick={() => setCompletedBooking(null)} className="mt-6 rounded-xl bg-[#4a0a0d] px-5 py-3 text-sm font-bold text-[#e7c66b]">
                            Book another service
                        </button>
                    </section>

                ) : selectedService ? (
                    /* ── Detail / booking panel ── */
                    <BookingPanel
                        packages={packages}
                        initialPackage={selectedService}
                        onBack={handleBack}
                        onBooked={handleBooked}
                    />

                ) : (
                    /* ── Catalog: flat grid of all services ── */
                    <>
                        {loadError && (
                            <div role="alert" className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                <CircleAlert size={18} />{loadError}
                            </div>
                        )}

                        {loading ? (
                            <div className="rounded-2xl bg-white py-20 text-center text-sm text-gray-500">
                                <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-[#98701b]" />
                                Loading available services...
                            </div>
                        ) : packages.length === 0 ? (
                            <div className="rounded-2xl bg-white py-16 text-center">
                                <Sparkles size={30} className="mx-auto text-[#98701b]" />
                                <h2 className="mt-3 font-bold text-[#4a0a0d]">No services are available right now</h2>
                                <p className="mt-1 text-sm text-gray-500">Please check back soon.</p>
                            </div>
                        ) : (
                            <>
                                {/* ── Category filter tabs ── */}
                                <div className="mb-8 flex flex-wrap gap-2">
                                    {categories.map((cat) => {
                                        const active = activeCategory === cat;
                                        const colors = categoryColors[cat] || fallbackColor;
                                        return (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => setActiveCategory(cat)}
                                                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                                                    active
                                                        ? "bg-[#4a0a0d] text-[#e7c66b] shadow"
                                                        : "border border-[#e7c66b]/40 bg-white text-gray-700 hover:border-[#8B0000] hover:text-[#4a0a0d]"
                                                }`}
                                            >
                                                {cat !== "all" && (
                                                    <span className={`h-2 w-2 rounded-full ${active ? "bg-[#e7c66b]" : colors.dot}`} />
                                                )}
                                                {cat === "all" ? "All Services" : (categoryNames[cat] || cat.replaceAll("_", " "))}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* ── Flat grid — all visible services side by side ── */}
                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {visiblePackages.map((item) => (
                                        <ServiceCard key={item._id} item={item} onSelect={handleSelectService} />
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                )}
            </main>
                        <section className="mb-8 mt-16  max-w-7xl mx-auto ">

                    {/* Heading */}
                    <div className="text-center mb-8">

                        <h2 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif font-black text-[#a0101b]">
                            Find Us at Gupt Upasana Mandir
                        </h2>

                            <div className="mt-4 mb-4 w-20 h-[2px] mx-auto bg-[#a0101b] rounded-full" />

                        <p className="text-sm sm:text-[15px] text-gray-600 max-w-2xl mx-auto leading-7">
                            Visit Gupt Upasana Mandir and experience a sacred space
                            of devotion, faith and divine blessings.
                        </p>
                    </div>

                    {/* Map + Location Details */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-7">

                        {/* Google Map */}
                        <div className="lg:col-span-2 relative rounded-2xl overflow-hidden border border-[#a0101b]/20 shadow-lg h-[320px] sm:h-[400px] lg:h-[460px] bg-[#f5ede2]">

                            <iframe
                                title="Gupt Upasana Mandir Location"
                                src="https://maps.google.com/maps?q=22.5918454,88.4040757&z=17&output=embed"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />

                        </div>

                        {/* Location Information */}
                        <div className="rounded-2xl bg-[#4a0a0d] text-white p-6 sm:p-8 flex flex-col justify-center shadow-lg relative overflow-hidden">

                            <div className="relative z-10">

                                         <h3 className="text-2xl sm:text-3xl font-serif leading-10 tracking-wider text-[#e7c66b] mt-3 mb-5">
                                    Gupt Upasana
                                    <br />
                                    Mahakal-Mahakali Mandir
                                </h3>

                                <div className="h-px bg-[#e7c66b]/30 mb-5" />


                                <div className="flex items-start gap-3 mb-6">
                                    <MapPin size={19} className="text-[#e7c66b] shrink-0 mt-1" />

                                    <p className="text-sm leading-7 text-white/85">
                                        BC 160, Sector 1,
                                        Salt Lake, Kolkata – 700064,
                                        West Bengal, India.
                                    </p>
                                </div>

                                <a
                                    href="https://www.google.com/maps/place/Gupt+Upasana/@22.5918454,88.4040757,17z"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-full bg-[#e7c66b] text-[#4a0a0d] font-bold text-sm hover:bg-[#f5d98b] transition-all duration-300 shadow-md"
                                >
                                    {/* <MapPin size={17} /> */}
                                    Get Directions
                                    <ArrowRight size={17} />
                                </a>

                                <p className="text-[11px] text-white/50 text-center mt-5">
                                    We look forward to welcoming you.
                                </p>

                            </div>
                        </div>

                    </div>
                </section>
        </div>
    );
};

export default ServiceBookingPage;
