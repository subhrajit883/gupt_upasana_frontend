import sponsorAmbrosia from "../../assets/sponsors/Ambrosia.png";
import sponsorBalaram from "../../assets/sponsors/Balaram Mullick & Radharaman Mullick.png";
import sponsorJharna from "../../assets/sponsors/Jharna Ghee.png";
import sponsorMinu from "../../assets/sponsors/Minu Sarees Salwar Suits.png";
import sponsorShreeHari from "../../assets/sponsors/Shree Hari.png";

const sponsors = [
    { name: "Ambrosia", logo: sponsorAmbrosia },
    { name: "Balaram Mullick & Radharaman Mullick", logo: sponsorBalaram },
    { name: "Jharna Ghee", logo: sponsorJharna },
    { name: "Minu Sarees & Salwar Suits", logo: sponsorMinu },
    { name: "Shree Hari", logo: sponsorShreeHari },
];

// Duplicate for seamless infinite marquee
const sponsorTrack = [...sponsors, ...sponsors, ...sponsors];

const SponsorsSection = () => {
    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-[#160305] via-[#4a0a0d] to-[#1c0406] py-12 sm:py-16">

            {/* Ambient glows */}
            <div className="absolute -top-32 left-1/4 w-96 h-96 bg-[#e7c66b]/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-32 right-1/4 w-96 h-96 bg-[#e7c66b]/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 w-full mx-auto">

                {/* Heading */}
                <div className="text-center mb-8 px-4">
                    <h2 className="text-3xl sm:text-3xl md:text-4xl font-semibold font-black text-[#f7e8bd]">
                        Our Sponsors
                    </h2>
        
                </div>

                {/* ── Desktop: Infinite Marquee ── */}
                <div className="hidden sm:block relative">
                    {/* Side fade masks */}
                    <div className="absolute left-0 top-0 bottom-0 z-20 w-24 bg-gradient-to-r from-[#160305] to-transparent pointer-events-none" />
                    <div className="absolute right-0 top-0 bottom-0 z-20 w-24 bg-gradient-to-l from-[#1c0406] to-transparent pointer-events-none" />

                    <div className="overflow-hidden py-4">
                        <style>{`
                            @keyframes marquee-scroll {
                                0%   { transform: translateX(0); }
                                100% { transform: translateX(-33.3333%); }
                            }
                            .sponsor-marquee-track {
                                display: flex;
                                width: max-content;
                                animation: marquee-scroll 28s linear infinite;
                            }
                            .sponsor-marquee-track:hover {
                                animation-play-state: paused;
                            }
                        `}</style>

                        <div className="sponsor-marquee-track gap-6">
                            {sponsorTrack.map((s, i) => (
                                <SponsorCard key={i} sponsor={s} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Mobile: Responsive Grid ── */}
                <div className="sm:hidden px-4">
                    <div className="grid grid-cols-2 gap-4">
                        {sponsors.map((s, i) => (
                            <div
                                key={i}
                                className="relative flex flex-col items-center justify-center rounded-2xl border border-[#c49a45]/40 bg-gradient-to-br from-[#fffaf0] via-[#f7edda] to-[#ead9b7] px-4 py-5 shadow-lg"
                            >
                                {/* Corner brackets */}
                                <div className="absolute top-1.5 left-1.5 w-4 h-4 border-t-2 border-l-2 border-[#c49a45]/50 rounded-tl" />
                                <div className="absolute top-1.5 right-1.5 w-4 h-4 border-t-2 border-r-2 border-[#c49a45]/50 rounded-tr" />
                                <div className="absolute bottom-1.5 left-1.5 w-4 h-4 border-b-2 border-l-2 border-[#c49a45]/50 rounded-bl" />
                                <div className="absolute bottom-1.5 right-1.5 w-4 h-4 border-b-2 border-r-2 border-[#c49a45]/50 rounded-br" />

                                <div className="flex items-center justify-center w-full h-16 mb-2">
                                    <img
                                        src={s.logo}
                                        alt={s.name}
                                        loading="lazy"
                                        className="max-h-14 max-w-full object-contain"
                                    />
                                </div>
                                <p className="text-center text-[11px] font-bold text-[#4a0a0d] leading-snug">
                                    {s.name}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
};

/* Reusable card for the marquee */
const SponsorCard = ({ sponsor }) => (
    <div className="group relative flex flex-col items-center justify-center shrink-0 w-[200px] lg:w-[220px] min-h-[180px] rounded-2xl border border-[#c49a45]/40 bg-gradient-to-br from-[#fffaf0] via-[#f7edda] to-[#ead9b7] px-6 py-6 shadow-[0_12px_35px_rgba(0,0,0,0.25)] transition-all duration-500 hover:-translate-y-2 hover:border-[#e7c66b]">
        {/* Corner brackets */}
        <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-[#c49a45]/50 rounded-tl-md" />
        <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-[#c49a45]/50 rounded-tr-md" />
        <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-[#c49a45]/50 rounded-bl-md" />
        <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-[#c49a45]/50 rounded-br-md" />

        <div className="relative flex items-center justify-center w-full h-20 mb-3">
            <img
                src={sponsor.logo}
                alt={sponsor.name}
                loading="lazy"
                className="max-h-16 max-w-full object-contain transition-transform duration-500 group-hover:scale-110"
            />
        </div>
        <p className="text-center text-xs font-bold text-[#4a0a0d] leading-snug">
            {sponsor.name}
        </p>
    </div>
);

export default SponsorsSection;
