import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import carousel1 from "../assets/carousel/gupt1.jpg";
import carousel2 from "../assets/carousel/gupt2.jpg";
import carousel3 from "../assets/carousel/gupt3.jpg";

import AboutSection from "../component/sections/AboutSection";
import SponsorsSection from "../component/sections/SponsorsSection";
import SevaSection from "../component/sections/SevaSection";
import BookVisitSection from "../component/sections/BookVisitSection";
import ContactSection from "../component/sections/ContactSection";

const carouselImages = [
    { src: carousel1, alt: "Gupt Upasana Temple Darshan 1" },
    { src: carousel2, alt: "Gupt Upasana Temple Darshan 2" },
    { src: carousel3, alt: "Gupt Upasana Temple Darshan 3" },
];

const HomePage = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + carouselImages.length) % carouselImages.length);
    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % carouselImages.length);

    return (
        <div className="bg-[#efe6d2] pb-10">

            {/* ══════════════════════════════════════════
                HERO — Image carousel (fits below UpdatesHeader + Navbar without cropping full image)
            ══════════════════════════════════════════ */}
            <section className="relative h-[60svh] sm:h-[calc(100svh-112px)] min-h-[420px] max-h-[820px] flex items-center justify-center overflow-hidden bg-[#0f0500]">

                {/* Carousel images: blurred backdrop + uncropped full image */}
                {carouselImages.map((item, index) => (
                    <div
                        key={index}
                        className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${index === currentSlide
                            ? "opacity-100"
                            : "opacity-0 pointer-events-none"
                            }`}
                    >
                        <img
                            src={item.src}
                            alt=""
                            aria-hidden="true"
                            loading={index === 0 ? "eager" : "lazy"}
                            className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-45"
                        />
                        <img
                            src={item.src}
                            alt={item.alt}
                            loading={index === 0 ? "eager" : "lazy"}
                            className="relative z-10 w-full h-full object-cover object-center"
                        />
                    </div>
                ))}

                {/* Layered overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0500] via-[#0f0500]/50 to-[#0f0500]/30 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0f0500]/70 via-transparent to-[#0f0500]/70 pointer-events-none" />

                {/* Golden radial glow */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[700px] sm:h-[700px] bg-[#e7c652]/8 rounded-full blur-3xl pointer-events-none" />

                {/* Foreground content */}
                <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 py-20 flex flex-col items-start justify-center text-left">

                    <h1 className="text-2xl sm:text-2xl md:text-5xl lg:text-6xl font-black text-[#f7f1e3] tracking-wide font-serif leading-[1.15] drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)] max-w-4xl">
                        Gupt Upasana
                        <span className="block text-[#e7c652] mt-1">
                            Salt Lake Boro Maa
                        </span>
                    </h1>

                    <div className="flex flex-wrap items-center gap-4 mt-8 sm:mt-10">
                        <Link
                            to="/book-visit"
                            className="group relative inline-flex items-center justify-center gap-3 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full overflow-hidden border border-[#e7c652]/70 bg-[#4a0a0d]/70 text-[#f7f1e3] font-bold text-sm sm:text-base tracking-wide shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-500 hover:border-[#e7c652] hover:shadow-[0_0_25px_rgba(231,198,82,0.3)] hover:-translate-y-1"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-[#e7c652]/0 via-[#e7c652]/15 to-[#e7c652]/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                            <span className="relative">Plan Your Visit</span>
                            <span className="relative text-[#e7c652] transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </Link>

                        <Link
                            to="/seva-offering"
                            className="group relative inline-flex items-center justify-center gap-3 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full overflow-hidden bg-gradient-to-r from-[#e7c652] via-[#f7e4a0] to-[#e7c652] text-[#4a0a0d] font-black text-sm sm:text-base tracking-wide border border-[#f7e4a0] shadow-[0_8px_30px_rgba(231,198,82,0.25)] transition-all duration-500 hover:shadow-[0_0_35px_rgba(231,198,82,0.5)] hover:-translate-y-1 hover:scale-105"
                        >
                            <span className="absolute inset-0 bg-white/30 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                            <span className="relative">Donate Now</span>
                            <span className="relative transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </Link>
                    </div>
                </div>

                {/* Prev button */}
                <button
                    onClick={prevSlide}
                    aria-label="Previous image"
                    className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 border border-[#e7c652]/50 hover:border-[#e7c652] text-[#e7c652] flex items-center justify-center transition-all duration-200 backdrop-blur-md shadow-lg hover:scale-110 active:scale-95"
                >
                    <ChevronLeft size={22} />
                </button>

                {/* Next button */}
                <button
                    onClick={nextSlide}
                    aria-label="Next image"
                    className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 border border-[#e7c652]/50 hover:border-[#e7c652] text-[#e7c652] flex items-center justify-center transition-all duration-200 backdrop-blur-md shadow-lg hover:scale-110 active:scale-95"
                >
                    <ChevronRight size={22} />
                </button>

                {/* Dot indicators */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
                    {carouselImages.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            aria-label={`Go to slide ${idx + 1}`}
                            className={`transition-all duration-300 rounded-full ${idx === currentSlide
                                ? "w-8 h-2.5 bg-[#e7c652] shadow-md shadow-[#e7c652]/50"
                                : "w-2.5 h-2.5 bg-white/40 hover:bg-white/75"
                                }`}
                        />
                    ))}
                </div>
            </section>

            {/* ══════════════════════════════════════════
                PAGE SECTIONS
            ══════════════════════════════════════════ */}
            <AboutSection />
            <SponsorsSection />
            <SevaSection />
            <BookVisitSection />
            <ContactSection />

        </div>
    );
};

export default HomePage;