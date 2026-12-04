import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { authUrl } from "../config/config";
import { useAuth } from "../context/AuthContext";

const typeLabels = {
    individual: "Individual Devotee",
    organisation: "Organisation",
    organization: "Organisation",
    admin: "Administrator",
};

const formatType = (type) =>
    typeLabels[(type || "").toLowerCase()] ||
    (type ? type.charAt(0).toUpperCase() + type.slice(1) : "Devotee");

const getInitials = (name) =>
    (name || "Devotee")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("");

/* ── Small labelled info row ── */
const InfoRow = ({ icon, label, value }) => (
    <div className="flex items-start gap-3 rounded-2xl border border-[#8B0000]/10 bg-white p-4 shadow-sm">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B0000]/5 text-[#8B0000]">
            {icon}
        </span>
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{label}</p>
            <p className="mt-0.5 break-words text-sm font-semibold text-[#5a0000]">{value || "—"}</p>
        </div>
    </div>
);

const SkeletonCard = () => (
    <div className="animate-pulse rounded-3xl border border-[#8B0000]/10 bg-white p-7 shadow-sm">
        <div className="mx-auto h-24 w-24 rounded-full bg-gray-200" />
        <div className="mx-auto mt-4 h-5 w-40 rounded bg-gray-200" />
        <div className="mx-auto mt-2 h-3 w-24 rounded bg-gray-100" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 rounded-2xl bg-gray-100" />)}
        </div>
    </div>
);

const MyProfilePage = () => {
    const { isLoggedIn, authHeader } = useAuth();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isLoggedIn) {
            navigate("/auth", { state: { from: "/my-profile" } });
            return;
        }
        let cancelled = false;
        const fetchProfile = async () => {
            try {
                const res = await axios.get(authUrl.me, { headers: authHeader, withCredentials: true });
                if (!cancelled && res.data?.success) setUser(res.data.user);
                else if (!cancelled) setError("Could not load your profile.");
            } catch (e) {
                if (!cancelled) setError(e.response?.data?.message || "Could not load your profile.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        fetchProfile();
        return () => { cancelled = true; };
    }, [isLoggedIn, authHeader, navigate]);

    return (
        <div className="min-h-screen bg-[#FDF5E6]">
            {/* Header banner */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#1a0a00] via-[#5a0000] to-[#1a0a00] px-6 py-12 text-center">
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.05] select-none">
                    <span className="text-[14rem] font-bold text-[#FFD700]">ॐ</span>
                </div>
                <div className="relative z-10">
                    <span className="mb-3 block text-4xl">🪔</span>
                    <h1 className="text-3xl font-black text-[#FFD700]">My Profile</h1>
                    <p className="mt-2 text-sm text-white/60">Your devotee details with Gupt Upasana</p>
                </div>
            </div>

            <div className="mx-auto max-w-3xl px-4 py-10">
                {error && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600">
                        <span className="mb-2 block text-3xl">⚠️</span>
                        {error}
                    </div>
                )}

                {loading ? (
                    <SkeletonCard />
                ) : user ? (
                    <div className="overflow-hidden rounded-3xl border border-[#8B0000]/10 bg-white shadow-xl shadow-[#8B0000]/5">
                        <div className="h-1.5 bg-gradient-to-r from-[#8B0000] via-[#FFD700] to-[#8B0000]" />

                        {/* Identity */}
                        <div className="border-b border-gray-100 bg-[#FDF5E6]/60 px-7 py-8 text-center">
                            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#FFD700] bg-gradient-to-br from-[#8B0000] to-[#5a0000] text-3xl font-black text-[#FFD700] shadow-lg shadow-[#8B0000]/20">
                                {getInitials(user.name)}
                            </div>
                            <h2 className="mt-4 text-2xl font-black text-[#5a0000]">{user.name}</h2>
                            <span className="mt-2 inline-block rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#8B0000]">
                                {formatType(user.type)}
                            </span>
                        </div>

                        {/* Details */}
                        <div className="grid gap-4 p-7 sm:grid-cols-2">
                            <InfoRow
                                label="Phone"
                                value={user.phone}
                                icon={
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                }
                            />
                            <InfoRow
                                label="Email"
                                value={user.email}
                                icon={
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                }
                            />
                            <div className="sm:col-span-2">
                                <InfoRow
                                    label="Address"
                                    value={user.address}
                                    icon={
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    }
                                />
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-7 py-5">
                            <Link
                                to="/my-donations"
                                className="inline-flex items-center gap-2 rounded-xl border border-[#8B0000]/20 px-5 py-2.5 text-sm font-bold text-[#8B0000] transition hover:bg-[#8B0000]/5"
                            >
                                📿 My Donations
                            </Link>
                            <Link
                                to="/donate"
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B0000] to-[#6b0000] px-5 py-2.5 text-sm font-black text-[#FFD700] shadow-lg shadow-[#8B0000]/20 transition hover:from-[#6b0000] hover:to-[#4a0000]"
                            >
                                🙏 Offer Seva
                            </Link>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default MyProfilePage;
