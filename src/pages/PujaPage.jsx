import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

// ── Puja deity images ──────────────────────────────────────────────────────
import imgMahakali      from "../assets/puja/makali.jpeg";
import imgDashamukhi    from "../assets/puja/dashamukhi-makali.jpeg";
import imgMahadev       from "../assets/puja/mahadev.jpeg";
import imgBaglamukhi    from "../assets/puja/maa-baglamukhi.jpeg";
import imgPratyangira   from "../assets/puja/maa pratyagiri.jpeg"; // filename has a space — Vite handles it
import imgChinnamasta   from "../assets/puja/maa chinnamasta.jpg";
import imgTara          from "../assets/puja/maa tara.jpg";
import imgDhumavati     from "../assets/puja/dhumavati devi.jpg";
import imgGunya         from "../assets/puja/maa gunya kali.jpg";
import imgChamunda      from "../assets/puja/chamunda.jpg";
import imgHanuman       from "../assets/puja/hanuman ji.jpg";
import imgGanapati      from "../assets/puja/ucchista ganapati.jpg";
import imgBhairav       from "../assets/puja/ashta bhairavas.jpg";

// ── Puja data ──────────────────────────────────────────────────────────────
const pujas = [
    {
        id: "mahakali",
        name: "Maa Mahakali",
        epithet: "Destroyer of Darkness",
        img: imgMahakali,
        desc: "The supreme mother goddess who annihilates ego, grants fierce protection, and liberates the soul from all fear and bondage.",
        tags: ["Protection", "Liberation", "Shakti"],
        glow: "from-[#3d0000] to-[#1a0000]",
        border: "border-red-900/60",
        badge: "bg-red-950/80 text-red-200",
    },
    {
        id: "dashamukhi",
        name: "Dashamukhi Mahakali",
        epithet: "Ten-Faced Divine Mother",
        img: imgDashamukhi,
        desc: "The ten-faced form of Mahakali who embodies total cosmic power, overseeing all ten directions for complete divine protection.",
        tags: ["Cosmic Power", "Protection", "Tantra"],
        glow: "from-[#2d0a0a] to-[#1a0000]",
        border: "border-red-900/60",
        badge: "bg-red-950/80 text-red-200",
    },
    {
        id: "mahadev",
        name: "Mahakal Bhairav",
        epithet: "Lord of Time & Eternity",
        img: imgMahadev,
        desc: "The fierce Bhairava aspect of Shiva who conquers time, dissolves karma, and bestows fearlessness and spiritual awakening.",
        tags: ["Liberation", "Karma", "Fearlessness"],
        glow: "from-[#0a0a2d] to-[#050514]",
        border: "border-indigo-900/60",
        badge: "bg-indigo-950/80 text-indigo-200",
    },
    {
        id: "baglamukhi",
        name: "Maa Baglamukhi",
        epithet: "Goddess of Paralysing Power",
        img: imgBaglamukhi,
        desc: "The golden goddess who paralyses enemies, removes obstacles, grants victory in legal matters and silences all negativity.",
        tags: ["Victory", "Obstacles", "Legal Success"],
        glow: "from-[#2d2500] to-[#1a1600]",
        border: "border-yellow-900/60",
        badge: "bg-yellow-950/80 text-yellow-200",
    },
    {
        id: "pratyangira",
        name: "Maa Pratyangira",
        epithet: "Fierce Protector Goddess",
        img: imgPratyangira,
        desc: "The lion-faced goddess of immense Tantric power who counteracts black magic, evil energies, and all forms of negative forces.",
        tags: ["Anti-Black Magic", "Protection", "Tantra"],
        glow: "from-[#1a0a00] to-[#0d0500]",
        border: "border-orange-900/60",
        badge: "bg-orange-950/80 text-orange-200",
    },
    {
        id: "chinnamasta",
        name: "Maa Chinnamasta",
        epithet: "Self-Decapitated Goddess",
        img: imgChinnamasta,
        desc: "The self-sacrificing goddess who embodies the paradox of creation through destruction and bestows ultimate spiritual awakening.",
        tags: ["Awakening", "Self-Realization", "Shakti"],
        glow: "from-[#200020] to-[#100010]",
        border: "border-purple-900/60",
        badge: "bg-purple-950/80 text-purple-200",
    },
    {
        id: "tara",
        name: "Maa Tara",
        epithet: "Star Goddess & Liberator",
        img: imgTara,
        desc: "The star goddess who guides souls through darkness, bestows eloquence, wealth, and leads devotees across the ocean of suffering.",
        tags: ["Guidance", "Wealth", "Liberation"],
        glow: "from-[#001a1a] to-[#000d0d]",
        border: "border-teal-900/60",
        badge: "bg-teal-950/80 text-teal-200",
    },
    {
        id: "dhumavati",
        name: "Maa Dhumavati",
        epithet: "The Smoky Widow Goddess",
        img: imgDhumavati,
        desc: "The elder Mahavidya who rules over void, inauspiciousness, and poverty — yet grants liberation from all worldly attachments.",
        tags: ["Liberation", "Mahavidya", "Tantra"],
        glow: "from-[#1a1a0d] to-[#0d0d00]",
        border: "border-stone-700/60",
        badge: "bg-stone-800/80 text-stone-200",
    },
    {
        id: "gunya",
        name: "Maa Gunya Kali",
        epithet: "Fierce Tantric Form",
        img: imgGunya,
        desc: "An intense Tantric manifestation of Kali who removes deep-rooted fears, curses, and ancestral karmas with swift divine grace.",
        tags: ["Karma Removal", "Ancestors", "Tantra"],
        glow: "from-[#200010] to-[#100008]",
        border: "border-rose-900/60",
        badge: "bg-rose-950/80 text-rose-200",
    },
    {
        id: "chamunda",
        name: "Maa Chamunda",
        epithet: "Slayer of Demons",
        img: imgChamunda,
        desc: "The wrathful form of Durga who slew Chanda and Munda, purifying the cosmos and granting devotees victory over inner demons.",
        tags: ["Victory", "Purification", "Durga"],
        glow: "from-[#1a0a00] to-[#0d0500]",
        border: "border-amber-900/60",
        badge: "bg-amber-950/80 text-amber-200",
    },
    {
        id: "hanuman",
        name: "11 Mukhi Hanuman",
        epithet: "Eleven-Faced Divine Protector",
        img: imgHanuman,
        desc: "The eleven-faced form of Hanuman who bestows extraordinary strength, removes all obstacles, and grants total protection.",
        tags: ["Strength", "Protection", "Devotion"],
        glow: "from-[#1a0d00] to-[#0d0600]",
        border: "border-orange-900/60",
        badge: "bg-orange-950/80 text-orange-200",
    },
    {
        id: "ganapati",
        name: "Ucchishta Ganapati",
        epithet: "Lord of Sacred Remnants",
        img: imgGanapati,
        desc: "The Tantric form of Ganesha who removes obstacles through esoteric worship and fulfils all desires with speed and grace.",
        tags: ["Obstacle Removal", "Tantra", "Wishes"],
        glow: "from-[#001a0a] to-[#000d05]",
        border: "border-green-900/60",
        badge: "bg-green-950/80 text-green-200",
    },
    {
        id: "bhairav",
        name: "Ashta Bhairav",
        epithet: "The Eight Fierce Guardians",
        img: imgBhairav,
        desc: "The eight manifestations of Bhairava guarding the eight directions, offering total cosmic protection and spiritual advancement.",
        tags: ["Protection", "Guardians", "Cosmic"],
        glow: "from-[#0a0a1a] to-[#050510]",
        border: "border-blue-900/60",
        badge: "bg-blue-950/80 text-blue-200",
    },
];

// ── Filter categories ──────────────────────────────────────────────────────
const filters = [
    { label: "All", value: "all" },
    { label: "Protection", value: "Protection" },
    { label: "Liberation", value: "Liberation" },
    { label: "Tantra", value: "Tantra" },
    { label: "Victory", value: "Victory" },
    { label: "Obstacle Removal", value: "Obstacle Removal" },
];

// ── Puja Card ──────────────────────────────────────────────────────────────
const PujaCard = ({ puja }) => (
    <div className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#e7c66b]/30 bg-white shadow-sm hover:shadow-xl hover:shadow-[#4a0a0d]/10 transition-all duration-500 hover:-translate-y-2">

        {/* Image area */}
        <div className="relative h-96 sm:h-96 overflow-hidden shrink-0">
            <img
                src={puja.img}
                alt={puja.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            {/* Gradient overlay */}
            <div className={`absolute inset-0 opacity-70`} />
            <div className="absolute inset-0 " />

            {/* Epithet pill */}
            <div className="absolute top-3 left-3">
                {/* <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${puja.badge} backdrop-blur-sm`}>
                    {puja.epithet}
                </span> */}
            </div>

            {/* Deity name on image */}
            <div className="absolute bottom-0 left-0 right-0 px-5 pb-4 pt-10 bg-gradient-to-t from-[#0f0005] to-transparent">
                <h3 className="text-white font-black font-serif text-xl leading-tight drop-shadow-lg">
                    {puja.name}
                </h3>
            </div>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-5">
            <p className="text-gray-600 text-sm leading-7 flex-1 mb-4">
                {puja.desc}
            </p>


            {/* CTA */}
            <Link
                to="/services"
                className="group/btn relative overflow-hidden inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-[#8B0000] via-[#a81016] to-[#8B0000] text-[#FFD700] font-bold text-sm border border-[#e7c652]/20 shadow-md hover:shadow-[0_0_20px_rgba(231,198,82,0.2)] transition-all duration-300"
            >
                <span className="absolute inset-0 bg-white/10 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-500" />
                <span className="relative">Book This Puja</span>
                <ArrowRight size={15} className="relative transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Link>
        </div>
    </div>
);

// ── Page ───────────────────────────────────────────────────────────────────
const PujaPage = () => {
    const [activeFilter, setActiveFilter] = useState("all");

    const filtered = activeFilter === "all"
        ? pujas
        : pujas.filter((p) => p.tags.includes(activeFilter));

    return (
        <div className="bg-[#efe6d2] min-h-screen text-gray-800">

            {/* ── HERO ─────────────────────────────────────────────────── */}
            <section className="relative bg-gradient-to-br from-[#1a0507] via-[#52090e] to-[#240306] overflow-hidden text-white">
                {/* Om watermark */}
                <div className="absolute inset-0 flex items-center justify-end pr-10 opacity-[0.04] pointer-events-none select-none">
                    <span className="text-[18rem] font-bold text-[#FFD700]">ॐ</span>
                </div>
                {/* Glow */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#e7c652]/6 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#e7c652]/6 rounded-full blur-[120px] pointer-events-none" />

                <div className="relative z-10 max-w-5xl mx-auto px-6 pt-14 pb-14 text-center">
                    {/* <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#e7c652]/30 bg-[#e7c652]/10 text-[#e7c652] text-xs font-bold tracking-widest uppercase backdrop-blur-sm mb-5">
                        <Sparkles size={12} /> Ancient Tantric Worship
                    </span> */}

                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#e7c66b] font-serif leading-tight mb-4">
                        Sacred Pujas & Divine Worship
                    </h1>

                    <p className="text-white/75 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                        Each deity at Gupt Upasana embodies a unique cosmic power. Discover the
                        divine presence, seek blessings, and choose the puja that resonates with
                        your soul's journey.
                    </p>
                </div>

            </section>

            {/* ── DEITY GRID ───────────────────────────────────────────── */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">

                {/* Count */}
                {/* <p className="text-[#8B0000]/50 text-xs font-semibold tracking-widest uppercase mb-8">
                    {filtered.length} {filtered.length === 1 ? "Deity" : "Deities"} · Gupt Upasana Mandir
                </p> */}

                <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-3 xl:grid-cols-3 gap-5 sm:gap-6">
                    {filtered.map((puja) => (
                        <PujaCard key={puja.id} puja={puja} />
                    ))}
                </div>

                {/* Empty state */}
                {filtered.length === 0 && (
                    <div className="text-center py-24">
                        <p className="text-[#8B0000]/40 text-5xl mb-4">🪷</p>
                        <p className="text-gray-400 text-sm">No pujas found for this filter.</p>
                    </div>
                )}
            </main>

            {/* ── BOTTOM CTA ───────────────────────────────────────────── */}
            {/* <section className="bg-gradient-to-br from-[#1a0507] via-[#52090e] to-[#240306] border-t border-[#e7c652]/10 py-14 px-4 text-center">
                <h2 className="text-2xl sm:text-3xl font-black font-serif text-[#e7c66b] mb-3">
                    Ready to begin your sacred journey?
                </h2>
                <p className="text-white/65 text-sm max-w-xl mx-auto mb-8 leading-relaxed">
                    Book a service or plan a visit to experience the divine grace of Gupt Upasana Mandir in person.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <Link
                        to="/services"
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#e7c652] via-[#f5de87] to-[#e7c652] text-[#4a0a0d] font-black text-sm shadow-[0_4px_20px_rgba(231,198,82,0.3)] hover:shadow-[0_4px_30px_rgba(231,198,82,0.5)] hover:scale-105 transition-all duration-300"
                    >
                        Book a Puja Service
                        <ArrowRight size={16} />
                    </Link>
                    <Link
                        to="/book-visit"
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-[#e7c652]/40 text-[#e7c652] hover:bg-[#e7c652]/10 font-bold text-sm transition-all duration-300"
                    >
                        Plan a Visit
                        <ArrowRight size={16} />
                    </Link>
                </div>
            </section> */}
        </div>
    );
};

export default PujaPage;
