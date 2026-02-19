/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getImageUrl } from '@/lib/utils';
import {
    LayoutDashboard,
    Users,
    PenTool,
    CheckSquare,
    FileText,
    UserCircle,
    LogOut,
    GraduationCap,
    CalendarDays
} from 'lucide-react';

const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/majors', label: 'Halaman Jurusan', icon: GraduationCap },
    { href: '/students', label: 'Halaman Siswa', icon: Users },
    { href: '/schedules', label: 'Manajemen Jadwal', icon: CalendarDays },
    { href: '/attendance', label: 'Monitoring Absensi', icon: CheckSquare },
    { href: '/reports', label: 'Laporan Harian', icon: FileText },
    { href: '/signature', label: 'Tanda Tangan', icon: PenTool },
    { href: '/profile', label: 'Profile Akun', icon: UserCircle },
];

interface SidebarProps {
    collapsed: boolean;
}

const NavItem = ({ href, icon: Icon, label, collapsed }: { href: string, icon: React.ElementType, label: string, collapsed: boolean }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Link
            href={href}
            className={`
                relative flex items-center h-12 mb-2 mx-3 rounded-2xl transition-all duration-300 group
                ${isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'}
            `}
        >
            <div className="min-w-[56px] h-12 flex items-center justify-center flex-shrink-0">
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            </div>

            <div className={`
                flex-1 overflow-hidden transition-all duration-500 ease-in-out
                ${collapsed ? 'max-w-0 opacity-0 invisible' : 'max-w-[200px] opacity-100 visible'}
            `}>
                <span className="whitespace-nowrap font-semibold text-sm">
                    {label}
                </span>
            </div>

            {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-white rounded-r-full" />
            )}
        </Link>
    );
};

export default function Sidebar({ collapsed }: SidebarProps) {
    const { logout, user } = useAuth();

    return (
        <aside className="h-full w-full flex flex-col relative z-50 overflow-hidden bg-[#0A1029]/95 backdrop-blur-3xl border-r border-white/5">
            {/* 1. Logo Area */}
            <div className={`h-24 flex items-center px-8 shrink-0 transition-all duration-500`}>
                <div className="relative w-12 h-12 flex-shrink-0 bg-white rounded-2xl flex items-center justify-center shadow-2xl p-2">
                    <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
                </div>
                {!collapsed && (
                    <div className="ml-5 animate-in fade-in slide-in-from-left-4 duration-700">
                        <h2 className="text-white font-black text-2xl tracking-tighter leading-none">Mentor<span className="text-blue-500 italic">X</span></h2>
                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.4em] mt-1.5 leading-none">System Panel</p>
                    </div>
                )}
            </div>

            {/* 2. User Card */}
            <div className={`px-6 py-6 transition-all duration-700 ${collapsed ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                <div className="flex items-center p-4 rounded-[2rem] bg-white/[0.03] border border-white/5 shadow-inner backdrop-blur-md">
                    <div className="relative shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center text-white font-black shadow-2xl overflow-hidden">
                            {user?.photo_url ? (
                                <img src={getImageUrl(user.photo_url)} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                user?.full_name?.charAt(0) || 'U'
                            )}
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-4 border-[#0A1029] rounded-full" />
                    </div>
                    <div className="ml-4 min-w-0">
                        <p className="text-white font-black text-xs uppercase tracking-tight truncate leading-none mb-1.5">
                            {user?.full_name || 'Operator'}
                        </p>
                        <p className="text-[8px] text-blue-400 font-bold uppercase tracking-widest truncate opacity-50 leading-none">
                            Online
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Navigation */}
            <nav className={`flex-1 overflow-y-auto scrollbar-none py-4 transition-all duration-700 ${collapsed ? 'px-0' : 'px-4'}`}>
                {navItems.map((item) => (
                    <NavItem
                        key={item.href}
                        {...item}
                        collapsed={collapsed}
                    />
                ))}
            </nav>

            {/* 4. Logout - Normal Item Aligned with others */}
            <div className={`mt-auto p-4 border-t border-white/5 transition-all duration-700 ${collapsed ? 'opacity-0' : 'opacity-100'}`}>
                <button
                    onClick={logout}
                    className="relative w-full flex items-center h-12 rounded-2xl transition-all duration-500 group text-slate-400 hover:bg-red-600 hover:text-white hover:shadow-2xl hover:shadow-red-600/40 hover:border hover:border-red-500/50"
                >
                    <div className="min-w-[56px] h-12 flex items-center justify-center flex-shrink-0">
                        <LogOut size={20} className="group-hover:rotate-[360deg] transition-transform duration-700 ease-in-out" />
                    </div>

                    <div className={`
                        flex-1 overflow-hidden transition-all duration-500 ease-in-out
                        ${collapsed ? 'max-w-0 opacity-0 invisible' : 'max-w-[200px] opacity-100 visible'}
                    `}>
                        <span className="whitespace-nowrap font-black text-sm tracking-wide uppercase">
                            Keluar Aplikasi
                        </span>
                    </div>

                    {/* Animated Glow Effect */}
                    <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-2 group-hover:translate-x-0">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
                    </div>
                </button>
            </div>
        </aside>
    );
}
