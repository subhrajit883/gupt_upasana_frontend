import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    UserRound,
    CalendarDays,
    Heart,
    LogOut,
    ChevronDown,
    Home,
    Info,
    CalendarCheck,
    Sparkles,
    X,
    Menu,
    HandHeart,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PujaNotificationBell from "./PujaNotificationBell";


const OmSymbol = ({ className = "w-10 h-10", color = "#e7c66b" }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        className={className}
        fill="none"
    >
        <text
            x="50"
            y="76"
            textAnchor="middle"
            fontFamily="Noto Sans Devanagari, serif"
            fontSize="82"
            fontWeight="bold"
            fill={color}
        >
            ॐ
        </text>
    </svg>
);
/* ─── Nav links config ───────────────────────────────────────── */
const navLinks = [
    { label: "Home", path: "/", icon: Home },
    { label: "About", path: "/about", icon: Info },
    { label: "Puja", path: "/puja", icon: OmSymbol },
    { label: "Book a Visit", path: "/book-visit", icon: CalendarCheck },
    { label: "Seva Offering", path: "/seva-offering", icon: OmSymbol },
];

/* ─── Inline keyframe styles injected once ───────────────────── */
const drawerStyles = `
@keyframes slideDown {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: translateY(0);    }
}
@keyframes fadeUp {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: translateY(0);   }
}
.nav-drawer-enter { animation: slideDown 0.28s cubic-bezier(0.4,0,0.2,1) forwards; }
.nav-link-appear  { animation: fadeUp   0.3s  cubic-bezier(0.4,0,0.2,1) forwards;  opacity: 0; }
`;





const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const userRef = useRef(null);

    const [menuOpen, setMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const { isLoggedIn, user, logout } = useAuth();

    /* scroll-glass effect */
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    /* close mobile drawer on route change */
    useEffect(() => { setMenuOpen(false); }, [location.pathname]);

    /* close user dropdown on outside click */
    useEffect(() => {
        const handler = (e) => {
            if (userRef.current && !userRef.current.contains(e.target)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    /* lock body scroll when mobile drawer is open */
    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [menuOpen]);

    const handleLogout = () => {
        setUserMenuOpen(false);
        setMenuOpen(false);
        localStorage.removeItem("gupt upasana");
        logout();
        navigate("/");
    };

    const isActive = (path) =>
        path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

    return (
        <>
            <style>{drawerStyles}</style>

            <nav
                className={`sticky top-0 z-50 transition-all duration-300 ${scrolled
                        ? "bg-[#5a0606]/97 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.5)] border-b border-[#e7c652]/20"
                        : "bg-[#5a0606] border-b border-[#e7c652]/15"
                    }`}
            >
                {/* Top gold accent line */}
                <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#e7c652] to-transparent opacity-70" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 md:h-[72px]">

                        {/* ── Logo ── */}
                        <Link to="/" className="flex items-center gap-3 group shrink-0">
                            <div className="relative w-12 h-12 md:w-12 md:h-12 rounded-full border border-[#e7c652]/60 flex items-center justify-center bg-[#e7c652]/8 group-hover:bg-[#e7c652]/15 group-hover:border-[#e7c652] transition-all duration-300 shadow-[0_0_12px_rgba(231,198,82,0.15)] group-hover:shadow-[0_0_20px_rgba(231,198,82,0.3)]">
                                <img src="/logo.png" alt="Gupt Upasana" className="w-11 h-11 object-contain" />
                            </div>
                            <div className="hidden xs:block">
                                <p className="text-[#e7c652] font-black text-base md:text-[17px] leading-tight tracking-wide font-serif">
                                    Gupt Upasana
                                </p>
                                <p className="text-[#e7c652]/45 text-[10px] tracking-[0.2em] uppercase leading-tight hidden sm:block">
                                    Divine Tantra &amp; Sacred Worship
                                </p>
                            </div>
                        </Link>

                        {/* ── Desktop nav links ── */}
                        <div className="hidden md:flex items-center gap-0.5 lg:gap-1">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.label}
                                    to={link.path}
                                    className={`relative px-3.5 lg:px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 group
                                        ${isActive(link.path)
                                            ? "text-[#e7c652]"
                                            : "text-[#f7f1e3]/65 hover:text-[#e7c652]"
                                        }`}
                                >
                                    {/* hover bg pill */}
                                    <span className={`absolute inset-0 rounded-lg transition-all duration-300 ${isActive(link.path)
                                            ? ""
                                            : "bg-transparent group-hover:bg-[#e7c652]/8"
                                        }`} />
                                    <span className="relative inline-flex items-center gap-2"><link.icon className="w-4 h-4  md:hidden" />{link.label}</span>
                                    {/* active underline */}
                                    {isActive(link.path) && (
                                        <span className="absolute bottom-1 left-3.5 right-3.5 h-[2px] rounded-full bg-[#e7c652]" />
                                    )}
                                </Link>
                            ))}
                        </div>

                        {/* ── Desktop right actions ── */}
                        <div className="hidden md:flex items-center gap-2 lg:gap-3">
                            {/* Notification bell */}
                            <PujaNotificationBell />
                            {/* Donate CTA */}
                            <Link
                                to="/donate"
                                className="relative overflow-hidden inline-flex items-center gap-2 bg-gradient-to-r from-[#e7c652] via-[#f5de87] to-[#e7c652] text-[#4a0a0d] font-black px-5 py-2 rounded-full text-sm shadow-[0_4px_15px_rgba(231,198,82,0.25)] hover:shadow-[0_4px_25px_rgba(231,198,82,0.45)] hover:scale-105 transition-all duration-300 group"
                            >
                                <span className="absolute inset-0 bg-white/25 -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
                                <span className="relative inline-flex items-center gap-2"><HandHeart className="w-4 h-4" />Donate</span>
                            </Link>



                            {/* User section */}
                            {isLoggedIn ? (
                                <div ref={userRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setUserMenuOpen((v) => !v)}
                                        className="flex items-center gap-2 bg-[#e7c652]/10 border border-[#e7c652]/25 rounded-full pl-1.5 pr-3.5 py-1.5 hover:bg-[#e7c652]/18 hover:border-[#e7c652]/50 transition-all duration-300"
                                    >
                                        <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#e7c652] to-[#c49a35] text-[#4a0a0d] flex items-center justify-center shadow-sm">
                                            <UserRound className="w-3.5 h-3.5" />
                                        </span>
                                        <span className="text-[#e7c652] font-semibold text-sm max-w-[110px] truncate">
                                            {user?.name || "User"}
                                        </span>
                                        <ChevronDown className={`w-3 h-3 text-[#e7c652]/60 transition-transform duration-300 ${userMenuOpen ? "rotate-180" : ""}`} />
                                    </button>

                                    {/* User dropdown */}
                                    {userMenuOpen && (
                                        <div className="absolute right-0 top-full mt-2 w-52 z-50 nav-drawer-enter">
                                            <div className="bg-[#0f0005]/95 backdrop-blur-xl border border-[#e7c652]/20 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden">
                                                {/* Profile header */}
                                                <div className="px-4 py-3 border-b border-[#e7c652]/10 bg-[#e7c652]/5">
                                                    <p className="text-[#e7c652] font-bold text-sm truncate">{user?.name || "User"}</p>
                                                    <p className="text-[#f7f1e3]/40 text-xs truncate">{user?.email || ""}</p>
                                                </div>
                                                <div className="py-1">
                                                    {[
                                                        { to: "/my-profile", icon: <UserRound className="w-4 h-4" />, label: "View Profile" },
                                                        { to: "/book-visit", icon: <CalendarDays className="w-4 h-4" />, label: "Book a Visit" },
                                                        { to: "/my-donations", icon: <Heart className="w-4 h-4" />, label: "My Donations" },
                                                    ].map((item) => (
                                                        <Link
                                                            key={item.to}
                                                            to={item.to}
                                                            onClick={() => setUserMenuOpen(false)}
                                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#f7f1e3]/70 hover:text-[#e7c652] hover:bg-[#e7c652]/8 transition-all duration-200"
                                                        >
                                                            <span className="text-[#e7c652]/60">{item.icon}</span>
                                                            {item.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                                <div className="border-t border-[#e7c652]/10">
                                                    <button
                                                        type="button"
                                                        onClick={handleLogout}
                                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200"
                                                    >
                                                        <LogOut className="w-4 h-4" />
                                                        Logout
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Link
                                    to="/auth"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#e7c652]/35 text-[#e7c652] hover:bg-[#e7c652]/10 hover:border-[#e7c652]/65 font-bold text-sm transition-all duration-300"
                                >
                                    <UserRound className="w-3.5 h-3.5" />
                                    Login
                                </Link>
                            )}
                        </div>

                        {/* ── Mobile: Bell + Hamburger ── */}
                        <div className="flex items-center gap-1.5 md:hidden">
                            <PujaNotificationBell />
                            <button
                                type="button"
                                onClick={() => setMenuOpen((v) => !v)}
                                aria-label="Toggle menu"
                                aria-expanded={menuOpen}
                                className="relative w-10 h-10 rounded-xl flex flex-col items-center justify-center gap-[5px] bg-[#e7c652]/8 border border-[#e7c652]/20 hover:bg-[#e7c652]/15 transition-all duration-300 group"
                            >
                                {menuOpen
                                    ? <X className="w-5 h-5 text-[#e7c652]" />
                                    : <Menu className="w-5 h-5 text-[#e7c652]" />
                                }
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden transition-opacity duration-300 ${menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                    }`}
                onClick={() => setMenuOpen(false)}
                aria-hidden="true"
            />

            {/* Drawer panel */}
            <div
                className={`fixed top-0 right-0 bottom-0 z-50 w-[82vw] max-w-sm md:hidden transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${menuOpen ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                <div className="h-full bg-gradient-to-b from-[#100008] via-[#1a0210] to-[#0d0005] border-l border-[#e7c652]/15 shadow-[-20px_0_60px_rgba(0,0,0,0.7)] flex flex-col overflow-y-auto">

                    {/* Drawer header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-[#e7c652]/10">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full border border-[#e7c652]/50 flex items-center justify-center bg-[#e7c652]/8">
                                <img src="/logo.png" alt="Gupt Upasana" className="w-6 h-6 object-contain" />
                            </div>
                            <span className="text-[#e7c652] font-black font-serif text-base">Gupt Upasana</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setMenuOpen(false)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#e7c652]/60 hover:text-[#e7c652] hover:bg-[#e7c652]/10 transition-all"
                            aria-label="Close menu"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Nav links */}
                    <nav className="px-4 pt-5 pb-3 flex-1">
                        <p className="text-[#e7c652]/30 text-[10px] font-bold tracking-[0.25em] uppercase px-2 mb-3">
                            Navigation
                        </p>
                        <ul className="space-y-1">
                            {navLinks.map((link, i) => (
                                <li
                                    key={link.label}
                                    className="nav-link-appear"
                                    style={{ animationDelay: menuOpen ? `${i * 55}ms` : "0ms" }}
                                >
                                    <Link
                                        to={link.path}
                                        onClick={() => setMenuOpen(false)}
                                        className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive(link.path)
                                                ? "bg-[#e7c652]/15 text-[#e7c652] border border-[#e7c652]/25"
                                                : "text-[#f7f1e3]/65 hover:text-[#e7c652] hover:bg-[#e7c652]/8 border border-transparent"
                                            }`}
                                    >
                                        <span className="w-6 flex justify-center"><link.icon className="w-5 h-5" /></span>
                                        <span>{link.label}</span>
                                        {isActive(link.path) && (
                                            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#e7c652]" />
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        {/* Donate CTA */}
                        <div
                            className="mt-5 nav-link-appear"
                            style={{ animationDelay: menuOpen ? `${navLinks.length * 55}ms` : "0ms" }}
                        >
                            <Link
                                to="/donate"
                                onClick={() => setMenuOpen(false)}
                                className="relative overflow-hidden flex items-center justify-center gap-2 w-full bg-gradient-to-r from-[#e7c652] via-[#f5de87] to-[#e7c652] text-[#4a0a0d] font-black px-4 py-3.5 rounded-xl text-sm shadow-[0_4px_20px_rgba(231,198,82,0.25)] hover:shadow-[0_4px_30px_rgba(231,198,82,0.4)] transition-all duration-300 group"
                            >
                                <span className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
                                <span className="relative inline-flex items-center gap-2"><HandHeart className="w-4 h-4" />Offer Your Seva</span>
                            </Link>
                        </div>
                    </nav>

                    {/* User section in drawer */}
                    <div className="px-4 pb-6 pt-3 border-t border-[#e7c652]/10">
                        {isLoggedIn ? (
                            <div className="rounded-2xl bg-[#e7c652]/6 border border-[#e7c652]/15 overflow-hidden">
                                {/* User identity */}
                                <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e7c652]/10">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#e7c652] to-[#c49a35] flex items-center justify-center shadow-sm shrink-0">
                                        <UserRound className="w-4 h-4 text-[#4a0a0d]" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[#e7c652] font-bold text-sm truncate">{user?.name || "User"}</p>
                                        <p className="text-[#f7f1e3]/40 text-xs truncate">{user?.email || ""}</p>
                                    </div>
                                </div>

                                {/* User menu items */}
                                {[
                                    { to: "/my-profile", icon: <UserRound className="w-4 h-4" />, label: "View Profile" },
                                    { to: "/my-donations", icon: <Heart className="w-4 h-4" />, label: "My Donations" },
                                ].map((item) => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3 text-sm text-[#f7f1e3]/65 hover:text-[#e7c652] hover:bg-[#e7c652]/8 transition-all border-b border-[#e7c652]/8 last:border-0"
                                    >
                                        <span className="text-[#e7c652]/50">{item.icon}</span>
                                        {item.label}
                                    </Link>
                                ))}

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/8 transition-all"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/auth"
                                onClick={() => setMenuOpen(false)}
                                className="flex items-center justify-center gap-2 w-full border border-[#e7c652]/35 text-[#e7c652] hover:bg-[#e7c652]/10 hover:border-[#e7c652]/60 font-bold px-4 py-3.5 rounded-xl text-sm transition-all duration-300"
                            >
                                <UserRound className="w-4 h-4" />
                                Login / Sign Up
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
