/* eslint-disable @next/next/no-img-element */
'use client';

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getImageUrl } from "@/lib/utils";
import { Zap } from "lucide-react";

export default function Navbar() {
    const { user } = useAuth();
    const router = useRouter();

    const fullName = user?.full_name || "Monitoring Team";
    const initial = fullName.charAt(0).toUpperCase();
    const avatarUrl = user?.photo_url ? getImageUrl(user.photo_url) : null;

    return (
        <header className="w-full px-12 py-8 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-700">
            {/* 1. Global Area - Empty as requested */}
            <div className="flex items-center gap-6 group">
                {/* No labels */}
            </div>

            <div className="flex items-center gap-10">
                {/* 2. Utility Actions Hidden */}
                <div className="hidden md:flex items-center gap-4 text-slate-800">
                    <div className="w-px h-6 bg-white/5 mx-2" />
                </div>

                {/* 3. Identity Hub */}
                <div
                    className="flex items-center gap-6 group cursor-pointer"
                    onClick={() => router.push("/profile")}
                >
                    <div className="text-right flex flex-col items-end">
                        <p className="text-[10px] text-slate-700 font-extrabold uppercase tracking-widest leading-none mb-1.5">Authorized User</p>
                        <p className="text-sm text-white font-black tracking-tight group-hover:text-blue-400 transition-colors leading-none">
                            {fullName}
                        </p>
                    </div>

                    <div className="relative">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-800 p-0.5 shadow-2xl transition-all duration-500 group-hover:rotate-6 group-hover:scale-105">
                            <div className="w-full h-full rounded-[1.1rem] bg-[#0A1029] flex items-center justify-center overflow-hidden border border-white/10 shadow-inner">
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt="Profile"
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                    />
                                ) : (
                                    <span className="font-black text-2xl text-white italic">{initial}</span>
                                )}
                            </div>
                        </div>
                        {/* Dynamic Status Icon */}
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#0A1029] rounded-xl flex items-center justify-center border border-white/5 shadow-2xl group-hover:bg-blue-600 group-hover:text-white transition-all transition-colors duration-500">
                            <Zap size={10} className="fill-current" />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
