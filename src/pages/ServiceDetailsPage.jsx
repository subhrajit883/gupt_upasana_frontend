import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    ImagePlus,
    LockKeyhole,
    MessageSquareHeart,
    Plus,
    RefreshCw,
    Send,
    ShieldCheck,
    Sparkles,
    Star,
    Trash2,
} from "lucide-react";

import { reviewUrl, serviceBookingUrl, serviceUrl } from "../config/config";
import { useAuth } from "../context/AuthContext";
import { useRazorpay } from "../hooks/useRazorpay";
import fallbackImg from "../assets/fallback.jpeg";
import sradhaSevaImg from "../assets/special_puja/shraddha_seva.jpg";
import mahaSevaImg from "../assets/special_puja/maha_seva.jpg";
import bhagtiSevaImg from "../assets/special_puja/bhagti_seva.jpg";
import sankalpaSevaImg from "../assets/special_puja/sankalpa_seva.jpg";
import vishesSevaImg from "../assets/special_puja/vishes_seva.jpg";
import pashuAnnaSevaImg from "../assets/pashu_seva/Anna_seva.png";
import pashuKarunaSevaImg from "../assets/pashu_seva/karuna_seva.png";
import pashuRakshaSevaImg from "../assets/pashu_seva/raksha_seva.png";
import pashuAarogyaSevaImg from "../assets/pashu_seva/aarogya_seva.jpeg";
import { isEmptyRichHtml, normalizeRichHtml } from "../utils/richText";
import { getServiceImages } from "../utils/serviceImages";

const pashuSevaImages = [
    pashuAnnaSevaImg,
    pashuKarunaSevaImg,
    pashuRakshaSevaImg,
    pashuAarogyaSevaImg,
];

const getSpecialPujaOptionImage = (name = "") => {
    const normalized = String(name).toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!normalized) return null;
    if (
        normalized.includes("shraddh") ||
        normalized.includes("sraddh") ||
        normalized.includes("shradh") ||
        normalized.includes("sradh")
    ) {
        return sradhaSevaImg;
    }
    if (normalized.includes("maha")) return mahaSevaImg;
    if (normalized.includes("bhagt") || normalized.includes("bhakt")) return bhagtiSevaImg;
    if (normalized.includes("sankalp")) return sankalpaSevaImg;
    if (normalized.includes("vishes")) return vishesSevaImg;
    return null;
};

const getOptionImage = ({ option, index = 0, serviceName = "" }) => {
    const subName = option?.serviceSubCategory?.name || "";
    const fallbackName = option?.label || "";
    const isPashuSeva = String(serviceName).trim().toLowerCase() === "pashu seva";

    if (isPashuSeva) {
        const normalizedSub = subName.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (normalizedSub.includes("anna")) return pashuAnnaSevaImg;
        if (normalizedSub.includes("karuna")) return pashuKarunaSevaImg;
        if (normalizedSub.includes("raksha")) return pashuRakshaSevaImg;
        if (normalizedSub.includes("aarogya") || normalizedSub.includes("arogya")) return pashuAarogyaSevaImg;
        return pashuSevaImages[index % pashuSevaImages.length];
    }

    return getSpecialPujaOptionImage(subName || fallbackName);
};

const formatDate = (d) =>
    d
        ? new Date(d).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : "";

const getReviewStats = (reviews = []) => {
    if (!reviews.length) {
        return {
            averageRating: "5.0",
            totalReviews: 0,
            distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, percentage: 0 })),
        };
    }

    const total = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    const averageRating = (sum / total).toFixed(1);
    const distribution = [5, 4, 3, 2, 1].map((stars) => {
        const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
        return {
            stars,
            count,
            percentage: Math.round((count / total) * 100),
        };
    });

    return { averageRating, totalReviews: total, distribution };
};

const MAX_IMG_BYTES = 200 * 1024;
const MAX_PEOPLE_PER_BOOKING = 10;

const devoteeAvatars = [
    { initials: "AC", bg: "bg-amber-700", text: "text-amber-50" },
    { initials: "SS", bg: "bg-[#6b0d12]", text: "text-[#f4dc86]" },
    { initials: "VG", bg: "bg-emerald-700", text: "text-emerald-50" }

];

const fieldClass =
    "w-full rounded-xl border border-[#e7c66b]/40 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#8B0000] focus:ring-4 focus:ring-[#8B0000]/10";
const labelClass = "mb-2 block text-xs font-semibold text-gray-700";

const formatCurrency = (amount, currency = "INR") =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(amount) || 0);

const frequencyNames = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", half_yearly: "Half-yearly", yearly: "Yearly" };

const getSubCategoryId = (option) => option?.serviceSubCategory?._id || option?.serviceSubCategory || "";
const makePerson = () => ({ id: `${Date.now()}-${Math.random()}`, name: "", relation: "", gotra: "", photo: null });
const getInitials = (name = "") =>
    name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");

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

/* ─── Star rating row ─── */
const StarRow = ({ rating = 5, size = 14 }) => (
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

/* ─── Keyed detail + booking + reviews body ─── */
const ServiceDetailsContent = ({ selectedPackage, siblingPackages }) => {
    const { user, authHeader } = useAuth();
    const { openCheckout } = useRazorpay();

    const images = useMemo(() => {
        const list = getServiceImages(selectedPackage);
        return list.length > 0 ? list : [fallbackImg];
    }, [selectedPackage]);

    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [selectedOptionPreview, setSelectedOptionPreview] = useState(null);

    // Automatic image carousel (never pauses on hover)
    useEffect(() => {
        if (images.length <= 1 || selectedOptionPreview) return undefined;
        const timer = setInterval(() => {
            setActiveImageIndex((prev) => (prev + 1) % images.length);
        }, 3500);
        return () => clearInterval(timer);
    }, [images.length, selectedOptionPreview]);

    // Booking form state
    const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(
        getSubCategoryId(selectedPackage.serviceAmounts?.[0]),
    );
    const [selectedAmountId, setSelectedAmountId] = useState(
        selectedPackage.serviceAmounts?.[0]?._id || "",
    );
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
    const [completedBooking, setCompletedBooking] = useState(null);

    // Reviews state (live API from reviewUrl.create)
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewsError, setReviewsError] = useState("");
    const [reviewName, setReviewName] = useState(() => user?.name || "");
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState("");
    const [reviewSubmitting, setReviewSubmitting] = useState(false);
    const [reviewFormError, setReviewFormError] = useState("");

    const fetchReviews = useCallback(async () => {
        try {
            const res = await axios.get(reviewUrl.create);
            if (!res.data?.success) throw new Error("Unable to fetch reviews.");
            setReviews(res.data.reviews || []);
            setReviewsError("");
        } catch (err) {
            setReviewsError(err.response?.data?.message || err.message || "Unable to load reviews.");
        } finally {
            setReviewsLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        axios
            .get(reviewUrl.create)
            .then((res) => {
                if (cancelled) return;
                if (!res.data?.success) throw new Error("Unable to fetch reviews.");
                setReviews(res.data.reviews || []);
                setReviewsError("");
            })
            .catch((err) => {
                if (!cancelled) {
                    setReviewsError(err.response?.data?.message || err.message || "Unable to load reviews.");
                }
            })
            .finally(() => {
                if (!cancelled) setReviewsLoading(false);
            });
        return () => { cancelled = true; };
    }, []);

    const reviewStats = useMemo(() => getReviewStats(reviews), [reviews]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!reviewName.trim()) {
            setReviewFormError("Please enter your name.");
            return;
        }
        if (!reviewComment.trim()) {
            setReviewFormError("Please share your experience in the comment box.");
            return;
        }

        setReviewSubmitting(true);
        setReviewFormError("");
        try {
            const res = await axios.post(reviewUrl.create, {
                name: reviewName.trim(),
                comment: reviewComment.trim(),
                rating: Number(reviewRating),
            });
            if (!res.data?.success) throw new Error(res.data?.message || "Could not submit review.");
            toast.success("🙏 Thank you for sharing your review!");
            setReviewComment("");
            setReviewRating(5);
            await fetchReviews();
        } catch (err) {
            setReviewFormError(err.response?.data?.message || err.message || "Unable to submit review.");
        } finally {
            setReviewSubmitting(false);
        }
    };

    const availableSubCategories = useMemo(() => {
        const seen = new Set();
        return (selectedPackage?.serviceAmounts || []).reduce((acc, option) => {
            const sc = option.serviceSubCategory;
            const subId = getSubCategoryId(option);
            if (sc && typeof sc === "object" && subId && !seen.has(subId)) {
                seen.add(subId);
                acc.push(sc);
            }
            return acc;
        }, []);
    }, [selectedPackage]);

    const availableAmounts = useMemo(
        () => (selectedPackage?.serviceAmounts || []).filter((o) => getSubCategoryId(o) === selectedSubCategoryId),
        [selectedPackage, selectedSubCategoryId],
    );
    const selectedAmount =
        availableAmounts.find((o) => o._id === selectedAmountId) ||
        selectedPackage?.serviceAmounts?.find((o) => o._id === selectedAmountId);

    const selectedAmountIndex = useMemo(() => {
        const list = selectedPackage?.serviceAmounts || [];
        const idx = list.findIndex((o) => o._id === selectedAmountId);
        return idx >= 0 ? idx : 0;
    }, [selectedPackage, selectedAmountId]);

    const selectedOptionName =
        selectedAmount?.serviceSubCategory?.name ||
        selectedAmount?.label ||
        selectedPackage?.serviceName ||
        "Seva Offering";
    const selectedOptionImage = getOptionImage({
        option: selectedAmount,
        index: selectedAmountIndex,
        serviceName: selectedPackage?.serviceName,
    });

    const chooseSubCategory = (subId) => {
        setSelectedSubCategoryId(subId);
        const list = selectedPackage?.serviceAmounts || [];
        const firstIdx = list.findIndex((o) => getSubCategoryId(o) === subId);
        const first = firstIdx >= 0 ? list[firstIdx] : null;
        setSelectedAmountId(first?._id || "");
        const matchedTitle = first?.serviceSubCategory?.name || first?.label || "";
        const matchedImg = getOptionImage({
            option: first,
            index: firstIdx >= 0 ? firstIdx : 0,
            serviceName: selectedPackage?.serviceName,
        });
        setSelectedOptionPreview(matchedImg ? { src: matchedImg, label: matchedTitle } : null);
    };

    const selectOptionCard = (option, idx = 0) => {
        const subId = getSubCategoryId(option);
        if (subId) setSelectedSubCategoryId(subId);
        setSelectedAmountId(option._id);
        const matchedTitle = option.serviceSubCategory?.name || option.label || selectedPackage?.serviceName || "";
        const matchedImg = getOptionImage({
            option,
            index: idx,
            serviceName: selectedPackage?.serviceName,
        });
        setSelectedOptionPreview(matchedImg ? { src: matchedImg, label: matchedTitle } : null);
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

    const updatePerson = (setter, people, personId, key, value) =>
        setter(people.map((p) => (p.id === personId ? { ...p, [key]: value } : p)));
    const addPerson = (setter, people) => setter([...people, makePerson()]);
    const removePerson = (setter, people, personId) => setter(people.filter((p) => p.id !== personId));

    const validateForm = () => {
        if (!selectedPackage) return "Choose an available Seva Offering.";
        if (!selectedSubCategoryId) return "Choose a Seva Offering subcategory.";
        if (!selectedAmount) return "Choose a Seva Offering amount.";
        if (!devoteeName.trim()) return devoteeType === "organization" ? "Contact person's name is required." : "Devotee name is required.";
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
            ? employees.map(({ name, gotra: g }) => ({ name: name.trim(), gotra: g.trim() })) : []));
        fd.append("familyMembers", JSON.stringify(devoteeType === "individual"
            ? familyMembers.map(({ name, relation, gotra: g }) => ({ name: name.trim(), relation: relation.trim(), gotra: g.trim() })) : []));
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
        const tid = toast.loading("Preparing your Seva Offering booking...");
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
            toast.success("Seva Offering booking confirmed. 🙏", { id: tid });
            setCompletedBooking(verRes.data.serviceBooking);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
            const msg = err.response?.data?.message || err.message || "Booking could not be completed.";
            if (msg.toLowerCase().includes("dismiss"))
                toast.error("Payment cancelled. Your booking has not been confirmed.", { id: tid });
            else { toast.error(msg, { id: tid }); setFormError(msg); }
        } finally {
            setPaying(false);
        }
    };

    if (completedBooking) {
        return (
            <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
                <section className="rounded-3xl border border-green-200 bg-white p-7 text-center shadow-xl sm:p-10">
                    <CheckCircle2 size={54} className="mx-auto text-green-600" />
                    <h2 className="mt-5 font-serif text-2xl sm:text-3xl font-black text-[#4a0a0d]">
                        Booking Received
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Your payment was verified. The temple team will follow up to confirm the Seva Offering details.
                    </p>
                    <div className="mt-6 rounded-2xl border border-[#e7c66b]/30 bg-[#fcfaf5] p-5 text-left">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Booking number</p>
                        <p className="mt-1 text-lg font-bold text-[#4a0a0d]">{completedBooking.bookingNo}</p>
                        <div className="mt-4 flex justify-between gap-3 text-sm">
                            <span className="font-medium text-gray-700">{completedBooking.serviceNameSnapshot}</span>
                            <strong className="text-[#4a0a0d]">
                                {formatCurrency(completedBooking.amount, completedBooking.currency)}
                            </strong>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                            Payment status:{" "}
                            <span className="font-semibold capitalize text-green-700">{completedBooking.paymentStatus}</span>
                        </p>
                    </div>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => setCompletedBooking(null)}
                            className="rounded-xl bg-[#4a0a0d] px-5 py-3 text-sm font-bold text-[#e7c66b] transition hover:bg-[#6b0d12]"
                        >
                            Book another Seva Offering
                        </button>
                        <Link
                            to="/seva-offering"
                            className="rounded-xl border border-[#e7c66b]/50 bg-white px-5 py-3 text-sm font-bold text-[#4a0a0d] transition hover:bg-[#fcf8f0]"
                        >
                            Browse all Seva Offerings
                        </Link>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <>
            {/* ── HERO HEADER STRIP ───────────────────────────────────────────── */}
            <section className="relative overflow-hidden text-[#9a0000]">
                <div className="pointer-events-none absolute inset-0 flex items-center justify-end pr-10 opacity-[0.04] select-none">
                    <span className="text-[16rem] font-bold text-[#9a0000]">ॐ</span>
                </div>
                <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Link
                            to="/seva-offering"
                            className="inline-flex items-center gap-2 rounded-full border border-[#e7c66b]/35 bg-[#e7c66b]/10 px-4 py-2 text-xs font-bold text-[#9a0000] backdrop-blur-xs transition hover:border-[#e7c66b] hover:bg-[#e7c66b]/20"
                        >
                            <ArrowLeft size={14} /> Back to Seva Offering
                        </Link>

                        {/* <div className="flex flex-wrap items-center gap-2">
                            {categoryLabel && (
                                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${badgeStyle}`}>
                                    {categoryLabel}
                                </span>
                            )}
                            {selectedPackage?.category === "dynamic" && (selectedPackage.startDate || selectedPackage.endDate) && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e7c66b]/35 bg-black/25 px-3 py-1 text-xs font-semibold text-[#9a0000]">
                                    <CalendarDays size={13} />
                                    {formatDate(selectedPackage.startDate)} – {formatDate(selectedPackage.endDate)}
                                </span>
                            )}
                        </div> */}
                    </div>

                    <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="font-serif text-2xl font-black leading-tight text-[#9a0000] sm:text-3xl lg:text-4xl">
                                {selectedPackage?.serviceName}
                            </h1>
                            {/* <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#9a0000]">
                                <a
                                    href="#devotee-reviews"
                                    className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 transition hover:bg-white/15"
                                >
                                    <StarRow rating={Number(reviewStats.averageRating)} size={13} />
                                    <span className="font-bold text-[#9a0000]">{reviewStats.averageRating}</span>
                                    <span className="text-[#9a0000]">({reviewStats.totalReviews} devotee reviews)</span>
                                </a>
                                {Number.isFinite(minPrice) && minPrice > 0 && (
                                    <span className="font-semibold text-[#9a0000]">
                                        Offerings starting from {formatCurrency(minPrice)}
                                    </span>
                                )}
                            </div> */}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── MAIN 2-COLUMN DETAILS & BOOKING ─────────────────────────────── */}
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-2">
                <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1.15fr]">

                    {/* ── LEFT COLUMN: Multi-image Gallery + Description + Benefits ── */}
                    <section className="space-y-6">
                        {/* Auto Image Carousel Gallery */}
                        <div className="space-y-3">
                            <div className="relative overflow-hidden rounded-3xl border border-[#e7c66b]/40 bg-[#f5ede2] shadow-md">
                                <img
                                    src={selectedOptionPreview?.src || images[activeImageIndex] || fallbackImg}
                                    alt={selectedOptionPreview?.label || `${selectedPackage?.serviceName} ${activeImageIndex + 1}`}
                                    onError={(e) => { e.currentTarget.src = fallbackImg; }}
                                    className="h-96 w-full object-cover sm:h-96 lg:h-[620px] transition duration-500"
                                />

                                {selectedOptionPreview && (
                                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                                        <span className="rounded-full bg-[#4a0a0d]/85 px-3 py-1 text-xs font-bold text-[#e7c66b] shadow-sm backdrop-blur-xs">
                                            Selected: {selectedOptionPreview.label}
                                        </span>
                                        {images.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setSelectedOptionPreview(null)}
                                                className="rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-black/80"
                                            >
                                                View gallery
                                            </button>
                                        )}
                                    </div>
                                )}

                                {images.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedOptionPreview(null);
                                                setActiveImageIndex((i) => (i - 1 + images.length) % images.length);
                                            }}
                                            aria-label="Previous image"
                                            className="absolute top-1/2 left-3 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-[#e7c66b] backdrop-blur-xs transition hover:bg-black/75"
                                        >
                                            <ChevronLeft size={20} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedOptionPreview(null);
                                                setActiveImageIndex((i) => (i + 1) % images.length);
                                            }}
                                            aria-label="Next image"
                                            className="absolute top-1/2 right-3 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-[#e7c66b] backdrop-blur-xs transition hover:bg-black/75"
                                        >
                                            <ChevronRight size={20} />
                                        </button>
                                        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-xs">
                                            {images.map((_, dotIdx) => (
                                                <button
                                                    key={dotIdx}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedOptionPreview(null);
                                                        setActiveImageIndex(dotIdx);
                                                    }}
                                                    aria-label={`View slide ${dotIdx + 1}`}
                                                    className={`h-1.5 rounded-full transition-all ${!selectedOptionPreview && activeImageIndex === dotIdx
                                                        ? "w-5 bg-[#e7c66b]"
                                                        : "w-1.5 bg-white/60 hover:bg-white"
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                        {!selectedOptionPreview && (
                                            <span className="absolute right-3 bottom-3 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                                                {activeImageIndex + 1} / {images.length}
                                            </span>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Thumbnails */}
                            {images.length > 1 && (
                                <div className="grid grid-cols-5 gap-2.5">
                                    {images.map((url, idx) => (
                                        <button
                                            key={`${url}-${idx}`}
                                            type="button"
                                            onClick={() => {
                                                setSelectedOptionPreview(null);
                                                setActiveImageIndex(idx);
                                            }}
                                            className={`relative h-16 sm:h-20 overflow-hidden rounded-xl border-2 transition ${!selectedOptionPreview && activeImageIndex === idx
                                                ? "border-[#8B0000] ring-2 ring-[#e7c66b] shadow-sm"
                                                : "border-transparent opacity-70 hover:opacity-100"
                                                }`}
                                        >
                                            <img
                                                src={url}
                                                alt={`${selectedPackage?.serviceName} thumbnail ${idx + 1}`}
                                                onError={(e) => { e.currentTarget.src = fallbackImg; }}
                                                className="h-full w-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Review summary strip directly at bottom of image section */}
                            <a
                                href="#devotee-reviews"
                                className="block rounded-2xl border border-[#e7c66b]/45 bg-white px-4 py-3.5 shadow-xs transition hover:border-[#8B0000]/40 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center -space-x-2.5 overflow-hidden">
                                        {devoteeAvatars.map((av) => (
                                            <span
                                                key={av.initials}
                                                className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full ring-2 ring-white text-[11px] font-bold shadow-xs ${av.bg} ${av.text}`}
                                            >
                                                {av.initials}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-gray-200 bg-[#fcfaf5] px-3 py-1.5 text-sm font-bold text-[#4a0a0d] shadow-2xs">
                                        <span>{reviewStats.averageRating}</span>
                                        <Star size={14} className="fill-[#f59e0b] text-[#f59e0b]" />
                                        <span className="font-normal text-gray-300">|</span>
                                        <span className="text-xs font-semibold text-gray-600">
                                            {reviews.length > 0 ? reviews.length : "1k+"}
                                        </span>
                                    </div>
                                </div>

                                <p className="mt-2.5 text-xs sm:text-sm font-medium text-gray-700">
                                    <span className="font-extrabold text-[#c25e00]">1000+ Devotees</span>{" "}
                                    have offered pujas through{" "}
                                    <span className="font-semibold text-[#4a0a0d]">Gupt Upasana</span>
                                </p>
                            </a>
                        </div>

                        {/* Interactive Seva Offering Option Cards (button-like UI right after review strip) */}
                        {(selectedPackage?.serviceAmounts || []).length > 0 && (
                            <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="font-serif text-lg font-black text-[#4a0a0d]">
                                        Choose Seva Offering
                                    </h2>
                                    <span className="text-xs font-semibold text-[#98701b]">
                                        {selectedPackage.serviceAmounts.length}{" "}
                                        {selectedPackage.serviceAmounts.length === 1 ? "option" : "options"}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    {selectedPackage.serviceAmounts.map((option, idx) => {
                                        const optTitle =
                                            option.serviceSubCategory?.name ||
                                            option.label ||
                                            selectedPackage.serviceName;
                                        const optDesc =
                                            option.label ||
                                            (option.frequency
                                                ? `${frequencyNames[option.frequency] || option.frequency} sacred offering at Gupt Upasana Mandir.`
                                                : `Offer ${optTitle} with sacred sankalp at Gupt Upasana Mandir.`);
                                        const optThumb =
                                            getOptionImage({
                                                option,
                                                index: idx,
                                                serviceName: selectedPackage?.serviceName,
                                            }) ||
                                            images[idx % images.length] ||
                                            fallbackImg;
                                        const isSelected = selectedAmountId === option._id;
                                        const isMostOffered =
                                            idx === 0 || (selectedPackage.serviceAmounts.length > 2 && idx === 1);

                                        return (
                                            <div
                                                key={option._id || `${optTitle}-${idx}`}
                                                role="button"
                                                tabIndex={0}
                                                onClick={() => selectOptionCard(option, idx)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" || e.key === " ") {
                                                        e.preventDefault();
                                                        selectOptionCard(option, idx);
                                                    }
                                                }}
                                                className={`group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 transition-all duration-200 ${isSelected
                                                    ? "border-[#8B0000] bg-[#fffaf2] shadow-md ring-2 ring-[#e7c66b]/70"
                                                    : "border-[#eee3cc] bg-white hover:border-[#e7c66b] hover:shadow-md"
                                                    }`}
                                            >
                                                <div className="min-w-0 flex-1 flex flex-col justify-between">
                                                    <div>
                                                        <h3 className="text-sm font-extrabold leading-snug text-[#2b1414] group-hover:text-[#8B0000]">
                                                            {optTitle}
                                                        </h3>
                                                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500">
                                                            {optDesc}
                                                        </p>
                                                    </div>

                                                    <div className="mt-2.5 space-y-1.5">
                                                        {isMostOffered && (
                                                            <span className="inline-block rounded-md bg-[#f5b73b] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#4a0a0d]">
                                                                MOST OFFERED
                                                            </span>
                                                        )}
                                                        <div className="flex items-baseline gap-1.5">
                                                            <span className="text-sm font-black text-[#1f1d1d]">
                                                                {formatCurrency(option.amount)}/-
                                                            </span>
                                                            {option.frequency && (
                                                                <span className="text-[11px] font-semibold text-[#98701b]">
                                                                    · {frequencyNames[option.frequency] || option.frequency}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="relative flex w-24 shrink-0 flex-col items-center pb-2.5">
                                                    <div className="h-20 w-24 overflow-hidden rounded-xl border border-[#eee3cc] bg-[#f5ede2]">
                                                        <img
                                                            src={optThumb}
                                                            alt={optTitle}
                                                            onError={(e) => { e.currentTarget.src = fallbackImg; }}
                                                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                                        />
                                                    </div>
                                                    <span
                                                        className={`-mt-3.5 relative z-10 inline-flex items-center justify-center rounded-xl px-4 py-1 text-xs font-extrabold shadow-md transition ${isSelected
                                                            ? "bg-[#4a0a0d] text-[#e7c66b] ring-2 ring-[#e7c66b]"
                                                            : "border border-[#e7c66b]/50 bg-white text-[#c25e00] group-hover:bg-[#fcfaf5]"
                                                            }`}
                                                    >
                                                        {isSelected ? "Added ✓" : "Add"}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Rich Description */}
                        <div className="rounded-3xl border border-[#e7c66b]/35 bg-white p-6 shadow-xs">
                            <h2 className="font-serif text-xl font-black text-[#4a0a0d]">
                                About this Seva Offering
                            </h2>
                            {selectedPackage?.serviceDescription && !isEmptyRichHtml(selectedPackage.serviceDescription) ? (
                                <div
                                    className="rich-text-content mt-3 text-sm leading-relaxed text-gray-600"
                                    dangerouslySetInnerHTML={{
                                        __html: normalizeRichHtml(selectedPackage.serviceDescription),
                                    }}
                                />
                            ) : (
                                <p className="mt-3 text-sm leading-relaxed text-gray-600">
                                    A sacred Seva Offering performed with authentic Vedic and Tantric vidhi at Gupt Upasana Mandir.
                                </p>
                            )}
                        </div>

                        {/* Benefits */}
                        {selectedPackage?.serviceBenefits?.length > 0 && (
                            <div className="rounded-3xl border border-[#e7c66b]/35 bg-white p-6 shadow-xs">
                                <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#4a0a0d]">
                                    <Sparkles size={17} className="text-[#98701b]" /> Sacred Benefits
                                </h3>
                                <ul className="mt-3.5 space-y-2.5">
                                    {selectedPackage.serviceBenefits.map((b, i) => (
                                        <li key={`${b}-${i}`} className="flex gap-2.5 text-sm text-gray-600">
                                            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-green-600" />
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Rules */}
                        {selectedPackage?.serviceRules?.length > 0 && (
                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs leading-relaxed text-amber-900">
                                <strong className="text-sm font-bold text-amber-950">Important Guidelines &amp; Rules</strong>
                                <ul className="mt-2.5 list-inside list-disc space-y-1.5">
                                    {selectedPackage.serviceRules.map((r, i) => <li key={`${r}-${i}`}>{r}</li>)}
                                </ul>
                            </div>
                        )}

                        {/* Sibling offerings */}
                        {siblingPackages.length > 0 && (
                            <div className="rounded-3xl border border-[#e7c66b]/30 bg-white p-5">
                                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                                    More in this category
                                </p>
                                <div className="flex flex-wrap gap-2.5">
                                    {siblingPackages.map((pkg) => {
                                        const thumb = getServiceImages(pkg)[0] || fallbackImg;
                                        return (
                                            <Link
                                                key={pkg._id}
                                                to={`/seva-offering/${pkg._id}`}
                                                className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-[#e7c66b]/35 bg-[#fcfaf5] p-2 pr-3 text-left shadow-2xs transition hover:border-[#8B0000] hover:bg-white"
                                            >
                                                <img
                                                    src={thumb}
                                                    alt={pkg.serviceName}
                                                    onError={(e) => { e.currentTarget.src = fallbackImg; }}
                                                    className="h-11 w-11 shrink-0 rounded-lg object-cover"
                                                />
                                                <span className="max-w-[140px] text-xs font-bold leading-tight text-[#4a0a0d]">
                                                    {pkg.serviceName}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </section>

                    {/* ── RIGHT COLUMN: Booking Form (exact BookingPanel functionality) ── */}
                    <form
                        onSubmit={handleBooking}
                        className="space-y-6 rounded-3xl border border-[#e7c66b]/40 bg-white p-5 shadow-xl shadow-[#4a0a0d]/5 sm:p-7 lg:sticky lg:top-24"
                    >
                        <div className="border-b border-[#f3ecdc] pb-4">
                            <h2 className="font-serif text-xl font-black text-[#4a0a0d]">Booking Details</h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Your offering amount is securely confirmed by the server.
                            </p>
                        </div>

                        {availableSubCategories.length > 0 && (
                            <div>
                                <label className={labelClass} htmlFor="service-subcategory">Seva Offering Subcategory *</label>
                                <div className="relative">
                                    <select
                                        id="service-subcategory"
                                        required
                                        value={selectedSubCategoryId}
                                        onChange={(e) => chooseSubCategory(e.target.value)}
                                        className={`${fieldClass} appearance-none pr-10`}
                                    >
                                        <option value="">Select a subcategory</option>
                                        {availableSubCategories.map((sc) => (
                                            <option key={sc._id} value={sc._id}>{sc.name}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8B0000]" />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className={labelClass} htmlFor="service-amount">Offering amount *</label>
                            <div
                                id="service-amount"
                                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#e7c66b]/40 bg-[#fcfaf5] px-4 py-3 text-sm"
                            >
                                {selectedAmount ? (
                                    <>
                                        <div className="flex min-w-0 items-center gap-3">
                                            {selectedOptionImage && (
                                                <img
                                                    src={selectedOptionImage}
                                                    alt={selectedOptionName}
                                                    className="h-10 w-10 shrink-0 rounded-lg border border-[#e7c66b]/50 object-cover"
                                                />
                                            )}
                                            <span className="font-semibold text-[#4a0a0d]">
                                                {selectedAmount.label || selectedPackage?.serviceName}
                                                {selectedAmount.frequency ? ` · ${frequencyNames[selectedAmount.frequency] || selectedAmount.frequency}` : ""}
                                            </span>
                                        </div>
                                        <span className="shrink-0 text-base font-black text-[#4a0a0d]">
                                            {formatCurrency(selectedAmount.amount)}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-gray-400">Select a Seva Offering subcategory to view the amount</span>
                                )}
                            </div>
                        </div>

                        <fieldset>
                            <legend className={`${labelClass} mb-3`}>Booking for</legend>
                            <div className="grid grid-cols-2 gap-3">
                                {[["individual", "Individual / Family"], ["organization", "Organization"]].map(([value, label]) => (
                                    <label
                                        key={value}
                                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${devoteeType === value
                                            ? "border-[#8B0000] bg-[#8B0000]/5 text-[#4a0a0d]"
                                            : "border-gray-200 text-gray-600"
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="devoteeType"
                                            value={value}
                                            checked={devoteeType === value}
                                            onChange={() => { setDevoteeType(value); setFormError(""); }}
                                            className="accent-[#8B0000]"
                                        />
                                        {label}
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className={labelClass} htmlFor="devotee-name">
                                    {devoteeType === "organization" ? "Contact person's name *" : "Devotee name *"}
                                </label>
                                <input
                                    id="devotee-name"
                                    required
                                    value={devoteeName}
                                    onChange={(e) => setDevoteeName(e.target.value)}
                                    className={fieldClass}
                                    placeholder="Full name"
                                />
                            </div>
                            <PhotoInput label="Devotee photo" file={devoteePhoto} onChange={choosePhoto(setDevoteePhoto)} />
                            {devoteeType === "organization" && (
                                <>
                                    <div>
                                        <label className={labelClass} htmlFor="company-name">Organization name *</label>
                                        <input
                                            id="company-name"
                                            required
                                            value={devoteeCompanyName}
                                            onChange={(e) => setDevoteeCompanyName(e.target.value)}
                                            className={fieldClass}
                                            placeholder="Organization"
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass} htmlFor="designation">Designation</label>
                                        <input
                                            id="designation"
                                            value={devoteeDesignation}
                                            onChange={(e) => setDevoteeDesignation(e.target.value)}
                                            className={fieldClass}
                                            placeholder="Role / designation"
                                        />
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
                                    <button
                                        type="button"
                                        disabled={familyMembers.length >= MAX_PEOPLE_PER_BOOKING}
                                        onClick={() => addPerson(setFamilyMembers, familyMembers)}
                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#4a0a0d] shadow-sm disabled:opacity-50"
                                    >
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
                                    <button
                                        type="button"
                                        disabled={employees.length >= MAX_PEOPLE_PER_BOOKING}
                                        onClick={() => addPerson(setEmployees, employees)}
                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#4a0a0d] shadow-sm disabled:opacity-50"
                                    >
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
                            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {formError}
                            </p>
                        )}

                        <div className="rounded-2xl border border-green-100 bg-green-50/70 p-4">
                            <div className="flex items-start gap-3">
                                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-green-700" />
                                <div>
                                    <p className="text-sm font-bold text-green-900">Secure Razorpay payment</p>
                                    <p className="mt-1 text-xs leading-relaxed text-green-800">
                                        The amount is verified against the selected Seva Offering on our server before the booking is confirmed.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={paying}
                            className="relative overflow-hidden flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4a0a0d] via-[#7c1118] to-[#4a0a0d] px-5 py-4 text-sm font-bold text-[#e7c66b] shadow-lg shadow-[#4a0a0d]/25 transition hover:shadow-xl disabled:cursor-not-allowed disabled:bg-gray-200 disabled:from-gray-200 disabled:via-gray-200 disabled:to-gray-200 disabled:text-gray-500"
                        >
                            {!paying && (
                                <span
                                    aria-hidden="true"
                                    className="animate-light-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                                />
                            )}
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                {paying
                                    ? <><RefreshCw size={16} className="animate-spin" />Connecting to secure checkout...</>
                                    : <>Continue to {selectedOptionName}{selectedAmount ? ` - ${formatCurrency(selectedAmount.amount)}` : ""}<ArrowRight size={16} /></>}
                            </span>
                        </button>
                        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-gray-400">
                            <LockKeyhole size={12} />Payment is processed securely by Razorpay.
                        </p>
                    </form>
                </div>

                {/* ── DEVOTEE REVIEWS & EXPERIENCES SECTION ──────────────────────── */}
                <section id="devotee-reviews" className="mt-14 scroll-mt-24">
                    <div className="rounded-3xl border border-[#e7c66b]/40 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-col gap-6 border-b border-[#f3ecdc] pb-7 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full bg-[#fbf2d9] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#98701b]">
                                    <MessageSquareHeart size={14} /> Devotee Experiences
                                </div>
                                <h2 className="mt-2.5 font-serif text-2xl font-black text-[#4a0a0d] sm:text-3xl">
                                    Blessings &amp; Devotee Reviews
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Reflections shared by devotees who offered{" "}
                                    <span className="font-semibold text-[#4a0a0d]">{selectedPackage?.serviceName}</span>.
                                </p>
                            </div>

                            {/* Overall Rating Summary */}
                            <div className="flex flex-col gap-5 rounded-2xl border border-[#e7c66b]/35 bg-[#fcfaf5] p-5 sm:flex-row sm:items-center">
                                <div className="text-center sm:border-r sm:border-[#e7c66b]/30 sm:pr-6">
                                    <p className="font-serif text-4xl font-black text-[#4a0a0d]">{reviewStats.averageRating}</p>
                                    <div className="mt-1 flex justify-center">
                                        <StarRow rating={Number(reviewStats.averageRating)} size={15} />
                                    </div>
                                    <p className="mt-1.5 text-xs font-medium text-gray-500">
                                        Based on {reviewStats.totalReviews} reviews
                                    </p>
                                </div>
                                <div className="space-y-1.5 min-w-[200px]">
                                    {reviewStats.distribution.map((row) => (
                                        <div key={row.stars} className="flex items-center gap-2 text-xs">
                                            <span className="w-7 font-semibold text-gray-600">{row.stars} ★</span>
                                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eee6d5]">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-[#8B0000] to-[#d4a017]"
                                                    style={{ width: `${row.percentage}%` }}
                                                />
                                            </div>
                                            <span className="w-8 text-right text-gray-400">{row.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Write a Review Form */}
                        <form
                            onSubmit={handleReviewSubmit}
                            className="mt-7 rounded-2xl border border-[#e7c66b]/40 bg-[#fcfaf5] p-5 sm:p-6"
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                                <div>
                                    <h3 className="font-serif text-lg font-bold text-[#4a0a0d]">
                                        Share Your Sacred Experience
                                    </h3>
                                    <p className="mt-0.5 text-xs text-gray-500">
                                        Your blessing and feedback inspires fellow devotees.
                                    </p>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <span className="mr-1 text-xs font-semibold text-gray-600">Your Rating:</span>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setReviewRating(star)}
                                            aria-label={`Rate ${star} stars`}
                                            className="rounded-lg p-1 transition hover:bg-white"
                                        >
                                            <Star
                                                size={20}
                                                className={
                                                    star <= reviewRating
                                                        ? "fill-[#d4a017] text-[#d4a017]"
                                                        : "text-gray-300"
                                                }
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-4 space-y-4">
                                <div>
                                    <label className={labelClass} htmlFor="review-name">Your Name *</label>
                                    <input
                                        id="review-name"
                                        required
                                        value={reviewName}
                                        onChange={(e) => setReviewName(e.target.value)}
                                        placeholder="e.g. Rahul Sharma"
                                        className={`${fieldClass} sm:max-w-sm`}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="review-comment">Your Review *</label>
                                    <textarea
                                        id="review-comment"
                                        rows={3}
                                        required
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        placeholder="The temple experience was peaceful and wonderful."
                                        className={`${fieldClass} resize-y`}
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={reviewSubmitting}
                                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4a0a0d] px-6 py-3 text-sm font-bold text-[#e7c66b] transition hover:bg-[#6b0d12] disabled:opacity-60"
                                    >
                                        {reviewSubmitting ? (
                                            <RefreshCw size={15} className="animate-spin" />
                                        ) : (
                                            <Send size={15} />
                                        )}
                                        Post Review
                                    </button>
                                </div>
                            </div>

                            {reviewFormError && (
                                <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                                    {reviewFormError}
                                </p>
                            )}
                        </form>

                        {/* Review Cards Grid */}
                        {reviewsLoading ? (
                            <div className="mt-7 py-10 text-center text-sm text-gray-500">
                                <RefreshCw size={22} className="mx-auto mb-2 animate-spin text-[#98701b]" />
                                Loading devotee reviews...
                            </div>
                        ) : reviewsError ? (
                            <div className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700">
                                {reviewsError}
                            </div>
                        ) : reviews.length === 0 ? (
                            <div className="mt-7 rounded-2xl border border-[#eee3cc] bg-[#fcfaf5] p-8 text-center text-sm text-gray-500">
                                No reviews yet. Be the first devotee to share your experience above.
                            </div>
                        ) : (
                            <div className="mt-7 space-y-4">
                                {reviews.map((rev) => (
                                    <article
                                        key={rev._id}
                                        className="flex flex-col gap-3 rounded-2xl border border-[#f0e8d6] bg-[#fcfaf5] p-5 transition hover:border-[#e7c66b] hover:bg-white hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                                    >
                                        <div className="flex items-start gap-3.5 sm:min-w-[220px]">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4a0a0d] to-[#8B0000] text-xs font-black text-[#e7c66b]">
                                                {getInitials(rev.name)}
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="text-sm font-bold text-[#4a0a0d]">{rev.name}</p>
                                                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                        Devotee
                                                    </span>
                                                </div>
                                                <div className="mt-1 flex items-center gap-2.5">
                                                    <StarRow rating={rev.rating} size={13} />
                                                    {rev.createdAt && (
                                                        <span className="text-[11px] text-gray-400">
                                                            {formatDate(rev.createdAt)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <p className="flex-1 text-sm leading-relaxed text-gray-700 break-words">
                                            “{rev.comment}”
                                        </p>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </>
    );
};

const getSortableOrder = (value) => (
    value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value))
        ? Number(value)
        : Number.MAX_SAFE_INTEGER
);

/* ══════════════════════════════════════════
   Page Shell
══════════════════════════════════════════ */
const ServiceDetailsPage = () => {
    const { id } = useParams();
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [allPackages, setAllPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        window.scrollTo({ top: 0, behavior: "smooth" });

        const loadDetails = async () => {
            try {
                const [detailRes, listRes] = await Promise.all([
                    axios.get(serviceUrl.getById(id)),
                    axios.get(serviceUrl.packages).catch(() => null),
                ]);

                if (!detailRes.data?.success || !detailRes.data?.servicePackage) {
                    throw new Error("This Seva Offering could not be found.");
                }

                if (!cancelled) {
                    setSelectedPackage(detailRes.data.servicePackage);
                    const available = (listRes?.data?.packages || []).filter(
                        (p) => p.active && p.status === "published",
                    );
                    setAllPackages(available);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.response?.data?.message || err.message || "Unable to load Seva Offering details.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        loadDetails();
        return () => { cancelled = true; };
    }, [id]);

    const siblingPackages = useMemo(() => {
        if (!selectedPackage) return [];
        return allPackages
            .filter((p) => p.serviceCategory === selectedPackage.serviceCategory && p._id !== selectedPackage._id)
            .sort((a, b) => getSortableOrder(a.order) - getSortableOrder(b.order));
    }, [allPackages, selectedPackage]);

    return (
        <div className="min-h-screen bg-[#FAF6EE] text-gray-800 pb-14">
            {loading ? (
                <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
                    <div className="rounded-3xl bg-white py-24 text-center text-sm text-gray-500 shadow-sm">
                        <RefreshCw size={26} className="mx-auto mb-3 animate-spin text-[#98701b]" />
                        Loading Seva Offering details...
                    </div>
                </div>
            ) : error || !selectedPackage ? (
                <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
                    <div className="rounded-3xl border border-red-200 bg-white p-10 text-center shadow-sm">
                        <CircleAlert size={36} className="mx-auto text-red-600" />
                        <h1 className="mt-4 font-serif text-2xl font-black text-[#4a0a0d]">
                            Seva Offering Unavailable
                        </h1>
                        <p className="mt-2 text-sm text-gray-600">
                            {error || "The requested Seva Offering was not found or is currently unavailable."}
                        </p>
                        <Link
                            to="/seva-offering"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#4a0a0d] px-5 py-3 text-sm font-bold text-[#e7c66b] transition hover:bg-[#6b0d12]"
                        >
                            <ArrowLeft size={16} /> Back to Seva Offering
                        </Link>
                    </div>
                </div>
            ) : (
                <ServiceDetailsContent
                    key={selectedPackage._id}
                    selectedPackage={selectedPackage}
                    siblingPackages={siblingPackages}
                />
            )}
        </div>
    );
};

export default ServiceDetailsPage;
