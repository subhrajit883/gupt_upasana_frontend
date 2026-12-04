import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { authUrl } from "../config/config";

const fieldClass =
    "w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition-colors focus:border-[#8B0000]";
const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-widest text-gray-500";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";

    const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);

    const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (form.newPassword.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        if (form.newPassword !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        setLoading(true);
        try {
            const res = await axios.post(authUrl.resetPassword, {
                token,
                newPassword: form.newPassword,
            });
            if (res.data?.success) {
                setDone(true);
                toast.success("Password reset successfully 🙏");
            } else {
                setError(res.data?.message || "Could not reset your password.");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Could not reset your password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#FDF5E6] px-4 py-16">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="mb-8 text-center">
                    <span className="mb-3 block text-5xl">🔑</span>
                    <h1 className="text-2xl font-black text-[#8B0000]">Reset Password</h1>
                    <p className="mt-1 text-sm text-gray-500">Choose a new password for your account.</p>
                </div>

                {/* Card */}
                <div className="overflow-hidden rounded-2xl border border-[#8B0000]/10 bg-white shadow-xl shadow-[#8B0000]/5">
                    <div className="h-1.5 bg-gradient-to-r from-[#8B0000] via-[#FFD700] to-[#8B0000]" />

                    <div className="p-7">
                        {!token ? (
                            <div className="text-center">
                                <span className="mb-4 block text-5xl">⚠️</span>
                                <h2 className="text-lg font-black text-[#5a0000]">Invalid reset link</h2>
                                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                    This password reset link is missing its token. Please request a new link to continue.
                                </p>
                                <Link
                                    to="/forgot-password"
                                    className="mt-6 inline-block rounded-xl bg-gradient-to-r from-[#8B0000] to-[#6b0000] px-6 py-3 text-sm font-black text-[#FFD700] shadow-lg shadow-[#8B0000]/20 transition hover:from-[#6b0000] hover:to-[#4a0000]"
                                >
                                    Request a new link
                                </Link>
                            </div>
                        ) : done ? (
                            <div className="text-center">
                                <span className="mb-4 block text-5xl">✅</span>
                                <h2 className="text-lg font-black text-[#5a0000]">Password updated</h2>
                                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                    Your password has been reset successfully. You can now sign in with your new password.
                                </p>
                                <Link
                                    to="/auth"
                                    className="mt-6 inline-block rounded-xl bg-gradient-to-r from-[#8B0000] to-[#6b0000] px-6 py-3 text-sm font-black text-[#FFD700] shadow-lg shadow-[#8B0000]/20 transition hover:from-[#6b0000] hover:to-[#4a0000]"
                                >
                                    Continue to Sign In
                                </Link>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className={labelClass} htmlFor="newPassword">New Password</label>
                                    <input
                                        id="newPassword"
                                        name="newPassword"
                                        type="password"
                                        value={form.newPassword}
                                        onChange={handleChange}
                                        placeholder="Min. 6 characters"
                                        required
                                        className={fieldClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="confirmPassword">Confirm Password</label>
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        value={form.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Re-enter your new password"
                                        required
                                        className={fieldClass}
                                    />
                                </div>

                                {error && (
                                    <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-500">{error}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full rounded-xl bg-gradient-to-r from-[#8B0000] to-[#6b0000] py-3.5 text-sm font-black tracking-wide text-[#FFD700] shadow-lg shadow-[#8B0000]/20 transition-all duration-300 hover:from-[#6b0000] hover:to-[#4a0000] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {loading ? "Resetting…" : "Reset Password"}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* Back link */}
                <div className="mt-6 text-center">
                    <Link to="/auth" className="text-sm text-gray-400 transition-colors hover:text-[#8B0000]">
                        ← Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
