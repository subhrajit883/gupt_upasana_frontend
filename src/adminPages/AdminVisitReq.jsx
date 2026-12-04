import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
    RefreshCw, Search, Filter, Eye, ChevronLeft, ChevronRight,
    Calendar, User, Building2, Phone, AlertCircle, CheckCircle2,
    XCircle, Clock, X, MapPin,
} from "lucide-react";
import { bookVisitUrl } from "../config/config";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const ADMIN_TOKEN = () => localStorage.getItem("admin_gupt");
const ITEMS_PER_PAGE = 10;

const fmt = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
    });
};

const STATUSES = ["pending", "visited", "not_visited"];

const statusMeta = {
    pending:     { label: "Pending",     cls: "bg-amber-50  text-amber-700  border-amber-200",  icon: <Clock size={12} /> },
    visited:     { label: "Visited",     cls: "bg-green-50  text-green-700  border-green-200",  icon: <CheckCircle2 size={12} /> },
    not_visited: { label: "Not Visited", cls: "bg-red-50    text-red-600    border-red-200",    icon: <XCircle size={12} /> },
};

const StatusBadge = ({ status }) => {
    const m = statusMeta[status] || statusMeta.pending;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${m.cls}`}>
            {m.icon} {m.label}
        </span>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Detail Modal (same style as PujaUpdateDetailModal)
// ─────────────────────────────────────────────────────────────────────────────
const DetailModal = ({ enquiry, onClose, onStatusChange, updating }) => {
    if (!enquiry) return null;

    const details = [
        ["Visitor Name",    enquiry.user?.name || enquiry.authorisedContact || "—"],
        ["Email",           enquiry.user?.email || "—"],
        ["Phone",           enquiry.user?.phone || "—"],
        ["Visit Type",      enquiry.type === "organisation" ? "Organisation" : "Individual"],
        ["Company",         enquiry.companyName || "—"],
        ["Designation",     enquiry.designation || "—"],
        ["Contact Person",  enquiry.authorisedContact || "—"],
        ["Visit Date",      fmt(enquiry.visitDate)],
        ["Submitted On",    fmt(enquiry.createdAt)],
        ["Current Status",  statusMeta[enquiry.visitStatus]?.label || enquiry.visitStatus],
    ];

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
                        <p className="text-[#e7c66b] text-xs uppercase tracking-widest font-semibold">
                            Visit Request Details
                        </p>
                        <h3 className="text-white text-lg font-bold mt-1">
                            {enquiry.user?.name || enquiry.authorisedContact || "Devotee"}
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Reason */}
                    {enquiry.reasonForVisit && (
                        <div className="p-4 rounded-xl bg-[#fcfaf5] border border-[#f0ece4]">
                            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-1">
                                Reason for Visit
                            </p>
                            <p className="text-sm text-gray-800 leading-relaxed">{enquiry.reasonForVisit}</p>
                        </div>
                    )}

                    {/* Sankalp */}
                    {enquiry.sankalp && (
                        <div className="p-4 rounded-xl bg-[#fcfaf5] border border-[#f0ece4]">
                            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-1">
                                Sankalp Intention
                            </p>
                            <p className="text-sm text-gray-800 leading-relaxed">{enquiry.sankalp}</p>
                        </div>
                    )}

                    {/* Metadata grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {details.map(([label, value]) => (
                            <div key={label} className="p-4 rounded-xl bg-[#fcfaf5] border border-[#f0ece4]">
                                <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">{label}</p>
                                <p className="text-sm font-semibold text-[#4a0a0d] mt-1 break-all">{value || "—"}</p>
                            </div>
                        ))}
                    </div>

                    {/* Status update */}
                    <div>
                        <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-3">Update Status</p>
                        <div className="flex gap-2 flex-wrap">
                            {STATUSES.map((s) => {
                                const m = statusMeta[s];
                                const isActive = enquiry.visitStatus === s;
                                return (
                                    <button
                                        key={s}
                                        type="button"
                                        disabled={updating || isActive}
                                        onClick={() => onStatusChange(enquiry._id, s)}
                                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200
                                            ${isActive ? `${m.cls} cursor-default` : "bg-white border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700"}
                                            disabled:opacity-50`}
                                    >
                                        {updating && !isActive ? <RefreshCw size={11} className="animate-spin" /> : m.icon}
                                        {m.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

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
// Stats cards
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
// Inline status selector in table row
// ─────────────────────────────────────────────────────────────────────────────
const InlineStatusSelect = ({ current, onSelect, disabled }) => (
    <select
        value={current}
        disabled={disabled}
        onChange={(e) => onSelect(e.target.value)}
        className="text-xs rounded-lg border border-gray-200 bg-white px-2 py-1.5 outline-none focus:border-[#e7c66b] cursor-pointer disabled:opacity-60 transition"
    >
        {STATUSES.map((s) => (
            <option key={s} value={s}>{statusMeta[s].label}</option>
        ))}
    </select>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
const AdminVisitReq = () => {
    const [enquiries, setEnquiries] = useState([]);
    const [loading,   setLoading]   = useState(true);
    const [error,     setError]     = useState(null);
    const [updating,  setUpdating]  = useState(false);
    const [selected,  setSelected]  = useState(null);

    const [search,       setSearch]       = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter,   setTypeFilter]   = useState("all");
    const [currentPage,  setCurrentPage]  = useState(1);

    // ── fetch ──
    const fetchEnquiries = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(bookVisitUrl.getbyAdmin, {
                headers: { Authorization: `Bearer ${ADMIN_TOKEN()}` },
                withCredentials: true,
            });
            if (res.data?.success) setEnquiries(res.data.enquiries || []);
            else setError(res.data?.message || "Failed to load.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not fetch visit requests.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchEnquiries(); }, [fetchEnquiries]);

    // ── update status ──
    const handleStatusChange = async (id, visitStatus) => {
        setUpdating(true);
        try {
            const res = await axios.patch(
                `${bookVisitUrl.statusByAdmin}/${id}`,
                { visitStatus },
                { headers: { Authorization: `Bearer ${ADMIN_TOKEN()}` }, withCredentials: true }
            );
            if (res.data?.success) {
                setEnquiries((prev) => prev.map((e) => e._id === id ? { ...e, visitStatus } : e));
                setSelected((prev) => prev?._id === id ? { ...prev, visitStatus } : prev);
            }
        } catch (err) {
            console.error("Status update failed:", err);
        } finally {
            setUpdating(false);
        }
    };

    // ── derived data ──
    const filtered = enquiries.filter((e) => {
        if (statusFilter !== "all" && e.visitStatus !== statusFilter) return false;
        if (typeFilter   !== "all" && e.type !== typeFilter)          return false;
        const q = search.toLowerCase();
        if (!q) return true;
        return (
            e.user?.name?.toLowerCase().includes(q) ||
            e.user?.email?.toLowerCase().includes(q) ||
            e.user?.phone?.includes(q) ||
            e.companyName?.toLowerCase().includes(q) ||
            e.reasonForVisit?.toLowerCase().includes(q)
        );
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const paginated  = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const stats = {
        total:       enquiries.length,
        pending:     enquiries.filter((e) => e.visitStatus === "pending").length,
        visited:     enquiries.filter((e) => e.visitStatus === "visited").length,
        not_visited: enquiries.filter((e) => e.visitStatus === "not_visited").length,
    };

    // Reset to page 1 on filter change
    const handleSearch = (v) => { setSearch(v); setCurrentPage(1); };
    const handleStatus = (v) => { setStatusFilter(v); setCurrentPage(1); };
    const handleType   = (v) => { setTypeFilter(v); setCurrentPage(1); };

    return (
        <div className="min-h-screen bg-[#faf8f3] p-4 sm:p-6 lg:p-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#4a0a0d]">Visit Requests</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage devotee visit enquiries and update their status.</p>
                </div>
                <button
                    onClick={fetchEnquiries} disabled={loading}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#eee8dc] text-[#4a0a0d] font-semibold text-sm hover:bg-[#fbf2d9] transition disabled:opacity-60"
                >
                    <RefreshCw size={17} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <StatCard title="Total Requests" value={stats.total}       subtitle="All visit enquiries received"    icon={Calendar}     color="bg-[#f8edf0] text-[#4a0a0d]" />
                <StatCard title="Pending"         value={stats.pending}     subtitle="Awaiting admin review"           icon={Clock}         color="bg-amber-50 text-amber-600" />
                <StatCard title="Visited"         value={stats.visited}     subtitle="Completed visits"                icon={CheckCircle2}  color="bg-green-50 text-green-600" />
                <StatCard title="Not Visited"     value={stats.not_visited} subtitle="Did not visit the mandir"        icon={XCircle}       color="bg-red-50 text-red-500" />
            </div>

            {/* Table card */}
            <div className="bg-white rounded-2xl border border-[#eee8dc] shadow-sm overflow-hidden">

                {/* Toolbar */}
                <div className="p-5 sm:p-6 border-b border-[#f0ece4]">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-[#4a0a0d]">All Visit Requests</h2>
                            <p className="text-xs text-gray-400 mt-1">
                                Showing {filtered.length} of {enquiries.length} requests
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            {/* Search */}
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search name, email, phone…"
                                    value={search}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="w-full sm:w-56 pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#e7c66b] focus:ring-2 focus:ring-[#e7c66b]/20"
                                />
                            </div>

                            {/* Status filter */}
                            <div className="relative">
                                <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => handleStatus(e.target.value)}
                                    className="w-full sm:w-36 pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#e7c66b] bg-white"
                                >
                                    <option value="all">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="visited">Visited</option>
                                    <option value="not_visited">Not Visited</option>
                                </select>
                            </div>

                            {/* Type filter */}
                            <select
                                value={typeFilter}
                                onChange={(e) => handleType(e.target.value)}
                                className="w-full sm:w-36 px-3 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-[#e7c66b] bg-white"
                            >
                                <option value="all">All Types</option>
                                <option value="individual">Individual</option>
                                <option value="organisation">Organisation</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border-b border-red-200 p-4 flex items-center justify-between text-sm text-red-700">
                        <div className="flex items-center gap-2"><AlertCircle size={18} />{error}</div>
                        <button onClick={fetchEnquiries} className="font-semibold underline">Retry</button>
                    </div>
                )}

                {/* Body */}
                {loading ? (
                    <div className="py-20 flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-4 border-[#e7c66b] border-t-[#4a0a0d] rounded-full animate-spin" />
                        <p className="text-sm text-gray-500 mt-4">Loading visit requests…</p>
                    </div>
                ) : paginated.length === 0 ? (
                    <div className="py-20 text-center">
                        <div className="w-16 h-16 rounded-full bg-[#fbf2d9] flex items-center justify-center mx-auto mb-4">
                            <Calendar size={28} className="text-[#98701b]" />
                        </div>
                        <h3 className="text-lg font-bold text-[#4a0a0d]">No Visit Requests Found</h3>
                        <p className="text-sm text-gray-400 mt-2">Try adjusting your filters.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[900px]">
                            <thead>
                                <tr className="bg-[#fcfaf5] text-xs uppercase tracking-wider text-gray-500 border-b border-[#f0ece4]">
                                    <th className="px-5 py-4 font-semibold">Visitor</th>
                                    <th className="px-5 py-4 font-semibold">Type</th>
                                    <th className="px-5 py-4 font-semibold">Visit Date</th>
                                    <th className="px-5 py-4 font-semibold">Reason</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 font-semibold">Submitted</th>
                                    <th className="px-5 py-4 font-semibold text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {paginated.map((e) => (
                                    <tr key={e._id} className="hover:bg-[#fdfbf6] transition-colors">
                                        <td className="px-5 py-4">
                                            <p className="text-sm font-bold text-[#4a0a0d]">
                                                {e.user?.name || e.authorisedContact || "—"}
                                            </p>
                                            <p className="text-xs text-gray-400">{e.user?.email || "—"}</p>
                                            {e.user?.phone && (
                                                <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                                                    <Phone size={10} /> {e.user.phone}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${e.type === "organisation" ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-gray-50 text-gray-600 border-gray-200"}`}>
                                                {e.type === "organisation" ? <Building2 size={11} /> : <User size={11} />}
                                                {e.type === "organisation" ? "Organisation" : "Individual"}
                                            </span>
                                            {e.companyName && (
                                                <p className="text-xs text-gray-400 mt-1 max-w-[120px] truncate">{e.companyName}</p>
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-xs font-medium text-gray-700 whitespace-nowrap">{fmt(e.visitDate)}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-xs text-gray-500 max-w-[200px] line-clamp-2">{e.reasonForVisit || "—"}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <InlineStatusSelect
                                                current={e.visitStatus}
                                                onSelect={(s) => handleStatusChange(e._id, s)}
                                                disabled={updating}
                                            />
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-xs text-gray-500 whitespace-nowrap">
                                                {new Date(e.createdAt).toLocaleDateString("en-IN")}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            <button
                                                onClick={() => setSelected(e)}
                                                className="w-8 h-8 rounded-lg bg-[#fbf2d9] text-[#4a0a0d] hover:bg-[#e7c66b] transition flex items-center justify-center mx-auto"
                                                title="View full details"
                                            >
                                                <Eye size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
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
                <DetailModal
                    enquiry={selected}
                    onClose={() => setSelected(null)}
                    onStatusChange={handleStatusChange}
                    updating={updating}
                />
            )}
        </div>
    );
};

export default AdminVisitReq;
