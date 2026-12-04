import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
    CheckCircle2, Layers, Pencil, Plus,
    RefreshCw, Trash2, X,
} from "lucide-react";
import { serviceCategoryUrl } from "../config/config";
import { handleAdminAuthError } from "./adminAuthGuard";

const TOKEN_KEY  = "admin_gupt";
const fieldClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-[#e7c66b] focus:ring-2 focus:ring-[#e7c66b]/20";

const getAuthConfig = () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    return {
        headers: { Authorization: `Bearer ${token}` },
    };
};

const AdminSerCategories = () => {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [error,      setError]      = useState("");
    const [saving,     setSaving]     = useState(false);
    const [deletingId, setDeletingId] = useState("");
    const [formError,  setFormError]  = useState("");
    const [editing,    setEditing]    = useState(null);   // null = create mode
    const [name,       setName]       = useState("");

    // ── fetch ──────────────────────────────────────────────────────────────
    const requestCategories = useCallback(async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        const res = await axios.get(serviceCategoryUrl.list, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.data?.success) throw new Error("Unable to fetch service categories.");
        return res.data.serviceCategories || [];
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            const items = await requestCategories();
            setCategories(items);
            setError("");
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setError(err.response?.data?.message || err.message || "Unable to fetch service categories.");
        } finally {
            setLoading(false);
        }
    }, [navigate, requestCategories]);

    useEffect(() => {
        let cancelled = false;
        requestCategories()
            .then((items) => {
                if (!cancelled) {
                    setCategories(items);
                    setError("");
                }
            })
            .catch((err) => {
                if (cancelled || handleAdminAuthError(err, navigate)) return;
                setError(err.response?.data?.message || err.message || "Unable to fetch service categories.");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [navigate, requestCategories]);

    // ── form helpers ────────────────────────────────────────────────────────
    const resetForm = () => {
        setEditing(null);
        setName("");
        setFormError("");
    };

    const startEdit = (item) => {
        setEditing(item);
        setName(item.name);
        setFormError("");
    };

    // ── submit (create or update) ───────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setFormError("Category name is required.");
            return;
        }

        const config = getAuthConfig();
        if (!config) {
            setFormError("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }

        setSaving(true);
        setFormError("");
        try {
            if (editing) {
                await axios.patch(
                    serviceCategoryUrl.update(editing._id),
                    { name: name.trim() },
                    config,
                );
                toast.success("Service category updated.");
            } else {
                await axios.post(
                    serviceCategoryUrl.create,
                    { name: name.trim() },
                    config,
                );
                toast.success("Service category created.");
            }
            resetForm();
            await fetchCategories();
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            setFormError(err.response?.data?.message || "Unable to save category.");
        } finally {
            setSaving(false);
        }
    };

    // ── delete ──────────────────────────────────────────────────────────────
    const handleDelete = async (item) => {
        if (!window.confirm(`Delete the "${item.name}" category?\n\nThis will fail if any service package or subcategory uses it.`)) return;

        const config = getAuthConfig();
        if (!config) {
            toast.error("Admin session not found. Please sign in again.");
            navigate("/admin/login", { replace: true });
            return;
        }

        setDeletingId(item._id);
        try {
            await axios.delete(serviceCategoryUrl.delete(item._id), config);
            toast.success("Service category deleted.");
            if (editing?._id === item._id) resetForm();
            await fetchCategories();
        } catch (err) {
            if (handleAdminAuthError(err, navigate)) return;
            toast.error(err.response?.data?.message || "Unable to delete category.");
        } finally {
            setDeletingId("");
        }
    };

    // ── render ──────────────────────────────────────────────────────────────
    return (
        <main className="min-h-screen bg-[#faf8f3] p-4 sm:p-6 lg:p-8">

            {/* Header */}
            <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#98701b]">
                        Gupt Upasana Administration
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-[#4a0a0d] sm:text-3xl">
                        Service Categories
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage top-level categories used by service packages and subcategories.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => { setLoading(true); fetchCategories(); }}
                    disabled={loading}
                    className="inline-flex items-center gap-2 self-start rounded-xl border border-[#eee8dc] bg-white px-4 py-3 text-sm font-semibold text-[#4a0a0d] disabled:opacity-60 sm:self-auto"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </header>

            {/* Stats row */}
            <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">Total Categories</p>
                    <p className="mt-2 text-2xl font-bold text-[#4a0a0d]">{categories.length}</p>
                    <p className="mt-1 text-xs text-gray-400">Active service categories</p>
                </div>
            </div>

            {/* Global error */}
            {error && (
                <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </p>
            )}

            <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.65fr)]">

                {/* ── List ── */}
                <div className="rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-2">
                        <Layers size={18} className="text-[#98701b]" />
                        <h2 className="font-bold text-[#4a0a0d]">Existing Categories</h2>
                        <span className="ml-auto rounded-full bg-[#fbf2d9] px-3 py-1 text-xs font-semibold text-[#98701b]">
                            {categories.length}
                        </span>
                    </div>

                    {loading ? (
                        <div className="py-12 text-center text-sm text-gray-500">
                            <RefreshCw size={20} className="mx-auto mb-2 animate-spin text-[#98701b]" />
                            Loading categories…
                        </div>
                    ) : categories.length === 0 ? (
                        <p className="rounded-xl bg-[#fcfaf5] p-6 text-center text-sm text-gray-500">
                            No categories yet. Create one using the form.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {categories.map((item) => (
                                <article
                                    key={item._id}
                                    className="flex flex-col gap-3 rounded-xl border border-[#f0ece4] p-4 sm:flex-row sm:items-center"
                                >
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold text-[#4a0a0d]">{item.name}</h3>
                                        <p className="mt-0.5 text-xs text-gray-400 font-mono">{item._id}</p>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => startEdit(item)}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#fbf2d9] px-3 py-2 text-xs font-semibold text-[#4a0a0d] hover:bg-[#f5e7b5] transition"
                                        >
                                            <Pencil size={13} /> Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item)}
                                            disabled={deletingId === item._id}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50 transition"
                                        >
                                            {deletingId === item._id
                                                ? <RefreshCw size={13} className="animate-spin" />
                                                : <Trash2 size={13} />}
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Form ── */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-2xl border border-[#eee8dc] bg-white p-5 shadow-sm sm:p-6"
                >
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-bold text-[#4a0a0d]">
                            {editing ? "Edit Category" : "Create Category"}
                        </h2>
                        {editing && (
                            <button
                                type="button"
                                onClick={resetForm}
                                aria-label="Cancel editing"
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 transition"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <label className="block text-xs font-semibold text-gray-600">
                        Category name *
                        <input
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Regular Puja or special_puja"
                            className={`${fieldClass} mt-2`}
                        />
                        <span className="mt-1 block text-[11px] text-gray-400">
                            Enter the exact category name used by subcategories and service packages.
                        </span>
                    </label>

                    {formError && (
                        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {formError}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4a0a0d] px-5 py-3 text-sm font-semibold text-[#e7c66b] disabled:opacity-60 hover:bg-[#641116] transition"
                    >
                        {saving
                            ? <><RefreshCw size={15} className="animate-spin" /> Saving…</>
                            : editing
                                ? <><CheckCircle2 size={15} /> Update Category</>
                                : <><Plus size={15} /> Create Category</>
                        }
                    </button>
                </form>

            </section>
        </main>
    );
};

export default AdminSerCategories;
