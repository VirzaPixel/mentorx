'use client';

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Mail, Lock, ArrowRight, Loader2, Eye, EyeOff } from "lucide-react";
import Image from "next/image";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const { login, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            router.replace("/");
        }
    }, [user, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await api.post("/auth/login", {
                email: email,
                password
            });

            // Extract data from response
            const responseData = response.data.data || response.data;
            const token = responseData.token || response.data.token;
            const userData = responseData.user || responseData;

            if (!token) {
                setError('Token tidak ditemukan dalam response');
                setLoading(false);
                return;
            }

            if (userData.role !== 'guru') {
                setError('Hanya akun Guru yang diizinkan untuk masuk.');
                setLoading(false);
                return;
            }

            // Login and redirect
            login(token, userData);

            // Explicit redirect after short delay to ensure state is updated
            setTimeout(() => {
                router.push('/');
            }, 100);

        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error("Login error:", err);
            const msg = err.response?.data?.error || err.response?.data?.detail || "Login gagal. Cek kembali email atau password.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#010413] relative overflow-hidden px-6 font-sans antialiased selection:bg-blue-500/30">

            {/* Ultra-Premium Ambient Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-15%] left-[-10%] w-[700px] h-[700px] bg-blue-600/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-15%] right-[-10%] w-[700px] h-[700px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.1] mix-blend-overlay" />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col lg:flex-row items-center justify-between w-full max-w-7xl relative z-10 gap-16 lg:gap-32"
            >
                {/* Left Section - Branding */}
                <div className="flex-1 text-left space-y-10 max-w-2xl hidden lg:block">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="flex items-center gap-6"
                    >
                        <div className="relative w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-[0_20px_50px_rgba(255,255,255,0.1)] overflow-hidden">
                            <Image
                                src="/logo.png"
                                alt="MentorX Logo"
                                width={96}
                                height={96}
                                priority
                                className="object-contain p-4"
                            />
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-white uppercase italic">
                            Mentor<span className="text-blue-500">X</span>
                        </h1>
                    </motion.div>

                    <div className="space-y-8">
                        <h2 className="text-7xl lg:text-8xl font-black leading-[1] text-white tracking-tighter">
                            Smart <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
                                Management.
                            </span>
                        </h2>
                        <p className="text-slate-400 text-xl lg:text-2xl max-w-lg leading-relaxed font-light">
                            Sistem monitoring PKL yang modern, efisien, dan terintegrasi untuk pendidik.
                        </p>
                    </div>
                </div>

                {/* Right Section - Polished Login Card */}
                <div className="w-full max-w-md">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="relative bg-[#0A1029]/80 backdrop-blur-3xl border border-white/5 p-10 lg:p-12 rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)]"
                    >
                        {/* Mobile Branding */}
                        <div className="lg:hidden flex flex-col items-center gap-6 mb-12">
                            <div className="relative w-20 h-20 bg-white rounded-[1.5rem] overflow-hidden flex items-center justify-center shadow-xl">
                                <Image src="/logo.png" alt="Logo" width={80} height={80} className="object-contain p-4" />
                            </div>
                            <h3 className="text-4xl font-black text-white tracking-tight italic uppercase">Mentor<span className="text-blue-500">X</span></h3>
                        </div>

                        <div className="mb-14 text-center lg:text-left">
                            <span className="text-blue-500 font-bold text-xs uppercase tracking-[0.4em] mb-4 block">Secured Portal</span>
                            <h3 className="text-5xl font-black text-white tracking-tighter leading-[0.9] mb-4">
                                Welcome <br /> Back.
                            </h3>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-12">
                            {/* Gmail Field with Clean Floating Label Transition */}
                            <div className="relative group/input">
                                <input
                                    type="email"
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder=" "
                                    className="peer w-full bg-[#030712]/60 border border-white/10 rounded-2xl py-5 pl-14 pr-4 text-white placeholder-transparent focus:outline-none focus:border-blue-500/50 transition-all duration-350 font-medium"
                                    required
                                    disabled={loading}
                                />
                                <label
                                    htmlFor="email"
                                    className="absolute left-14 top-[1.35rem] text-slate-500 transition-all duration-300 pointer-events-none uppercase tracking-[0.2em] text-sm
                                               peer-placeholder-shown:text-sm peer-placeholder-shown:top-[1.35rem] 
                                               peer-focus:text-[10px] peer-focus:top-[-1.5rem] peer-focus:left-1 peer-focus:text-blue-500 peer-focus:font-bold
                                               peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:top-[-1.5rem] peer-[:not(:placeholder-shown)]:left-1 peer-[:not(:placeholder-shown)]:text-blue-500 peer-[:not(:placeholder-shown)]:font-bold"
                                >
                                    Gmail Address
                                </label>
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6">
                                    <Mail className="w-5 h-5 text-slate-600 group-focus-within/input:text-blue-500 transition-colors" />
                                </div>
                            </div>

                            {/* Password Field with Clean Floating Label Transition */}
                            <div className="relative group/input">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder=" "
                                    className="peer w-full bg-[#030712]/60 border border-white/10 rounded-2xl py-5 pl-14 pr-14 text-white placeholder-transparent focus:outline-none focus:border-blue-500/50 transition-all duration-350 font-medium"
                                    required
                                    disabled={loading}
                                />
                                <label
                                    htmlFor="password"
                                    className="absolute left-14 top-[1.35rem] text-slate-500 transition-all duration-300 pointer-events-none uppercase tracking-[0.2em] text-sm
                                               peer-placeholder-shown:text-sm peer-placeholder-shown:top-[1.35rem] 
                                               peer-focus:text-[10px] peer-focus:top-[-1.5rem] peer-focus:left-1 peer-focus:text-blue-500 peer-focus:font-bold
                                               peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:top-[-1.5rem] peer-[:not(:placeholder-shown)]:left-1 peer-[:not(:placeholder-shown)]:text-blue-500 peer-[:not(:placeholder-shown)]:font-bold"
                                >
                                    Password
                                </label>
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6">
                                    <Lock className="w-5 h-5 text-slate-600 group-focus-within/input:text-blue-500 transition-colors" />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors focus:outline-none"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-red-500/10 border border-red-500/20 text-red-200 px-5 py-4 text-xs font-semibold flex items-center gap-3 rounded-xl shadow-lg"
                                    >
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                                        {error}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <button
                                type="submit"
                                disabled={loading}
                                className="group w-full h-16 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-4 relative overflow-hidden shadow-[0_20px_40px_rgba(37,99,235,0.3)]"
                            >
                                {loading ? (
                                    <Loader2 className="w-7 h-7 animate-spin" />
                                ) : (
                                    <>
                                        <span className="tracking-[0.3em] uppercase text-sm">Masuk Sistem</span>
                                        <ArrowRight className="w-5 h-4 group-hover:translate-x-2 transition-transform duration-300" />
                                    </>
                                )}
                            </button>
                        </form>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
}
