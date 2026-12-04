
import { useEffect, useState } from "react";
import axios from "axios";
import { pujaUpdatesUrl } from "../config/config";

const dummyDonations = [
    { name: "Ashis Pramanik", amount: 2501 },
    { name: "Priya Chaturvedi", amount: 1001 },
    { name: "Rahul Gupta", amount: 501 },
    { name: "Deepak Saha", amount: 5001 },
    { name: "Enakshi Bose", amount: 501 },
];

const UpdatesHeader = () => {
    const [updates, setUpdates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUpdates = async () => {
            try {
                const res = await axios.get(pujaUpdatesUrl.get);

                if (res.data?.success) {
                    setUpdates(res.data.updates || []);
                }
            } catch (err) {
                console.error("Failed to fetch puja updates:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchUpdates();
    }, []);

    // Prepare Puja Updates
    const pujaItems = updates.length > 0
        ? updates.map((item) => ({
            type: "puja",
            title: item.title,
        }))
        : [
            {
                type: "puja",
                title: loading
                    ? "Fetching the latest sacred updates..."
                    : "Stay connected for the latest puja updates.",
            },
        ];

    // Prepare Donation Notifications
    const donationItems = dummyDonations.map((item) => ({
        type: "donation",
        name: item.name,
        amount: item.amount,
    }));

    // Alternate Puja Updates and Donations
    const combinedItems = [];
    const maxLength = Math.max(pujaItems.length, donationItems.length);

    for (let i = 0; i < maxLength; i++) {
        if (pujaItems[i]) combinedItems.push(pujaItems[i]);
        if (donationItems[i]) combinedItems.push(donationItems[i]);
    }

    // Duplicate for seamless scrolling
    const displayItems = [
        ...combinedItems,
        ...combinedItems,
        ...combinedItems,
    ];

    return (
        <div className="relative z-30 overflow-hidden bg-[#240205] border-y border-[#e7c66b]/30 shadow-[0_3px_15px_rgba(0,0,0,0.2)]">

            <style>{`
                @keyframes sacred-ticker {
                    0% {
                        transform: translateX(0);
                    }
                    100% {
                        transform: translateX(-33.333%);
                    }
                }

                .sacred-ticker-track {
                    display: inline-flex;
                    width: max-content;
                    animation: sacred-ticker 45s linear infinite;
                    will-change: transform;
                }

                .sacred-ticker-track:hover {
                    animation-play-state: paused;
                }

                @media (max-width: 640px) {
                    .sacred-ticker-track {
                        animation-duration: 35s;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .sacred-ticker-track {
                        animation: none;
                    }
                }
            `}</style>

            {/* Decorative Top Border */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#e7c66b]/70 to-transparent" />

            <div className="flex items-stretch min-h-[48px]">

                {/* Live Updates Label */}
                {/* <div className="relative z-20 shrink-0 flex items-center bg-gradient-to-r from-[#e7c66b] to-[#d4ad4e] px-3 sm:px-5 shadow-[4px_0_15px_rgba(0,0,0,0.25)]">

                    <div className="flex items-center gap-2.5">

                        <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inset-0 rounded-full bg-[#8b0000] animate-ping opacity-50" />
                            <span className="relative h-2.5 w-2.5 rounded-full bg-[#8b0000]" />
                        </span>

                        <div className="leading-tight">
                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.16em] text-[#4a0a0d]">
                                Live
                            </p>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-[#4a0a0d]/75">
                                Updates
                            </p>
                        </div>

                    </div>

                 
                    <div className="absolute right-[-9px] top-0 h-full w-[18px] bg-[#d4ad4e] -skew-x-12" />
                </div> */}

                {/* Scrolling Content */}
                <div className="relative flex-1 min-w-0 overflow-hidden flex items-center">

                    {/* Left Fade */}
                    <div className="absolute left-0 top-0 bottom-0 w-8 z-10 pointer-events-none bg-gradient-to-r from-[#240205] to-transparent" />

                    {/* Right Fade */}
                    <div className="absolute right-0 top-0 bottom-0 w-10 z-10 pointer-events-none bg-gradient-to-l from-[#240205] to-transparent" />

                    <div className="sacred-ticker-track items-center py-3">

                        {displayItems.map((item, idx) => (
                            <div
                                key={idx}
                                className="inline-flex items-center shrink-0 px-5 sm:px-8 gap-3"
                            >

                                {/* Puja Update */}
                                {item.type === "puja" ? (
                                    <>
                                        {/* <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#e7c66b]/10 border border-[#e7c66b]/30 text-[#e7c66b]">
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                className="w-4 h-4"
                                            >
                                                <path d="M12 3v2" />
                                                <path d="M5 10h14" />
                                                <path d="M7 10c0 5 2 8 5 8s5-3 5-8" />
                                                <path d="M4 21h16" />
                                                <path d="M9 18v3M15 18v3" />
                                                <path d="M9 7a3 3 0 0 1 6 0" />
                                            </svg>
                                        </span> */}

                                        <div className="flex items-center gap-2">
                                            {/* <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.13em] text-[#e7c66b]">
                                                Puja Update
                                            </span> */}

                                            {/* <span className="text-[#e7c66b]/40">|</span> */}

                                            <span className="text-xs sm:text-sm font-medium text-[#fff4dc]">
                                                {item.title}
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    /* Donation Update */
                                    <>
                                        {/* <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#e7c66b]/10 border border-[#e7c66b]/30 text-[#e7c66b]">
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                className="w-4 h-4"
                                            >
                                                <path d="M12 3c-3 0-5 2-5 5 0 4 5 9 5 9s5-5 5-9c0-3-2-5-5-5Z" />
                                                <path d="M12 6v5" />
                                                <path d="M10 9h4" />
                                                <path d="M5 19c2-2 4-2 7-2s5 0 7 2" />
                                                <path d="M4 22h16" />
                                            </svg>
                                        </span> */}

                                        <div className="flex items-center gap-2 whitespace-nowrap">
                                            {/* <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.13em] text-[#e7c66b]">
                                                Seva
                                            </span> */}

                                            {/* <span className="text-[#e7c66b]/40">|</span> */}

                                            <span className="text-xs sm:text-sm text-[#fff4dc]">
                                                <span className="font-semibold text-white">
                                                    {item.name}
                                                </span>
                                                <span className="text-[#fff4dc]/70">
                                                    {" "}offered{" "}
                                                </span>
                                                <span className="font-bold text-[#e7c66b]">
                                                    ₹{item.amount.toLocaleString("en-IN")}
                                                </span>
                                            </span>
                                        </div>
                                    </>
                                )}

                                {/* Elegant Separator */}
                                {/* Elegant Separator */}
                                <span className="ml-5 sm:ml-8 text-[#e7c66b]/60 text-base">
                                    ❖
                                </span>

                            </div>
                        ))}

                    </div>
                </div>
            </div>

            {/* Decorative Bottom Border */}
            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#e7c66b]/40 to-transparent" />

        </div>
    );
};

export default UpdatesHeader;
