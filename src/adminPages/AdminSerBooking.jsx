import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
    RefreshCw, Search, Filter, Eye, ChevronLeft, ChevronRight,
    AlertCircle, CheckCircle2, XCircle, Layers, IndianRupee, Tag,
    X,
} from "lucide-react";
import { serviceUrl } from "../config/config";
import fallbackImg from "../assets/fallback.jpeg";
import { getServiceImages } from "../utils/serviceImages";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const ADMIN_TOKEN = () => localStorage.getItem("admin_gupt");
const ITEMS_PER_PAGE = 10;

const categoryNames = {
    regular_puja: "Regular Puja",
    havan:        "Havan / Yagya",
    seva:         "Seva",
    special_puja: "Special Puja",
};

const categoryColors = {
    regular_puja: "bg-amber-50  text-amber-700  border-amber-200",
    havan:        "bg-orange-50 text-orange-700 border-orange-200",
    seva:         "bg-green-50  text-green-700  border-green-200",
    special_puja: "bg-purple-50 text-purple-700 border-purple-200",
};

const fmt = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const fmtINR = (n) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n) || 0);

// ─────────────────────────────────────────────────────────────────────────────
// Detail Modal
// ─────────────────────────────────────────────────────────────────────────────
const DetailModal = ({ service, onClose }) => {
    if (!service) return null;

    return (
        <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="bg-[#4a0a0d] px-6 py-5 flex items-center justify-between sticky top-0 z-10">
                    <div>
                        <p className="text-[#e7c66b] text-xs uppercase tracking-widest font-semibold">Service Details</p>
                        <h3 className="text-white text-lg font-bold mt-1">{service.serviceName}</h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Image */}
                    {getServiceImages(service)[0] && (
                        <img
                            src={getServiceImages(service)[0]}
                            alt={service.serviceName}
                            onError={(e) => { e.currentTarget.src = fallbackImg; }}
                            className="w-full h-52 object-cover rounded-xl"
                        />
                    )}

                    {/* Description */}
                    <div className="p-4 rounded-xl bg-[#fcfaf5] border border-[#f0ece4]">
                        <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-1">Description</p>
                        <p className="text-sm text-gray-800 leading-relaxed">{service.serviceDescription || "—"}</p>
                    </div>

                    {/* Meta grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                            ["Category",   categoryNames[service.serviceCategory] || service.serviceCategory],
                            ["Status",     service.status === "published" ? "Published" : "Draft"],
                            ["Active",     service.active ? "Yes" : "No"],
                            ["Created",    fmt(service.createdAt)],
                            ["Updated",    fmt(service.updatedAt)],
                        ].map(([label, value]) => (
                            <div key={label} className="p-4 rounded-xl bg-[#fcfaf5] border border-[#f0ece4]">
                                <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">{label}</p>
                                <p className="text-sm font-semibold text-[#4a0a0d] mt-1">{value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Amounts */}
                    {service.serviceAmounts?.length > 0 && (
                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-3">Pricing Tiers</p>
                            <div className="space-y-2">
                                {service.serviceAmounts.map((a) => (
                                    <div key={a._id} className="flex items-center justify-between p-3 rounded-xl bg-[#fcfaf5] border border-[#f0ece4]">
                                        <p className="text-sm font-semibold text-[#4a0a0d]">
                                            {a.serviceSubCategory?.name || a.label || "Package"}
                                        </p>
                                        <p className="text-sm font-bold text-[#4a0a0d]">{fmtINR(a.amount)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Benefits */}
                    {service.serviceBenefits?.length > 0 && (
                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-3">Benefits Included</p>
                            <ul className="space-y-1.5">
                                {service.serviceBenefits.map((b, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                        <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" /> {b}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Rules */}
                    {service.serviceRules?.length > 0 && (
                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-3">Rules & Guidelines</p>
                            <ul className="space-y-1.5">
                                {service.serviceRules.map((r, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                        <span className="text-[#8B0000] mt-0.5">•</span> {r}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="flex justify-end pt-2">
                        <button
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-xl bg-[#4a0a0d] text-[#e7c66b] font-semibold text-sm hover:bg-[#641116] transition"
                        >
                            Close Details
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Stats
// ─────────────────────────────────────────────────────────────────────────────
const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
    <div className="bg-white rounded-2xl border border-[#eee8dc] p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <h3 className="text-2xl font-bold text-[#4a0a0d] mt-2">{value ?? 0}</h3>
                <p className="text-xs text-gray-400 mt-2">{subtitle}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={22} />
            </div>
        </div>
    </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
const AdminSerBooking = () => {
    const [services,     setServices]     = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [error,        setError]        = useState(null);
    const [selected,     setSelected]     = useState(null);

    const [search,         setSearch]         = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter,   setStatusFilter]   = useState("all");
    const [currentPage,    setCurrentPage]    = useState(1);

    // ── fetch ──
    const requestServices = useCallback(async () => {
        const res = await axios.get(serviceUrl.adminAll, {
            headers: { Authorization: `Bearer ${ADMIN_TOKEN()}` },
            withCredentials: true,
        });
        if (!res.data?.success) throw new Error(res.data?.message || "Failed to load services.");
        return res.data.packages || [];
    }, []);

    const fetchServices = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setServices(await requestServices());
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Could not fetch services.");
        } finally {
            setLoading(false);
        }
    }, [requestServices]);

    useEffect(() => {
        let cancelled = false;
        requestServices()
            .then((items) => {
                if (!cancelled) {
                    setServices(items);
                    setError(null);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.response?.data?.message || err.message || "Could not fetch services.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [requestServices]);

    // ── derived ──
    const filtered = services.filter((s) => {
        if (categoryFilter !== "all" && s.serviceCategory !== categoryFilter) return false;
        if (statusFilter   !== "all" && s.status           !== statusFilter)   return false;
        const q = search.toLowerCase();
        if (!q) return true;
        return (
            s.serviceName?.toLowerCase().includes(q) ||
            s.serviceDescription?.toLowerCase().includes(q) ||
            s.serviceCategory?.toLowerCase().includes(q)
        );
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const paginated  = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const stats = {
        total:     services.length,
        published: services.filter((s) => s.status === "published").length,
        draft:     services.filter((s) => s.status !== "published").length,
        active:    services.filter((s) => s.active).length,
    };

    const handleSearch   = (v) => { setSearch(v);         setCurrentPage(1); };
    const handleCategory = (v) => { setCategoryFilter(v); setCurrentPage(1); };
    const handleStatus   = (v) => { setStatusFilter(v);   setCurrentPage(1); };

    return (
        <div className="min-h-screen bg-[#faf8f3] p-4 sm:p-6 lg:p-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#4a0a0d]">Services</h1>
                    <p className="text-sm text-gray-500 mt-1">View all puja & seva services listed on the platform.</p>
                </div>
                <button
                    onClick={fetchServices} disabled={loading}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#eee8dc] text-[#4a0a0d] font-semibold text-sm hover:bg-[#fbf2d9] transition disabled:opacity-60"
                >
                    <RefreshCw size={17} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <StatCard title="Total Services" value={stats.total}     subtitle="All registered services"      icon={Layers}       color="bg-[#f8edf0] text-[#4a0a0d]" />
                <StatCard title="Published"      value={stats.published} subtitle="Live and bookable"            icon={CheckCircle2} color="bg-green-50 text-green-600" />
                <StatCard title="Draft"          value={stats.draft}     subtitle="Not yet visible to devotees"  icon={XCircle}      color="bg-gray-50 text-gray-500" />
                <StatCard title="Active"         value={stats.active}    subtitle="Currently enabled services"   icon={Tag}          color="bg-[#fbf2d9] text-[#98701b]" />
            </div>

            {/* Table card */}
            <div className="bg-white rounded-2xl border border-[#eee8dc] shadow-sm overflow-hidden">

                {/* Toolbar */}
                <div className="p-5 sm:p-6 border-b border-[#f0ece4]">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-[#4a0a0d]">All Services</h2>
                            <p className="text-xs text-gray-400 mt-1">
                                Showing {filtered.length} of {services.length} services
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search service name…"
                                    value={search}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="w-full sm:w-56 pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#e7c66b] focus:ring-2 focus:ring-[#e7c66b]/20"
                                />
                            </div>

                            <div className="relative">
                                <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => handleCategory(e.target.value)}
                                    className="w-full sm:w-40 pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#e7c66b] bg-white"
                                >
                                    <option value="all">All Categories</option>
                                    <option value="regular_puja">Regular Puja</option>
                                    <option value="havan">Havan / Yagya</option>
                                    <option value="seva">Seva</option>
                                    <option value="special_puja">Special Puja</option>
                                </select>
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(e) => handleStatus(e.target.value)}
                                className="w-full sm:w-32 px-3 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#e7c66b] bg-white"
                            >
                                <option value="all">All Status</option>
                                <option value="published">Published</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border-b border-red-200 p-4 flex items-center justify-between text-sm text-red-700">
                        <div className="flex items-center gap-2"><AlertCircle size={18} /> {error}</div>
                        <button onClick={fetchServices} className="font-semibold underline">Retry</button>
                    </div>
                )}

                {/* Body */}
                {loading ? (
                    <div className="py-20 flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-4 border-[#e7c66b] border-t-[#4a0a0d] rounded-full animate-spin" />
                        <p className="text-sm text-gray-500 mt-4">Loading services…</p>
                    </div>
                ) : paginated.length === 0 ? (
                    <div className="py-20 text-center">
                        <div className="w-16 h-16 rounded-full bg-[#fbf2d9] flex items-center justify-center mx-auto mb-4">
                            <Layers size={28} className="text-[#98701b]" />
                        </div>
                        <h3 className="text-lg font-bold text-[#4a0a0d]">No Services Found</h3>
                        <p className="text-sm text-gray-400 mt-2">Try adjusting your search or filters.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[900px]">
                            <thead>
                                <tr className="bg-[#fcfaf5] text-xs uppercase tracking-wider text-gray-500 border-b border-[#f0ece4]">
                                    <th className="px-5 py-4 font-semibold">Service</th>
                                    <th className="px-5 py-4 font-semibold">Category</th>
                                    <th className="px-5 py-4 font-semibold">Pricing</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 font-semibold">Active</th>
                                    <th className="px-5 py-4 font-semibold">Created</th>
                                    <th className="px-5 py-4 font-semibold text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginated.map((s) => {
                                    const minAmt = Math.min(
                                        ...(s.serviceAmounts || []).map((a) => Number(a.amount) || 0).filter(Boolean)
                                    );
                                    const catCls = categoryColors[s.serviceCategory] || "bg-gray-50 text-gray-600 border-gray-200";

                                    return (
                                        <tr key={s._id} className="hover:bg-[#fdfbf6] transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={getServiceImages(s)[0] || fallbackImg}
                                                        alt={s.serviceName}
                                                        onError={(e) => { e.currentTarget.src = fallbackImg; }}
                                                        className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#f0ece4]"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-bold text-[#4a0a0d] max-w-[200px] truncate">
                                                            {s.serviceName}
                                                        </p>
                                                        <p className="text-xs text-gray-400 max-w-[200px] line-clamp-1 mt-0.5">
                                                            {s.serviceDescription}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${catCls}`}>
                                                    {categoryNames[s.serviceCategory] || s.serviceCategory}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-[#4a0a0d] flex items-center gap-1">
                                                    <IndianRupee size={12} />
                                                    {isFinite(minAmt) && minAmt > 0 ? `${minAmt}` : "—"}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    {s.serviceAmounts?.length || 0} tier{s.serviceAmounts?.length !== 1 ? "s" : ""}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${s.status === "published" ? "bg-green-50 text-green-700 border border-green-200" : "bg-gray-100 text-gray-600 border border-gray-200"}`}>
                                                    {s.status === "published" ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                                                    {s.status === "published" ? "Published" : "Draft"}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`inline-block w-2.5 h-2.5 rounded-full ${s.active ? "bg-green-500" : "bg-gray-300"}`} />
                                                <span className={`text-xs ml-2 font-medium ${s.active ? "text-green-700" : "text-gray-400"}`}>
                                                    {s.active ? "Active" : "Inactive"}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="text-xs text-gray-500">{fmt(s.createdAt)}</p>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <button
                                                    onClick={() => setSelected(s)}
                                                    className="w-8 h-8 rounded-lg bg-[#fbf2d9] text-[#4a0a0d] hover:bg-[#e7c66b] transition flex items-center justify-center mx-auto"
                                                    title="View service details"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && paginated.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-[#f0ece4]">
                        <p className="text-xs text-gray-500">
                            Showing <span className="font-semibold text-[#4a0a0d]">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                            <span className="font-semibold text-[#4a0a0d]">{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)}</span> of{" "}
                            <span className="font-semibold text-[#4a0a0d]">{filtered.length}</span> records
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => p - 1)}
                                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-40 hover:bg-[#fbf2d9] transition"
                            >
                                <ChevronLeft size={17} />
                            </button>
                            <span className="text-sm font-semibold text-[#4a0a0d] px-3">
                                {currentPage} / {totalPages}
                            </span>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage((p) => p + 1)}
                                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-40 hover:bg-[#fbf2d9] transition"
                            >
                                <ChevronRight size={17} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selected && (
                <DetailModal service={selected} onClose={() => setSelected(null)} />
            )}
        </div>
    );
};

export default AdminSerBooking;
