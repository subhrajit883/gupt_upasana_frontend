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

const SponsorsSection = () => {
    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-[#160305] via-[#4a0a0d] to-[#1c0406] py-12 sm:py-16">

            {/* Ambient glows */}
            <div className="absolute -top-32 left-1/4 w-96 h-96 bg-[#e7c66b]/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-32 right-1/4 w-96 h-96 bg-[#e7c66b]/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">

                {/* Heading */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl sm:text-3xl md:text-4xl font-black text-[#f7e8bd]">
                        Our Sponsors
                    </h2>
                </div>

                {/* ── Static Sponsors Grid ── */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
                    {sponsors.map((s) => (
                        <SponsorCard key={s.name} sponsor={s} />
                    ))}
                </div>

            </div>
        </section>
    );
};

/* Reusable static card */
const SponsorCard = ({ sponsor }) => (
    <div className="group relative flex flex-col items-center justify-center min-h-[160px] sm:min-h-[180px] rounded-2xl border border-[#c49a45]/40 bg-gradient-to-br from-[#fffaf0] via-[#f7edda] to-[#ead9b7] px-4 py-5 sm:px-6 sm:py-6 shadow-[0_12px_35px_rgba(0,0,0,0.25)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#e7c66b]">
        {/* Corner brackets */}
        <div className="absolute top-2 left-2 w-4 h-4 sm:w-5 sm:h-5 border-t-2 border-l-2 border-[#c49a45]/50 rounded-tl-md" />
        <div className="absolute top-2 right-2 w-4 h-4 sm:w-5 sm:h-5 border-t-2 border-r-2 border-[#c49a45]/50 rounded-tr-md" />
        <div className="absolute bottom-2 left-2 w-4 h-4 sm:w-5 sm:h-5 border-b-2 border-l-2 border-[#c49a45]/50 rounded-bl-md" />
        <div className="absolute bottom-2 right-2 w-4 h-4 sm:w-5 sm:h-5 border-b-2 border-r-2 border-[#c49a45]/50 rounded-br-md" />

        <div className="relative flex items-center justify-center w-full h-16 sm:h-20 mb-2.5 sm:mb-3">
            <img
                src={sponsor.logo}
                alt={sponsor.name}
                loading="lazy"
                className="max-h-14 sm:max-h-16 max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
        </div>
        <p className="text-center text-[11px] sm:text-xs font-bold text-[#4a0a0d] leading-snug">
            {sponsor.name}
        </p>
    </div>
);

export default SponsorsSection;
