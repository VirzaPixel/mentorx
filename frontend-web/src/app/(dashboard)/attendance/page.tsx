/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
    CheckSquare,
    Search,
    Calendar,
    Image as ImageIcon,
    X,
    LayoutGrid,
    Users,
    ChevronDown,
    Zap,
    ArrowRight,
    CheckCircle2,
    Activity,
    Clock,
    MapPin,
} from 'lucide-react';
import { cn, getImageUrl } from '@/lib/utils';

interface Major {
    id: number;
    name: string;
}

interface Student {
    id: number;
    full_name: string;
}

interface Attendance {
    id: number;
    full_name: string;
    major_name: string;
    morning_check_in?: string;
    morning_status?: string;
    morning_photo_url?: string;
    afternoon_check_in?: string;
    afternoon_status?: string;
    afternoon_photo_url?: string;
    notes?: string;
}

export default function AttendancePage() {
    const [majors, setMajors] = useState<Major[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [attendances, setAttendances] = useState<Attendance[]>([]);
    const [selectedMajor, setSelectedMajor] = useState<string>('');
    const [selectedStudent, setSelectedStudent] = useState<string>('');
    const [date, setDate] = useState<string>(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [loading, setLoading] = useState(false);
    const [showPhotoModal, setShowPhotoModal] = useState<{ url: string, type: string, name: string } | null>(null);

    // Filter search for client-side refining if needed
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchMajors = async () => {
            try {
                const res = await api.get('/guru/majors');
                setMajors(res.data.data || []);
            } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
                console.error('Failed to fetch majors', err);
                toast.error('Gagal sinkronisasi data cluster');
            }
        };
        fetchMajors();
    }, []);

    useEffect(() => {
        const fetchStudents = async () => {
            if (!selectedMajor) {
                setStudents([]);
                return;
            }
            try {
                const res = await api.get(`/guru/students?major_id=${selectedMajor}`);
                setStudents(res.data.data || []);
            } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
                console.error('Failed to fetch students', err);
                toast.error('Gagal mengakses paket identitas subjek');
            }
        };
        fetchStudents();
    }, [selectedMajor]);

    const fetchAttendances = async () => {
        setLoading(true);
        try {
            const url = `/guru/attendances?date=${date}${selectedMajor ? `&major_id=${selectedMajor}` : ''}${selectedStudent ? `&user_id=${selectedStudent}` : ''}`;
            console.log('🔍 [ATTENDANCE] Fetching from URL:', url);
            console.log('🔍 [ATTENDANCE] Filters:', { date, selectedMajor, selectedStudent });

            const res = await api.get(url);
            console.log('✅ [ATTENDANCE] Response received:', res);
            console.log('✅ [ATTENDANCE] Response data:', res.data);
            console.log('✅ [ATTENDANCE] Attendances array:', res.data.data);
            console.log('✅ [ATTENDANCE] Total records:', res.data.data?.length || 0);

            setAttendances(res.data.data || []);
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error('❌ [ATTENDANCE] Failed to fetch attendances:', err);
            console.error('❌ [ATTENDANCE] Error response:', err.response);
            console.error('❌ [ATTENDANCE] Error message:', err.message);
            toast.error('Gagal mengambil transmisi logistik absensi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendances();
    }, [date, selectedMajor, selectedStudent]); // eslint-disable-line react-hooks/exhaustive-deps

    // Filter attendances by name
    const filteredAttendances = attendances.filter(a => {
        const name = a.full_name || '';
        return name.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const stats = {
        total: attendances.length,
        present: attendances.filter(a => a.morning_status === 'Hadir' || a.afternoon_status === 'Hadir').length,
        late: attendances.filter(a => a.morning_status === 'Telat' || a.afternoon_status === 'Telat').length,
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">

            {/* Header Section */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
                <div className="space-y-4 animate-in slide-in-from-left-8 duration-700">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="px-4 py-1.5 rounded-full bg-blue-600 text-[10px] font-black uppercase tracking-[0.3em] text-white">
                            Teacher
                        </div>
                        <div className="h-0.5 w-12 bg-white/10" />
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tight leading-tight">Pengelolaan Data<br /><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic px-2 -ml-2">Absensi</span></h1>
                    <p className="text-slate-400 mt-4 text-lg font-medium max-w-xl">
                        Monitor presensi real-time, verifikasi logistik foto, dan rekapitulasi kedisplinan harian siswa.
                    </p>
                </div>

                {/* Stats Summary Panel */}
                <div className="flex items-center gap-10 bg-[#0A1029]/60 border border-white/5 px-12 py-7 rounded-[3rem] backdrop-blur-2xl shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-[50px] rounded-full" />
                    <div className="text-center relative">
                        <p className="text-[10px] font-black text-emerald-800 uppercase tracking-[0.2em] mb-2.5">Absensi Hadir</p>
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <p className="text-4xl font-black text-emerald-500 tracking-tighter">{stats.present}</p>
                        </div>
                    </div>
                    <div className="w-px h-12 bg-white/5" />
                    <div className="text-center relative">
                        <p className="text-[10px] font-black text-amber-800 uppercase tracking-[0.2em] mb-2.5">Absensi Telat</p>
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            <p className="text-4xl font-black text-amber-500 tracking-tighter">{stats.late}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters Hub */}
            <div className="bg-[#0A1029]/40 backdrop-blur-3xl border border-white/10 p-4 rounded-[3rem] shadow-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-[#050C2E] rounded-[2rem] p-3 border border-white/5 group focus-within:ring-4 focus-within:ring-blue-600/10 transition-all">
                        <label className="text-[9px] font-black text-slate-800 uppercase tracking-[0.2em] ml-4 mb-2 flex items-center gap-2">
                            <Calendar className="w-3 h-3" /> Timeline Node
                        </label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full bg-transparent border-none text-white text-sm font-black focus:ring-0 outline-none px-4 pb-2 cursor-pointer"
                        />
                    </div>

                    <div className="bg-[#050C2E] rounded-[2rem] p-3 border border-white/5 group focus-within:ring-4 focus-within:ring-blue-600/10 transition-all">
                        <label className="text-[9px] font-black text-slate-800 uppercase tracking-[0.2em] ml-4 mb-2 flex items-center gap-2">
                            <LayoutGrid className="w-3 h-3" /> Area Cluster
                        </label>
                        <div className="relative">
                            <select
                                value={selectedMajor}
                                onChange={(e) => { setSelectedMajor(e.target.value); setSelectedStudent(''); }}
                                className="w-full bg-transparent border-none text-white text-xs font-black uppercase tracking-widest focus:ring-0 outline-none px-4 pb-2 appearance-none cursor-pointer"
                            >
                                <option value="" className="bg-[#0A1029]">All Clusters</option>
                                {majors.map(m => (
                                    <option key={m.id} value={m.id} className="bg-[#0A1029]">{m.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-0 text-slate-700 w-4 h-4 pointer-events-none" />
                        </div>
                    </div>

                    <div className="bg-[#050C2E] rounded-[2rem] p-3 border border-white/5 group focus-within:ring-4 focus-within:ring-blue-600/10 transition-all">
                        <label className="text-[9px] font-black text-slate-800 uppercase tracking-[0.2em] ml-4 mb-2 flex items-center gap-2">
                            <Users className="w-3 h-3" /> Subject Identity
                        </label>
                        <div className="relative">
                            <select
                                value={selectedStudent}
                                onChange={(e) => setSelectedStudent(e.target.value)}
                                disabled={!selectedMajor}
                                className="w-full bg-transparent border-none text-white text-xs font-black uppercase tracking-widest focus:ring-0 outline-none px-4 pb-2 appearance-none disabled:opacity-20 cursor-pointer"
                            >
                                <option value="" className="bg-[#0A1029]">All Subjects</option>
                                {students.map(s => (
                                    <option key={s.id} value={s.id} className="bg-[#0A1029]">{s.full_name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-0 text-slate-700 w-4 h-4 pointer-events-none" />
                        </div>
                    </div>

                    <div className="bg-[#050C2E] rounded-[2rem] p-3 border border-white/5 group focus-within:ring-4 focus-within:ring-blue-600/10 transition-all">
                        <label className="text-[9px] font-black text-slate-800 uppercase tracking-[0.2em] ml-4 mb-2 flex items-center gap-2">
                            <Search className="w-3 h-3" /> Quick Search
                        </label>
                        <input
                            type="text"
                            placeholder="Subject name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent border-none text-white text-sm font-black focus:ring-0 outline-none px-4 pb-2 placeholder:text-slate-900"
                        />
                    </div>
                </div>
            </div>

            {/* Attendance Grid/List */}
            <div className="space-y-6">
                {loading ? (
                    <div className="py-40 flex flex-col items-center justify-center bg-[#0A1029]/40 rounded-[4rem] border border-white/5 shadow-inner">
                        <div className="relative inline-block">
                            <div className="w-24 h-24 rounded-full border-4 border-blue-600/10 border-t-blue-600 animate-spin" />
                            <Activity className="w-10 h-10 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                        </div>
                        <p className="text-slate-600 mt-10 font-black text-xs uppercase tracking-[0.4em]">Synchronizing Flux Data...</p>
                    </div>
                ) : filteredAttendances.length === 0 ? (
                    <div className="py-40 flex flex-col items-center justify-center bg-[#0A1029]/20 rounded-[4rem] border-4 border-dashed border-white/[0.02]">
                        <div className="w-24 h-24 rounded-[3rem] bg-white/[0.03] flex items-center justify-center mb-10 border border-white/5 shadow-inner">
                            <CheckSquare className="w-12 h-12 text-slate-900" />
                        </div>
                        <h3 className="text-slate-600 font-black text-2xl tracking-tighter uppercase mb-2">No Records Found</h3>
                        <p className="text-slate-800 font-medium italic text-lg px-20 text-center">Belum ada transmisi data absensi pada parameter yang ditentukan.</p>
                    </div>
                ) : (
                    filteredAttendances.map((a, idx) => (
                        <div
                            key={a.id}
                            className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-10 rounded-[4rem] hover:bg-white/[0.03] transition-all group relative overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700"
                            style={{ animationDelay: `${idx * 100}ms` }}
                        >
                            <div className="absolute top-0 left-0 w-2 h-full bg-blue-600/20 group-hover:bg-blue-600 transition-colors" />

                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12">
                                {/* Profile Cluster */}
                                <div className="flex items-center gap-8 min-w-[320px]">
                                    <div className="relative">
                                        <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center text-white text-4xl font-black shadow-2xl ring-[10px] ring-white/[0.03] group-hover:rotate-6 transition-all duration-700">
                                            {a.full_name?.charAt(0) || 'S'}
                                        </div>
                                        <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 border-4 border-[#0A1029] shadow-lg shadow-emerald-500/30 flex items-center justify-center">
                                            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-3xl font-black text-white tracking-tight leading-none group-hover:text-blue-400 transition-colors uppercase">
                                            {a.full_name || 'DATA TIDAK LENGKAP'}
                                        </h3>
                                        <div className="flex items-center gap-3 mt-4">
                                            <div className="px-4 py-1.5 rounded-xl bg-blue-600/10 border border-blue-500/10 text-[10px] font-black text-blue-400 uppercase tracking-widest shadow-inner">
                                                {a.major_name || 'UNALLOCATED CLUSTER'}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Sessions Matrix */}
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-8">
                                    {/* Entry Sector */}
                                    <div className="bg-[#050C2E] p-6 rounded-[2.5rem] border border-white/5 relative group/session hover:border-blue-500/20 transition-all overflow-hidden shadow-inner">
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                                <h4 className="text-[10px] font-black text-slate-700 uppercase tracking-[0.3em]">Entry Auth</h4>
                                            </div>
                                            {a.morning_check_in && (
                                                <div className={cn(
                                                    "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg",
                                                    a.morning_status === 'Hadir' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                                )}>
                                                    {a.morning_status}
                                                </div>
                                            )}
                                        </div>

                                        {a.morning_check_in ? (
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-4xl font-black text-white tracking-tighter">{a.morning_check_in}</span>
                                                    <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">WIB</span>
                                                </div>
                                                {a.morning_photo_url && (
                                                    <button
                                                        onClick={() => a.morning_photo_url && setShowPhotoModal({ url: a.morning_photo_url, type: 'Log In', name: a.full_name })}
                                                        className="w-14 h-14 rounded-2xl bg-white/[0.03] hover:bg-highlight border border-white/5 flex items-center justify-center text-blue-500 hover:text-white transition-all shadow-xl active:scale-95 group-hover/session:rotate-3"
                                                    >
                                                        <ImageIcon className="w-6 h-6" />
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-4 py-3 opacity-30">
                                                <Clock className="w-5 h-5 text-slate-800" />
                                                <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.2em] italic">Pending verification...</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Exit Sector */}
                                    <div className="bg-[#050C2E] p-6 rounded-[2.5rem] border border-white/5 relative group/session hover:border-blue-500/20 transition-all overflow-hidden shadow-inner">
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                                                <h4 className="text-[10px] font-black text-slate-700 uppercase tracking-[0.3em]">Exit Auth</h4>
                                            </div>
                                            {a.afternoon_check_in && (
                                                <div className={cn(
                                                    "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg",
                                                    a.afternoon_status === 'Hadir' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                                )}>
                                                    {a.afternoon_status}
                                                </div>
                                            )}
                                        </div>

                                        {a.afternoon_check_in ? (
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-4xl font-black text-white tracking-tighter">{a.afternoon_check_in}</span>
                                                    <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">WIB</span>
                                                </div>
                                                {a.afternoon_photo_url && (
                                                    <button
                                                        onClick={() => a.afternoon_photo_url && setShowPhotoModal({ url: a.afternoon_photo_url, type: 'Log Out', name: a.full_name })}
                                                        className="w-14 h-14 rounded-2xl bg-white/[0.03] hover:bg-highlight border border-white/5 flex items-center justify-center text-blue-500 hover:text-white transition-all shadow-xl active:scale-95 group-hover/session:rotate-3"
                                                    >
                                                        <ImageIcon className="w-6 h-6" />
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-4 py-3 opacity-30">
                                                <Clock className="w-5 h-5 text-slate-800" />
                                                <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.2em] italic">Pending verification...</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Contextual Metadata */}
                                <div className="lg:w-48">
                                    {a.notes ? (
                                        <div className="bg-blue-600/5 p-4 rounded-3xl border border-blue-500/10 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-8 h-8 bg-blue-600/10 rotate-45 translate-x-1/2 -translate-y-1/2" />
                                            <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest mb-2 leading-none italic">Subject Comment</p>
                                            <p className="text-xs text-slate-500 leading-relaxed italic line-clamp-3">&quot;{a.notes}&quot;</p>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-end gap-3 text-slate-900 font-bold text-[9px] uppercase tracking-[0.3em] opacity-40">
                                            <ArrowRight className="w-4 h-4" /> No Subject Note
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Photo Modal UI */}
            {showPhotoModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-500">
                    <div className="max-w-5xl w-full flex flex-col items-center gap-6 sm:gap-10 relative max-h-[90vh] overflow-y-auto custom-scrollbar p-6">
                        <button
                            onClick={() => setShowPhotoModal(null)}
                            className="absolute top-0 right-0 text-slate-700 hover:text-white transition-all bg-white/5 hover:bg-white/10 p-4 rounded-3xl group z-10"
                        >
                            <X className="w-8 h-8 sm:w-10 sm:h-10 group-hover:rotate-90 transition-transform duration-300" />
                        </button>

                        <div className="text-center space-y-4">
                            <h3 className="text-5xl font-black text-white tracking-tight uppercase leading-none">{showPhotoModal.name}</h3>
                            <div className="flex items-center justify-center gap-6">
                                <span className="px-6 py-2 rounded-full bg-blue-600 text-[10px] font-black uppercase tracking-[0.3em]">Access Node: {showPhotoModal.type}</span>
                                <div className="h-0.5 w-10 bg-white/10" />
                                <span className="text-slate-500 text-xs font-black uppercase tracking-widest">{new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                            </div>
                        </div>

                        <div className="w-full aspect-[16/10] max-h-[70vh] relative rounded-[4rem] overflow-hidden shadow-[0_0_120px_rgba(37,99,235,0.15)] border-[12px] border-white/5 group/modalimg">
                            <img
                                src={getImageUrl(showPhotoModal.url)}
                                alt="Subject Verification"
                                className="w-full h-full object-cover transition-transform duration-[3s] group-hover/modalimg:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                            <div className="absolute bottom-12 left-12 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-3xl bg-blue-600/20 backdrop-blur-2xl border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-2xl">
                                    <MapPin className="w-8 h-8" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-3">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                        <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em] leading-none">Security Verified</p>
                                    </div>
                                    <p className="text-white font-black text-xl tracking-tight mt-1 leading-none">Gps Coordinates & Hardware ID Locked</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer Module */}
            <div className="pt-20 text-center animate-in fade-in duration-1000">
                <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.5em] flex items-center justify-center gap-4 text-pretty">
                    <Zap className="w-3 h-3 text-emerald-500" />
                </p>
            </div>
        </div>
    );
}
