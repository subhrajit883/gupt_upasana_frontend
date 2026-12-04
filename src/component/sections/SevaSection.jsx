import { Link } from "react-router-dom";
import templeImg from "../../assets/templephoto.jpeg";

const SevaSection = () => {
    return (
        <section className="px-4 sm:px-6 py-14 sm:py-20 bg-[#f7f1e3]">
            <div className="max-w-7xl mx-auto">

                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#4a0a0d] via-[#650b10] to-[#8B0000] shadow-2xl">

                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 items-center gap-8 p-6 sm:p-10 lg:p-14">

                        {/* Temple Image */}
                        <div className="relative group order-2 md:order-1">
                            <div className="absolute -inset-2 border border-[#e7c652]/40 rounded-2xl transition-transform duration-500 group-hover:rotate-1 pointer-events-none" />
                            <img
                                src={templeImg}
                                alt="Gupt Upasana Temple"
                                className="relative w-full h-60 sm:h-80 md:h-96 object-cover object-top rounded-xl shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
                            />
                        </div>

                        {/* Content */}
                        <div className="text-center md:text-left order-1 md:order-2">
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black font-serif text-[#f7f1e3] leading-tight mb-5">
                                Your Seva,{" "}
                                <br />
                                <span className="text-[#e7c652]">A Sacred Contribution</span>
                            </h2>

                            <p className="text-[#f7f1e3]/80 text-sm sm:text-base leading-7 sm:leading-8 mb-4">
                                Every offering is an expression of faith and devotion.
                                Your contribution helps support the daily activities,
                                spiritual practices and maintenance of Gupt Upasana Temple.
                            </p>

                            <p className="text-[#f7f1e3]/65 text-sm leading-7 mb-8">
                                Come forward and be a part of our spiritual journey.
                                Offer your seva with श्रद्धा and devotion.
                            </p>

                            <Link
                                to="/donate"
                                className="group relative inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 rounded-full overflow-hidden bg-gradient-to-r from-[#e7c652] via-[#f7e4a0] to-[#e7c652] text-[#4a0a0d] font-black text-sm sm:text-base tracking-wide border border-[#f7e4a0] shadow-[0_8px_30px_rgba(231,198,82,0.25)] transition-all duration-500 hover:shadow-[0_0_35px_rgba(231,198,82,0.45)] hover:-translate-y-1 hover:scale-105"
                            >
                                <span className="absolute inset-0 bg-white/30 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                <span className="relative">Offer Your Seva</span>
                                <span className="relative transition-transform duration-300 group-hover:translate-x-1">→</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SevaSection;
