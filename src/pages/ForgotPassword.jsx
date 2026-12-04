import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { authUrl } from "../config/config";

const fieldClass =
    "w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition-colors focus:border-[#8B0000]";
const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-widest text-gray-500";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await axios.post(authUrl.forgotPassword, { email: email.trim() });
            if (res.data?.success) {
                setSent(true);
                toast.success("Reset link sent 🙏");
            } else {
                setError(res.data?.message || "Something went wrong.");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Could not send the reset link.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#FDF5E6] px-4 py-16">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="mb-8 text-center">
                    <span className="mb-3 block text-5xl">🔐</span>
                    <h1 className="text-2xl font-black text-[#8B0000]">Forgot Password</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Enter your registered email and we'll send you a reset link.
                    </p>
                </div>

                {/* Card */}
                <div className="overflow-hidden rounded-2xl border border-[#8B0000]/10 bg-white shadow-xl shadow-[#8B0000]/5">
                    <div className="h-1.5 bg-gradient-to-r from-[#8B0000] via-[#FFD700] to-[#8B0000]" />

                    <div className="p-7">
                        {sent ? (
                            <div className="text-center">
                                <span className="mb-4 block text-5xl">📧</span>
                                <h2 className="text-lg font-black text-[#5a0000]">Check your inbox</h2>
                                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                    If an active account uses <span className="font-semibold text-[#8B0000]">{email}</span>,
                                    a password reset link has been sent. Please check your email and follow the link.
                                </p>
                                <Link
                                    to="/auth"
                                    className="mt-6 inline-block rounded-xl bg-gradient-to-r from-[#8B0000] to-[#6b0000] px-6 py-3 text-sm font-black text-[#FFD700] shadow-lg shadow-[#8B0000]/20 transition hover:from-[#6b0000] hover:to-[#4a0000]"
                                >
                                    ← Back to Sign In
                                </Link>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className={labelClass} htmlFor="email">Email Address</label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="your@email.com"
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
                                    {loading ? "Sending…" : "Send Reset Link"}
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

export default ForgotPassword;
