import templeImg from "../../assets/templephoto.jpeg";

const AboutSection = () => {
    return (
        <section className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto">

            {/* Section Heading */}
            <div className="text-center mb-10 sm:mb-14">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#8B0000] tracking-tight">
                    A Rare Convergence of Divine Powers in One Temple
                </h2>
                <div className="flex items-center justify-center gap-4 mt-3">
                    <div className="h-px w-10 bg-[#8B0000]/30" />
                    <span className="text-[#8B0000] text-2xl">🪷</span>
                    <div className="h-px w-10 bg-[#8B0000]/30" />
                </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12 lg:gap-16">

                {/* Temple Image */}
                <div className="w-full md:w-2/5 shrink-0">
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                        <img
                            src={templeImg}
                            alt="Gupt Upasana Mandir"
                            className="w-full h-[400px] sm:h-[200px] md:h-[500px] lg:h-[580px] object-cover"
                        />
                        {/* Subtle golden border glow */}
                        <div className="absolute inset-0 rounded-2xl ring-1 ring-[#C49A45]/30 pointer-events-none" />
                    </div>
                </div>

                {/* Text Content */}
                <div className="flex-1">

                    <div className="mb-6">
                        <h3 className="text-[#8B0000] font-bold text-xl sm:text-2xl md:text-3xl leading-snug">
                            Gupt Upasana Mandir
                        </h3>
                        <div className="w-48 sm:w-48 h-1 mt-3 rounded-full bg-gradient-to-r from-[#C49A45] via-[#C49A45]/70 to-transparent" />
                    </div>

                    <div className="space-y-5 text-gray-700 text-[15px] leading-8">
                        <p>
                            Located in the heart of Salt Lake, Kolkata,{" "}
                            <strong className="text-[#1f1d1d]">Gupt Upasana Mandir</strong>,
                            popularly known as{" "}
                            <strong className="text-[#1f1d1d]">Salt Lake Boro Maa</strong>,
                            is a sacred spiritual destination with a heritage of approximately
                            40 years. Revered by local residents and visited by devotees seeking
                            the blessings of the Divine Mother, the temple brings together
                            traditional Vedic and Tantric worship, devotion and compassionate service.
                        </p>

                        <p>
                            Unlike seasonal Kali Puja celebrations,{" "}
                            <strong className="text-[#1f1d1d]">Salt Lake Boro Maa resides here throughout the year.</strong>{" "}
                            Devotees come with faith to pray for family welfare, prosperity,
                            courage, peace of mind and the fulfilment of their heartfelt wishes.
                            Discover the divine presence of{" "}
                            <strong className="text-[#1f1d1d]">Mahakal and Mahakali</strong>,
                            and enquire about worship of Maa Baglamukhi, Maa Pratyangira,
                            11 Mukhi Hanuman and Ashta Bhairav.
                        </p>

                        <p>
                            Whether you wish to visit Maa, arrange a personalised havan,
                            offer flowers or bhog, support business-related spiritual rituals,
                            feed people in need or help community dogs, Gupt Upasana welcomes
                            your participation. Every voluntary offering is received with gratitude.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default AboutSection;
