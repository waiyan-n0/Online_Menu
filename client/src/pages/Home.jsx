import React from 'react';
import { Link } from 'react-router-dom';
import {QrCode, Utensils, ShieldCheck, Store, Eye, Sparkles, ArrowRight, CheckCircle2, Send, MessageCircle, ArrowUpRight, Info, Smartphone, Lock,} from 'lucide-react';

const Home = () => {
    const VIBER_URL = import.meta.env.VITE_ADMIN_VIBER;
    const TELEGRAM_URL = import.meta.env.VITE_ADMIN_TELEGRAM;

    const features = [
        {
            icon: QrCode,
            title: 'Instant QR Code Menu',
            description:
                'Every shop gets a unique link and downloadable QR code so guests can scan and browse at the table.',
        },
        {
            icon: Utensils,
            title: 'Custom Categories & Variants',
            description:
                'Manage main categories, subcategories, dish photos, and portion sizes with clear pricing.',
        },
        {
            icon: Eye,
            title: 'View-Only Showcase',
            description:
                'Fast, distraction-free menu browsing—no cart, checkout, or online ordering clutter.',
        },
        {
            icon: ShieldCheck,
            title: 'Shop Admin Control',
            description:
                'Private admin login for each shop to add, edit, or hide menu items anytime in real time.',
        },
    ];
    const steps = [
        {
            step: '01',
            title: 'Message to Request',
            detail: 'Send your shop name on Viber or Telegram. Admin creates your shop space and login.',
        },
        {
            step: '02',
            title: 'Build Your Menu',
            detail: 'Log in as shop admin to add categories, upload photos, and set item prices.',
        },
        {
            step: '03',
            title: 'Share Table QR',
            detail: 'Download your QR code—customers scan and view your live menu instantly.',
        },
    ];

    return (
        <div className="min-h-screen bg-white text-black flex flex-col">
            {/* Top Navbar */}
            <header className="sticky top-0 z-30 bg-white border-b-2 border-black">
                <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
                    <Link to="/" className="flex items-center gap-2.5 shrink-0">
                        <div className="p-2 rounded-lg bg-blue-600 text-white border border-black">
                            <QrCode className="w-5 h-5"/>
                        </div>
                        <span className="font-bold text-lg tracking-tight text-black">
                Online<span className="text-blue-600">Menu</span>
            </span>
                    </Link>

                    <nav className="flex items-center gap-4 sm:gap-6 text-xs font-bold uppercase tracking-wider ">
                        <a href="#features"
                           className="hidden lg:inline text-black hover:text-blue-600 transition-colors">
                            Features
                        </a>
                        <a href="#how-it-works"
                           className="hidden lg:inline text-black hover:text-blue-600 transition-colors">
                            How It Works
                        </a>
                        <a href="#about" className="text-black hover:text-blue-600 transition-colors whitespace-nowrap">
                            About Us
                        </a>
                        <a href="#contact"
                           className="text-black hover:text-blue-600 transition-colors whitespace-nowrap">
                            Contact
                        </a>
                    </nav>

                    <div className="hidden md:flex items-center gap-2 shrink-0">
                        <Link to="/menu/login"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-black text-black hover:text-white border border-black text-xs font-semibold transition-colors"
                        >
                            <Lock className="w-3.5 h-3.5"/>
                            Shop Login
                        </Link>
                        <a href="#contact"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white border border-black text-xs font-semibold transition-colors"
                        >
                            Request Shop
                        </a>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="border-b-2 border-black bg-white">
                <div className="max-w-6xl mx-auto px-4 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-7 space-y-6">
                        <div
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-black bg-white text-xs font-bold">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600"/>
                            <span>QR Digital Menu</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-black">
                            Your Restaurant Menu,{' '}
                            <span className="text-blue-600">One QR Scan Away.</span>
                        </h1>

                        <p className="text-sm sm:text-base text-black leading-relaxed max-w-2xl">
                            Save paper and wood with a scannable QR menu. Guests scan your QR code to view custom menu, photos, and prices. Show off custom menu items, photos, and prices in a fast, menu you can update anytime via shop admin.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <a
                                href="#contact"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white border-2 border-black text-sm font-bold transition-colors"
                            >
                                Message to Request Shop
                                <ArrowRight className="w-4 h-4"/>
                            </a>

                            <Link
                                to="/menu/login"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-black text-black hover:text-white border-2 border-black text-sm font-bold transition-colors"
                            >
                                Shop Admin Login
                            </Link>
                        </div>

                        <div
                            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-black">
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-blue-600"/>
                                Instant QR Code
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-blue-600"/>
                                View-Only (No Ordering)
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-blue-600"/>
                                Custom Menu Control
                            </span>
                        </div>
                    </div>

                    {/* Visual Preview Card */}
                    <div className="lg:col-span-5">
                        <div className="bg-white border-2 border-black rounded-2xl p-6 space-y-5">
                            <div className="flex items-center justify-between border-b border-black pb-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="p-2 rounded-lg bg-blue-600 text-white">
                                        <Store className="w-5 h-5"/>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-black">Golden Spoon Bistro</p>
                                        <p className="text-xs font-mono text-black">/menu/golden-spoon</p>
                                    </div>
                                </div>
                                <span className="px-2.5 py-1 rounded-md bg-black text-white text-[11px] font-bold">
                                    VIEW ONLY
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div
                                    className="p-3.5 rounded-xl border border-black flex flex-col items-center justify-center text-center space-y-2">
                                    <div className="p-3 rounded-xl bg-white border-2 border-black">
                                        <QrCode className="w-16 h-16 text-black"/>
                                    </div>
                                    <span className="text-xs font-bold text-black">Scan Table QR</span>
                                </div>

                                <div
                                    className="p-3.5 rounded-xl border border-black flex flex-col justify-between space-y-2">
                                    <div className="space-y-1">
                                        <span
                                            className="inline-block px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                                            Main Dishes
                                        </span>
                                        <p className="text-xs font-bold text-black pt-1">Signature Noodle Bowl</p>
                                        <p className="text-[11px] text-black">Regular / Large Options</p>
                                    </div>
                                    <div className="pt-2 border-t border-black flex items-center justify-between">
                                        <span className="text-xs font-extrabold text-blue-600">4,500 MMK</span>
                                        <Smartphone className="w-3.5 h-3.5 text-black"/>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="p-3 rounded-xl border border-black bg-white flex items-start gap-2.5 text-xs">
                                <Info className="w-4 h-4 text-red-600 shrink-0 mt-0.5"/>
                                <p className="text-black">
                                    <span className="font-bold">Request Only:</span> New shops are created by admin
                                    approval. Message directly below to get started.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="border-b-2 border-black bg-white">
                <div className="max-w-6xl mx-auto px-4 py-14 space-y-8">
                    <div className="max-w-2xl space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                            Features
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-black">
                            Simple Digital Menus Without the Bloat
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {features.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="p-5 rounded-xl border-2 border-black bg-white hover:border-blue-600 transition-colors space-y-3"
                                >
                                    <div
                                        className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center border border-black">
                                        <Icon className="w-5 h-5"/>
                                    </div>
                                    <h3 className="font-bold text-base text-black">{item.title}</h3>
                                    <p className="text-xs text-black leading-relaxed">{item.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="border-b-2 border-black bg-white">
                <div className="max-w-6xl mx-auto px-4 py-14 space-y-8">
                    <div className="max-w-2xl space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                            How It Works
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-black">
                            Live in Three Quick Steps
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {steps.map((item) => (
                            <div
                                key={item.step}
                                className="p-6 rounded-xl border-2 border-black bg-white space-y-3"
                            >
                                <span
                                    className="inline-block px-2.5 py-1 rounded-lg bg-black text-white font-mono text-xs font-bold">
                                    STEP {item.step}
                                </span>
                                <h3 className="text-lg font-bold text-black">{item.title}</h3>
                                <p className="text-xs text-black leading-relaxed">{item.detail}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Us Section */}
            <section id="about" className="border-b-2 border-black bg-white">
                <div className="max-w-6xl mx-auto px-4 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-6 space-y-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                            About Us
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-black">
                            Built for Local Restaurants, Cafés & Tea Shops
                        </h2>
                        <p className="text-sm text-black leading-relaxed">
                            OnlineMenu replaces costly paper reprints with a clean, mobile-ready QR menu. Update dishes,
                            photos, and prices anytime from your shop admin dashboard.
                        </p>
                        <p className="text-sm text-black leading-relaxed">
                            Menus are strictly <strong>view-only (non-orderable)</strong>—guests browse effortlessly at
                            their table while your staff handles service as usual.
                        </p>
                    </div>

                    <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-5 rounded-xl border-2 border-black bg-white space-y-2">
                            <h3 className="font-bold text-sm text-black">Why View-Only?</h3>
                            <p className="text-xs text-black leading-relaxed">
                                Zero checkout friction. Customers scan, view prices and variants immediately, and order
                                directly with your staff.
                            </p>
                        </div>

                        <div className="p-5 rounded-xl border-2 border-black bg-white space-y-2">
                            <h3 className="font-bold text-sm text-black">Why Request-Based?</h3>
                            <p className="text-xs text-black leading-relaxed">
                                Every shop is verified and set up by admin so you get a clean custom link, QR code, and
                                private admin credentials.
                            </p>
                        </div>

                        <div
                            className="sm:col-span-2 p-5 rounded-xl border-2 border-black bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <h3 className="font-bold text-sm text-black">Already Have a Shop Account?</h3>
                                <p className="text-xs text-black">
                                    Sign in to manage your categories and menu items.
                                </p>
                            </div>
                            <Link
                                to="/menu/login"
                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 transition-colors"
                            >
                                Go to Shop Login
                                <ArrowRight className="w-3.5 h-3.5"/>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Direct Contact Section (Viber & Telegram Only) */}
            <section id="contact" className="bg-white flex-1">
                <div className="max-w-5xl mx-auto px-4 py-14 space-y-8">
                    <div
                        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black pb-5">
                        <div className="space-y-1.5">
                            <span
                                className="inline-block px-2.5 py-0.5 rounded bg-blue-600 text-white text-[11px] font-bold uppercase tracking-wider">
                                Direct Contact
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black">
                                Want a Shop Menu? Message Directly.
                            </h2>
                        </div>
                        <p className="text-xs sm:text-sm font-medium text-black max-w-sm">
                            No forms to fill out. Chat directly on Viber or Telegram to request your new shop setup.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Viber Card */}
                        <a
                            href={VIBER_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="group p-6 rounded-2xl border-2 border-black bg-white hover:bg-black text-black hover:text-white transition-colors flex flex-col justify-between gap-6"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div
                                        className="w-12 h-12 rounded-xl bg-blue-600 text-white border border-black flex items-center justify-center shrink-0">
                                        <MessageCircle className="w-6 h-6"/>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-extrabold">Viber</h3>
                                        <p className="text-xs opacity-80 group-hover:opacity-90">
                                            Fast direct chat for shop requests
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className="p-2 rounded-lg border border-current group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white transition-colors">
                                    <ArrowUpRight className="w-4 h-4"/>
                                </span>
                            </div>

                            <div
                                className="flex items-center justify-between pt-3 border-t border-current/20 text-xs font-bold">
                                <span>Message on Viber</span>
                                <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white">
                                    Chat Now
                                </span>
                            </div>
                        </a>

                        {/* Telegram Card */}
                        <a
                            href={TELEGRAM_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="group p-6 rounded-2xl border-2 border-black bg-white hover:bg-blue-600 text-black hover:text-white hover:border-blue-600 transition-colors flex flex-col justify-between gap-6"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div
                                        className="w-12 h-12 rounded-xl bg-black text-white group-hover:bg-white group-hover:text-blue-600 border border-black flex items-center justify-center shrink-0 transition-colors">
                                        <Send className="w-5 h-5"/>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-extrabold">Telegram</h3>
                                        <p className="text-xs opacity-80 group-hover:opacity-95">
                                            Instant DM for new shop onboarding
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className="p-2 rounded-lg border border-current group-hover:bg-black group-hover:border-black group-hover:text-white transition-colors">
                                    <ArrowUpRight className="w-4 h-4"/>
                                </span>
                            </div>

                            <div
                                className="flex items-center justify-between pt-3 border-t border-current/20 text-xs font-bold">
                                <span>Message on Telegram</span>
                                <span className="px-2.5 py-1 rounded-md bg-black text-white">
                                    Open DM
                                </span>
                            </div>
                        </a>
                    </div>

                    <div
                        className="px-4 py-3 rounded-xl border border-black bg-white flex items-center gap-2.5 text-xs font-medium text-black">
                        <ShieldCheck className="w-4 h-4 text-red-600 shrink-0"/>
                        <span>
                            Send your <strong className="font-bold">shop name</strong> and <strong
                            className="font-bold">preferred menu link</strong> so your QR menu can be created right away.
                        </span>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t-2 border-black bg-white">
                <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-black">
                    <div className="flex items-center gap-2 font-bold">
                        <QrCode className="w-4 h-4 text-blue-600"/>
                        <span>OnlineMenu — Digital QR Menu</span>
                    </div>
                    <div className="flex items-center gap-2 font-bold" >Powered by WaiYanNaing</div>
                    <div className="flex items-center gap-4 font-semibold">
                        <a href="#about" className="hover:text-blue-600 transition-colors">
                            About Us
                        </a>
                        <a href="#contact" className="hover:text-blue-600 transition-colors">
                            Contact
                        </a>
                        <Link to="/menu/login" className="hover:text-blue-600 transition-colors">
                            Shop Login
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;