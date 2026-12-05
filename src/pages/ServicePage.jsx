import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    HandHeart,
    MapPin,
    RefreshCw,
    Sparkles,
} from "lucide-react";

import { serviceCategoryUrl, serviceUrl } from "../config/config";
import fallbackImg from "../assets/fallback.jpeg";
import { stripHtml } from "../utils/richText";
import { getServiceImages } from "../utils/serviceImages";

const categoryNames = {
    regular_puja: "Regular Puja",
    havan: "Havan / Yagya",
    seva: "Seva",
    special_puja: "Special / Festival Puja",
};

// Per-category accent colours used on filter tabs
const categoryColors = {
    regular_puja: { badge: "bg-amber-100 text-amber-800", dot: "bg-amber-500", tab: "border-amber-400 text-amber-800" },
    havan: { badge: "bg-orange-100 text-orange-800", dot: "bg-orange-500", tab: "border-orange-400 text-orange-800" },
    seva: { badge: "bg-green-100 text-green-800", dot: "bg-green-500", tab: "border-green-400 text-green-800" },
    special_puja: { badge: "bg-purple-100 text-purple-800", dot: "bg-purple-500", tab: "border-purple-400 text-purple-800" },
};
const fallbackColor = { badge: "bg-gray-100 text-gray-700", dot: "bg-gray-400", tab: "border-gray-400 text-gray-700" };

const formatCurrency = (amount, currency = "INR") =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(amount) || 0);

const getSortableOrder = (value) => (
    value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value))
        ? Number(value)
        : Number.MAX_SAFE_INTEGER
);

/* ─── Seva Offering card in the flat catalog grid ─── */
const ServiceCard = ({ item, onSelect }) => {
    const images = useMemo(() => {
        const list = getServiceImages(item);
        return list.length > 0 ? list : [fallbackImg];
    }, [item]);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const minPrice = Math.min(...(item.serviceAmounts || []).map((a) => Number(a.amount) || 0).filter(Boolean));

    // Automatic carousel for multi-image cards
    useEffect(() => {
        if (images.length <= 1) return undefined;
        const timer = setInterval(() => {
            setActiveImageIndex((prev) => (prev + 1) % images.length);
        }, 3500);
        return () => clearInterval(timer);
    }, [images.length]);

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={() => onSelect(item)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(item);
                }
            }}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#e7c66b]/35 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#e7c66b] hover:shadow-xl hover:shadow-[#4a0a0d]/10 focus:outline-none focus:ring-2 focus:ring-[#8B0000]/30"
        >
            {/* thumbnail carousel */}
            <div className="relative h-72 lg:h-72 xl:h-80 w-full overflow-hidden bg-[#f5ede2]">
                <img
                    src={images[activeImageIndex] || fallbackImg}
                    alt={`${item.serviceName} ${activeImageIndex + 1}`}
                    onError={(e) => { e.currentTarget.src = fallbackImg; }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />

                {images.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setActiveImageIndex((i) => (i - 1 + images.length) % images.length);
                            }}
                            aria-label={`Previous image of ${item.serviceName}`}
                            className="absolute top-1/2 left-2.5 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-[#e7c66b] opacity-0 backdrop-blur-xs transition hover:bg-black/75 group-hover:opacity-100"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setActiveImageIndex((i) => (i + 1) % images.length);
                            }}
                            aria-label={`Next image of ${item.serviceName}`}
                            className="absolute top-1/2 right-2.5 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-[#e7c66b] opacity-0 backdrop-blur-xs transition hover:bg-black/75 group-hover:opacity-100"
                        >
                            <ChevronRight size={16} />
                        </button>

                        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2 py-1 backdrop-blur-xs">
                            {images.map((_, dotIdx) => (
                                <button
                                    key={dotIdx}
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveImageIndex(dotIdx);
                                    }}
                                    aria-label={`View image ${dotIdx + 1}`}
                                    className={`h-1.5 rounded-full transition-all ${
                                        activeImageIndex === dotIdx
                                            ? "w-4 bg-[#e7c66b]"
                                            : "w-1.5 bg-white/60 hover:bg-white"
                                    }`}
                                />
                            ))}
                        </div>

                        <span className="absolute right-3 bottom-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                            {activeImageIndex + 1} / {images.length}
                        </span>
                    </>
                )}
            </div>

            {/* text info */}
            <div className="flex flex-1 flex-col p-4 lg:p-5">
                <h3 className="font-serif text-base font-bold leading-snug text-[#4a0a0d] transition group-hover:text-[#8B0000]">
                    {item.serviceName}
                </h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-gray-500">
                    {stripHtml(item.serviceDescription) || "A sacred Seva Offering at Gupt Upasana Temple."}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#f3ecdc] pt-3">
                    {minPrice > 0
                        ? <span className="text-xs font-bold text-[#98701b]">From {formatCurrency(minPrice)}</span>
                        : <span className="text-xs text-gray-400">See options</span>}
                    <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#4a0a0d] to-[#6b0d12] px-3.5 py-1.5 text-xs font-bold text-[#e7c66b] shadow-xs transition group-hover:from-[#6b0d12] group-hover:to-[#8B0000]">
                        Book <span className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                    </span>
                </div>
            </div>
        </article>
    );
};

/* ══════════════════════════════════════════
   Main page
══════════════════════════════════════════ */
const ServicePage = () => {
    const navigate = useNavigate();
    const [packages, setPackages] = useState([]);
    const [serviceCategories, setServiceCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [activeCategory, setActiveCategory] = useState("all");

    useEffect(() => {
        let cancelled = false;
        const fetchCatalog = async () => {
            try {
                const [pkgRes, catRes] = await Promise.all([
                    axios.get(serviceUrl.packages),
                    axios.get(serviceCategoryUrl.list).catch(() => null),
                ]);
                if (!pkgRes.data?.success) throw new Error("Unable to load Seva Offering packages.");
                if (!cancelled) {
                    const available = (pkgRes.data.packages || [])
                        .filter((p) => p.active && p.status === "published")
                        .sort((a, b) => getSortableOrder(a.order) - getSortableOrder(b.order));
                    setPackages(available);
                    setServiceCategories(catRes?.data?.serviceCategories || []);
                }
            } catch (err) {
                if (!cancelled) setLoadError(err.response?.data?.message || err.message || "Could not load Seva Offering.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        fetchCatalog();
        return () => { cancelled = true; };
    }, []);

    // All categories fetched from API plus any category referenced on loaded packages
    const categories = useMemo(() => {
        const fetchedNames = serviceCategories.map((c) => c.name).filter(Boolean);
        const packageNames = packages.map((p) => p.serviceCategory).filter(Boolean);
        return ["all", ...new Set([...fetchedNames, ...packageNames])];
    }, [serviceCategories, packages]);

    // Flat filtered list — no grouping
    const visiblePackages = useMemo(
        () => (activeCategory === "all" ? packages : packages.filter((p) => p.serviceCategory === activeCategory)),
        [packages, activeCategory],
    );

    const handleSelectService = (item) => {
        navigate(`/seva-offering/${item._id}`);
    };

    return (
        <div className="min-h-screen bg-[#FAF6EE] text-gray-800 ">
            {/* Hero */}
            <section className="relative bg-gradient-to-br from-[#1a0507] via-[#52090e] to-[#240306] overflow-hidden text-white">
                {/* Sacred Om watermark */}
                <div className="absolute inset-0 flex items-center justify-end pr-10 opacity-[0.04] pointer-events-none select-none">
                    <span className="text-[18rem] font-bold text-[#FFD700]">ॐ</span>
                </div>

                {/* Ambient glows */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#e7c652]/5 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#e7c652]/5 rounded-full blur-[120px] pointer-events-none" />

                <div className="relative z-10 max-w-5xl mx-auto px-6 py-14 text-center">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#e7c66b] font-serif mb-4 leading-tight">
                        Book a Sacred Seva Offering
                    </h1>

                    <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                        Choose a puja, havan or seva offering and share the details for your sankalp.
                        Every offering is received with reverence and devotion.
                    </p>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:pt-6 lg:pb-12">
                {loadError && (
                    <div role="alert" className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <CircleAlert size={18} />{loadError}
                    </div>
                )}

                {loading ? (
                    <div className="rounded-2xl bg-white py-20 text-center text-sm text-gray-500">
                        <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-[#98701b]" />
                        Loading available Seva Offering...
                    </div>
                ) : packages.length === 0 ? (
                    <div className="rounded-2xl bg-white py-16 text-center">
                        <HandHeart size={30} className="mx-auto text-[#98701b]" />
                        <h2 className="mt-3 font-bold text-[#4a0a0d]">No Seva Offering are available right now</h2>
                        <p className="mt-1 text-sm text-gray-500">Please check back soon.</p>
                    </div>
                ) : (
                    <>
                        {/* ── Category filter tabs (unchanged on < lg; top bar with right-aligned filters on lg+/xl) ── */}
                        <div className="mb-8 lg:mb-6 lg:flex lg:items-center lg:justify-between lg:gap-6 lg:rounded-2xl lg:border lg:border-[#e7c66b]/35 lg:bg-white/90 lg:px-5 lg:py-3.5 lg:shadow-sm">
                            <div className="hidden lg:flex lg:items-center lg:gap-3 lg:shrink-0">
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4a0a0d]/8 text-[#8B0000]">
                                    <HandHeart size={16} />
                                </span>
                                <div>
                                    <p className="font-serif text-base font-bold text-[#4a0a0d] leading-tight">
                                        Sacred Seva Offering
                                    </p>
                                    <p className="text-[11px] font-medium text-gray-500">
                                        Showing {visiblePackages.length} {visiblePackages.length === 1 ? "offering" : "offerings"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 lg:justify-end">
                                {categories.map((cat) => {
                                    const active = activeCategory === cat;
                                    const colors = categoryColors[cat] || fallbackColor;
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setActiveCategory(cat)}
                                            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${active
                                                ? "bg-gradient-to-r from-[#4a0a0d] to-[#6e0f14] text-[#e7c66b] shadow-md shadow-[#4a0a0d]/15"
                                                : "border border-[#e7c66b]/45 bg-white text-gray-700 hover:border-[#8B0000] hover:text-[#4a0a0d]"
                                                }`}
                                        >
                                            {cat !== "all" && (
                                                <span className={`h-2 w-2 rounded-full ${active ? "bg-[#e7c66b]" : colors.dot}`} />
                                            )}
                                            {cat === "all" ? "All Seva Offering" : (categoryNames[cat] || cat.replaceAll("_", " "))}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* ── Flat grid — all visible Seva Offering cards side by side ── */}
                        {visiblePackages.length === 0 ? (
                            <div className="rounded-2xl bg-white py-12 text-center border border-[#e7c66b]/30">
                                <Sparkles size={26} className="mx-auto text-[#98701b]" />
                                <h3 className="mt-3 font-bold text-[#4a0a0d]">No offerings in this category yet</h3>
                                <p className="mt-1 text-sm text-gray-500">Please choose another category or view all Seva Offering.</p>
                                <button
                                    type="button"
                                    onClick={() => setActiveCategory("all")}
                                    className="mt-4 rounded-xl bg-[#4a0a0d] px-4 py-2 text-xs font-bold text-[#e7c66b]"
                                >
                                    Show All Seva Offering
                                </button>
                            </div>
                        ) : (
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                                {visiblePackages.map((item) => (
                                    <ServiceCard key={item._id} item={item} onSelect={handleSelectService} />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </main>

            <section className="mb-8 mt-16 max-w-7xl mx-auto px-4 sm:px-6">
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

export default ServicePage;
