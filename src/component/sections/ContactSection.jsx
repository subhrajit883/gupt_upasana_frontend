import { MapPin, Mail, Phone, ArrowRight } from "lucide-react";

const reasons = [
    { icon: "🌿", text: "Spiritual Remedies for Life's Challenges" },
    { icon: "🔱", text: "Powerful Pujas & Sadhna" },
    { icon: "🧘", text: "Guidance from Experienced Sadhaks" },
];

const ContactSection = () => {
    return (
        <section className="py-6 pb-16 sm:pb-20 px-4 sm:px-6 max-w-7xl mx-auto">

            {/* Three-column info cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-16 sm:mb-20">

                {/* Visitors Guideline */}
                <div className="bg-white border border-[#8B0000]/10 rounded-2xl p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="font-bold text-[#8B0000] text-lg mb-4">Visitors Guideline</h3>
                    <div className="space-y-3">
                        {[
                            "Public Boro Maa darshan is open to devotees according to temple timings.",
                            "Access to the Gupt Mandir and restricted deities or specialised rituals remains subject to temple protocols. No mandatory donation is required for public darshan.",
                            "For information concerning puja, sankalpa, and devotional offerings, please contact Gupt Upasana through email.",
                        ].map((text, i) => (
                            <div key={i} className="flex gap-3 items-start">
                                <span className="text-[#8B0000] mt-1 shrink-0">•</span>
                                <p className="text-gray-600 text-sm leading-relaxed">{text}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Why Gupt Upasana */}
                <div className="bg-gradient-to-br from-[#8B0000] to-[#5a0000] rounded-2xl p-6 sm:p-7 text-white shadow-lg">
                    <h3 className="font-bold text-[#e7c652] text-lg mb-5">Why Gupt Upasana?</h3>
                    <ul className="space-y-3.5">
                        {reasons.map((r) => (
                            <li key={r.text} className="flex items-center gap-3 text-sm text-white/90">
                                <span className="w-7 h-7 rounded-full bg-[#e7c652]/10 flex items-center justify-center text-base shrink-0">
                                    {r.icon}
                                </span>
                                <span>{r.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Contact Us */}
                <div className="bg-white border border-[#8B0000]/10 rounded-2xl p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="font-bold text-[#8B0000] text-lg mb-4">Contact Us</h3>
                    <div className="space-y-4 text-sm text-gray-600">

                        <div className="flex items-start gap-3">
                            <MapPin size={18} className="text-[#8B0000] mt-0.5 shrink-0" />
                            <span className="leading-relaxed">
                                BC 160, Sector 1, Salt Lake, Kolkata – 700064, West Bengal, India.
                            </span>
                        </div>

                        <div className="flex items-start gap-3">
                            <Mail size={18} className="text-[#8B0000] shrink-0 mt-0.5" />
                            <div>
                                <p className="font-semibold text-gray-800 mb-0.5">Email Us</p>
                                <a href="mailto:guptupasana@gmail.com" className="text-[#8B0000] hover:underline break-all">
                                    guptupasana@gmail.com
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Phone size={18} className="text-[#8B0000] shrink-0 mt-0.5" />
                            <div>
                                <p className="font-semibold text-gray-800 mb-0.5">Phone</p>
                                <a href="tel:+919674933763" className="text-[#8B0000] hover:underline">
                                    +91 9674933763
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Map Section */}
            <div className="text-center mb-8">
                <h2 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif font-black text-[#a0101b]">
                    Find Us at Gupt Upasana Mandir
                </h2>
                <div className="mt-4 mb-4 w-20 h-[2px] mx-auto bg-[#a0101b] rounded-full" />
                <p className="text-sm sm:text-[15px] text-gray-600 max-w-2xl mx-auto leading-7">
                    Visit Gupt Upasana Mandir and experience a sacred space of devotion, faith and divine blessings.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-7">

                {/* Google Map */}
                <div className="lg:col-span-2 relative rounded-2xl overflow-hidden border border-[#a0101b]/20 shadow-lg h-[280px] sm:h-[380px] lg:h-[440px] bg-[#f5ede2]">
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

                {/* Location Info Card */}
                <div className="rounded-2xl bg-[#4a0a0d] text-white p-6 sm:p-8 flex flex-col justify-center shadow-lg relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="text-xl sm:text-2xl font-serif leading-9 tracking-wide text-[#e7c66b] mt-3 mb-5">
                            Gupt Upasana
                            <br />
                            Mahakal-Mahakali Mandir
                        </h3>
                        <div className="h-px bg-[#e7c66b]/30 mb-5" />
                        <div className="flex items-start gap-3 mb-6">
                            <MapPin size={19} className="text-[#e7c66b] shrink-0 mt-1" />
                            <p className="text-sm leading-7 text-white/85">
                                BC 160, Sector 1,<br />
                                Salt Lake, Kolkata – 700064,<br />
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
    );
};

export default ContactSection;
