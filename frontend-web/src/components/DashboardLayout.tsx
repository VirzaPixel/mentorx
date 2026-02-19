'use client';

import React from 'react';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();

    React.useEffect(() => {
        if (!loading && !user) {
            router.replace('/login');
        }
    }, [user, loading, router]);

    const [isSidebarHovered, setIsSidebarHovered] = React.useState(false);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#071233] flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#071233] text-white flex overflow-hidden relative">
            {/* 1. Refined Quad-Radial Sidebar */}
            <div
                onMouseEnter={() => setIsSidebarHovered(true)}
                onMouseLeave={() => setIsSidebarHovered(false)}
                className={`
                    fixed top-0 left-0 z-[100] 
                    bg-[#0A1029]/95 backdrop-blur-3xl 
                    border-r border-b border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.8)]
                    transition-all duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)]
                    overflow-hidden
                    ${isSidebarHovered
                        ? 'w-[380px] h-[90vh] rounded-br-[12rem]'
                        : 'w-32 h-32 rounded-br-[4rem]'}
                `}
            >
                <div className={`w-full h-full transition-all duration-700 ${isSidebarHovered ? 'scale-100 opacity-100' : 'scale-90 opacity-100'}`}>
                    <Sidebar collapsed={!isSidebarHovered} />
                </div>
            </div>

            {/* 2. Content Matrix */}
            <div className={`
                flex-1 flex flex-col min-w-0 transition-all duration-1000 ease-in-out
                ${isSidebarHovered ? 'blur-sm brightness-50' : 'blur-0 brightness-100'}
                pl-32
            `}>
                <Navbar />
                <main className="flex-1 overflow-y-auto px-12 pb-12 scrollbar-none">
                    <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
