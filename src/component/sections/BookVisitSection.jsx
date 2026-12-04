import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";

const BookVisitSection = () => {
    return (
        <section className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto">

            {/* Heading */}
            <div className="text-center mb-10 sm:mb-12">
                <span className="inline-block text-[#8B0000] text-xs font-bold tracking-[0.25em] uppercase mb-2">
                    Darshan & Puja Enquiries
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#5a0000] font-serif">
                    Book a Sacred Visit to Mandir
                </h2>
                <div className="w-24 h-1 mx-auto mt-4 rounded-full bg-gradient-to-r from-[#C49A45] via-[#8B0000] to-[#C49A45]" />
                <p className="mt-4 max-w-2xl mx-auto text-gray-700 text-sm sm:text-base leading-relaxed">
                    Whether visiting for serene devotional darshan of Salt Lake Boro Maa, conducting sacred personal sankalpa,
                    or scheduling corporate havan offerings — we warmly invite you to plan your visit.
                </p>
            </div>

            {/* CTA Banner */}
            <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#4a0a0d] via-[#650b10] to-[#4a0a0d] p-7 sm:p-10 border border-[#e7c652]/30 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">

                <div className="text-center sm:text-left">
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-[#FFD700] font-serif">
                        Plan Your Sacred Mandir Darshan
                    </h3>
                    <p className="text-white/80 text-sm mt-2 max-w-xl leading-relaxed">
                        Register your appointment in advance to ensure dedicated seva assistance
                        and smooth entry during holy puja hours.
                    </p>
                </div>

                <div className="shrink-0">
                    <Link
                        to="/book-visit"
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#e7c652] to-[#d4af37] text-[#4a0a0d] font-black text-sm tracking-wide shadow-lg hover:brightness-110 transition-all hover:scale-105 whitespace-nowrap"
                    >
                        <Calendar size={16} />
                        Book a Visit Now
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default BookVisitSection;
