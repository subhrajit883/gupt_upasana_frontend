import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
    AlertCircle,
    CheckCircle2,
    MessageSquareHeart,
    Pencil,
    RefreshCw,
    Search,
    Star,
    Trash2,
    X,
} from "lucide-react";
import { reviewUrl } from "../config/config";
import { handleAdminAuthError } from "./adminAuthGuard";

const TOKEN_KEY = "admin_gupt";

const fieldClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-[#e7c66b] focus:ring-2 focus:ring-[#e7c66b]/20";
const labelClass =
    "mb-2 block text-[11px] font-semibold uppercase tracking-wider text-gray-500";

const formatDate = (d) =>
    d
        ? new Date(d).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : "—";

const getInitials = (name = "") =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || "")
        .join("") || "D";

const StarDisplay = ({ rating = 5, size = 14 }) => (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
            <Star
                key={star}
                size={size}
                className={star <= Math.round(rating) ? "fill-[#d4a017] text-[#d4a017]" : "text-gray-300"}
            />
        ))}
    </div>
);

const AdminReview = () => {
    const navigate = useNavigate();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("all");

    const [editing, setEditing] = useState(null);
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState("");
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const requestReviews = useCallback(async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        const res = await axios.get(reviewUrl.create, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.data?.success) throw new Error(res.data?.message || "Unable to fetch reviews.");
        return res.data.reviews || [];
    }, []);

    const fetchReviews = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const list = await requestReviews();
            setReviews(list);
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setError(err.response?.data?.message || err.message || "Unable to fetch reviews.");
        } finally {
            setLoading(false);
        }
    }, [navigate, requestReviews]);

    useEffect(() => {
        let cancelled = false;
        requestReviews()
            .then((list) => {
                if (!cancelled) {
                    setReviews(list);
                    setError("");
                }
            })
            .catch((err) => {
                if (cancelled || handleAdminAuthError(err, navigate)) return;
                setError(err.response?.data?.message || err.message || "Unable to fetch reviews.");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [navigate, requestReviews]);

    const stats = useMemo(() => {
        const total = reviews.length;
        const avg = total
            ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / total).toFixed(1)
            : "0.0";
        const fiveStars = reviews.filter((r) => Number(r.rating) === 5).length;
        return { total, avg, fiveStars };
    }, [reviews]);

    const filteredReviews = useMemo(() => {
        const q = search.trim().toLowerCase();
        return reviews.filter((r) => {
            const matchesSearch =
                !q ||
                r.name?.toLowerCase().includes(q) ||
                r.comment?.toLowerCase().includes(q);
            const matchesRating =
                ratingFilter === "all" || Number(r.rating) === Number(ratingFilter);
            return matchesSearch && matchesRating;
        });
    }, [reviews, search, ratingFilter]);

    const openEdit = (item) => {
        setEditing(item);
        setEditRating(Number(item.rating) || 5);
        setEditComment(item.comment || "");
        setFormError("");
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!editComment.trim()) {
            setFormError("Review comment cannot be empty.");
            return;
        }
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            toast.error("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }

        setSaving(true);
        setFormError("");
        try {
            const res = await axios.patch(
                `${reviewUrl.create}/${editing._id}`,
                {
                    rating: Number(editRating),
                    comment: editComment.trim(),
                },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            if (!res.data?.success) throw new Error(res.data?.message || "Failed to update review.");
            toast.success("Review updated successfully.");
            setEditing(null);
            await fetchReviews();
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setFormError(err.response?.data?.message || err.message || "Unable to update review.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            toast.error("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }

        setDeleting(true);
        try {
            const res = await axios.delete(`${reviewUrl.create}/${deleteTarget._id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.data?.success) throw new Error(res.data?.message || "Failed to delete review.");
            toast.success("Review deleted.");
            setDeleteTarget(null);
            await fetchReviews();
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            toast.error(err.response?.data?.message || err.message || "Unable to delete review.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#faf8f3] p-4 sm:p-6 lg:p-8">
            <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#98701b]">
                        Gupt Upasana Administration
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-[#4a0a0d] sm:text-3xl">
                        Devotee Reviews
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        View, edit ratings/comments, or remove devotee reviews.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={fetchReviews}
                    disabled={loading}
                    className="inline-flex items-center gap-2 self-start rounded-xl border border-[#eee8dc] bg-white px-4 py-3 text-sm font-semibold text-[#4a0a0d] hover:bg-[#fbf2d9] disabled:opacity-60 sm:self-auto transition"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </header>

            {/* Stats */}
            <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total Reviews</p>
                    <p className="mt-2 text-2xl font-bold text-[#4a0a0d]">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Average Rating</p>
                    <div className="mt-2 flex items-center gap-2">
                        <p className="text-2xl font-bold text-[#4a0a0d]">{stats.avg}</p>
                        <Star size={18} className="fill-[#d4a017] text-[#d4a017]" />
                    </div>
                </div>
                <div className="rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">5-Star Reviews</p>
                    <p className="mt-2 text-2xl font-bold text-[#4a0a0d]">{stats.fiveStars}</p>
                </div>
            </section>

            {/* Error */}
            {error && (
                <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={18} />
                    <span className="flex-1">{error}</span>
                    <button type="button" onClick={fetchReviews} className="font-semibold underline">
                        Retry
                    </button>
                </div>
            )}

            {/* Filter Toolbar */}
            <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#eee8dc] bg-white p-4 sm:flex-row">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by devotee name or comment..."
                        className={`${fieldClass} pl-10`}
                    />
                </div>
                <select
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                    className={`${fieldClass} sm:w-48`}
                >
                    <option value="all">All ratings</option>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                </select>
            </section>

            {/* Content */}
            {loading ? (
                <div className="rounded-2xl border border-[#eee8dc] bg-white py-20 text-center text-sm text-gray-500">
                    <RefreshCw size={22} className="mx-auto mb-3 animate-spin text-[#98701b]" />
                    Loading reviews...
                </div>
            ) : filteredReviews.length === 0 ? (
                <div className="rounded-2xl border border-[#eee8dc] bg-white py-16 text-center">
                    <MessageSquareHeart size={30} className="mx-auto text-[#98701b]" />
                    <h2 className="mt-3 font-bold text-[#4a0a0d]">No reviews found</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        {search || ratingFilter !== "all"
                            ? "Try adjusting your search or rating filter."
                            : "No devotee reviews have been submitted yet."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filteredReviews.map((rev) => (
                        <article
                            key={rev._id}
                            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f8edf0] text-xs font-black text-[#4a0a0d]">
                                            {getInitials(rev.name)}
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-[#4a0a0d]">{rev.name}</h3>
                                            <p className="text-xs text-gray-400">{formatDate(rev.createdAt)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-full border border-[#efdfae] bg-[#fbf2d9] px-2.5 py-1 text-xs font-bold text-[#4a0a0d]">
                                        <span>{rev.rating}</span>
                                        <Star size={12} className="fill-[#d4a017] text-[#d4a017]" />
                                    </div>
                                </div>

                                <div className="mt-3">
                                    <StarDisplay rating={rev.rating} size={14} />
                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-gray-600 break-words">
                                    “{rev.comment}”
                                </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#f0ece4] pt-4">
                                <span className="text-[11px] font-mono text-gray-400">
                                    #{rev._id?.slice(-6)}
                                </span>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(rev)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#fbf2d9] px-3.5 py-2 text-xs font-semibold text-[#4a0a0d] hover:bg-[#f2e2b3] transition"
                                    >
                                        <Pencil size={13} /> Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(rev)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
                                    >
                                        <Trash2 size={13} /> Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Edit Review Modal */}
            {editing && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onClick={() => !saving && setEditing(null)}
                >
                    <div
                        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <header className="flex items-center justify-between bg-[#4a0a0d] px-6 py-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-[#e7c66b]">
                                    Edit Review
                                </p>
                                <h2 className="mt-1 text-lg font-bold text-white">{editing.name}</h2>
                            </div>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => setEditing(null)}
                                aria-label="Close modal"
                                className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 disabled:opacity-50"
                            >
                                <X size={18} />
                            </button>
                        </header>

                        <form onSubmit={handleUpdate} className="space-y-5 p-6">
                            <div>
                                <label className={labelClass}>Rating *</label>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setEditRating(star)}
                                            aria-label={`Set rating to ${star} stars`}
                                            className="rounded-lg p-1.5 hover:bg-[#fcfaf5] transition"
                                        >
                                            <Star
                                                size={26}
                                                className={
                                                    star <= editRating
                                                        ? "fill-[#d4a017] text-[#d4a017]"
                                                        : "text-gray-300"
                                                }
                                            />
                                        </button>
                                    ))}
                                    <span className="ml-2 text-sm font-bold text-[#4a0a0d]">
                                        {editRating} / 5
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="edit-review-comment">
                                    Comment *
                                </label>
                                <textarea
                                    id="edit-review-comment"
                                    rows={4}
                                    required
                                    value={editComment}
                                    onChange={(e) => setEditComment(e.target.value)}
                                    className={`${fieldClass} resize-y`}
                                    placeholder="Update review comment..."
                                />
                            </div>

                            {formError && (
                                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {formError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setEditing(null)}
                                    className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#4a0a0d] px-5 py-2.5 text-sm font-semibold text-[#e7c66b] disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <RefreshCw size={15} className="animate-spin" /> Saving...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={15} /> Update Review
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => !deleting && setDeleteTarget(null)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Trash2 size={28} className="mx-auto text-red-600" />
                        <h2 className="mt-3 font-bold text-[#4a0a0d]">Delete review?</h2>
                        <p className="mt-2 text-sm text-gray-500">
                            This will permanently delete the review by <strong>{deleteTarget.name}</strong>.
                        </p>
                        <div className="mt-6 flex justify-center gap-3">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeleteTarget(null)}
                                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={handleDelete}
                                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {deleting && <RefreshCw size={14} className="animate-spin" />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminReview;
