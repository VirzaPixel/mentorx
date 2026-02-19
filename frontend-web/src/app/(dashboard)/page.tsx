/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useState } from 'react';
import {
    Users,
    ArrowRight,
    GraduationCap,
    Search,
    Calendar,
    ArrowLeft,
    Zap,
    ChevronLeft,
    ChevronRight,
    Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';

// Types
interface Major {
    id: number;
    name: string;
    description: string;
    student_count?: number;
}

interface Student {
    id: number;
    full_name: string;
    email: string;
    major_id: number;
    major_name: string;
    nis: string;
}

export default function DashboardPage() {
    const { user } = useAuth();
    const [view, setView] = useState<'overview' | 'major_students'>('overview');
    const [majors, setMajors] = useState<Major[]>([]);
    const [selectedMajor, setSelectedMajor] = useState<Major | null>(null);
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [currentMajorPage, setCurrentMajorPage] = useState(1);
    const itemsPerPageMajors = 6;
    const itemsPerPageStudents = 20;

    const [stats, setStats] = useState({
        totalStudents: 0,
        pendingReports: 0,
        activeInternships: 0
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [majorsRes, studentsRes, reportsRes] = await Promise.all([
                api.get('/guru/majors'),
                api.get('/guru/students'),
                api.get('/guru/reports/daily?status=pending')
            ]);

            const majorsData = majorsRes.data.data || [];
            const studentsData = studentsRes.data.data || [];

            // Map student counts to majors
            const majorsWithCounts = majorsData.map((m: Major) => ({
                ...m,
                student_count: studentsData.filter((s: Student) => s.major_id === m.id).length
            }));

            setMajors(majorsWithCounts);
            setStats({
                totalStudents: studentsData.length,
                pendingReports: reportsRes.data.data?.length || 0,
                activeInternships: majorsWithCounts.reduce((acc: number, m: Major) => acc + (m.student_count || 0), 0)
            });
        } catch (err) {
            console.error('Failed to fetch dashboard data', err);
            toast.error('Gagal sinkronisasi data operasional dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectMajor = async (major: Major) => {
        setSelectedMajor(major);
        setLoading(true);
        try {
            const res = await api.get(`/guru/students?major_id=${major.id}`);
            setStudents(res.data.data || []);
            setView('major_students');
            setSearch('');
        } catch (err) {
            console.error('Failed to fetch students', err);
            toast.error('Gagal mengakses data pada cluster ini');
        } finally {
            setLoading(false);
        }
    };

    const filteredStudents = students.filter(s => s.full_name.toLowerCase().includes(search.toLowerCase()));
    const totalPages = Math.ceil(filteredStudents.length / itemsPerPageStudents);
    const paginatedStudents = filteredStudents.slice(
        (currentPage - 1) * itemsPerPageStudents,
        currentPage * itemsPerPageStudents
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, selectedMajor]);

    const resetView = () => {
        setView('overview');
        setSelectedMajor(null);
    };

    const totalMajorPages = Math.ceil(majors.length / itemsPerPageMajors);
    const paginatedMajors = majors.slice(
        (currentMajorPage - 1) * itemsPerPageMajors,
        currentMajorPage * itemsPerPageMajors
    );

    if (loading && view === 'overview') {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center">
                <div className="relative inline-block">
                    <div className="w-24 h-24 rounded-full border-4 border-indigo-600/10 border-t-indigo-600 animate-spin" />
                    <Zap className="w-10 h-10 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <p className="mt-10 text-slate-700 font-black text-xs uppercase tracking-[0.5em] animate-pulse">Initializing Control Plane...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen text-slate-200 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20 max-w-7xl mx-auto px-4 sm:px-0">

            {/* Header Section */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 mb-12">
                <div className="space-y-6">
                    {view === 'overview' && (
                        <div className="animate-in slide-in-from-left-8 duration-700">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="px-5 py-2 rounded-full bg-blue-600 text-[10px] font-black uppercase tracking-[0.4em] text-white shadow-xl shadow-blue-600/20">
                                    Teacher
                                </div>
                                <div className="h-px w-16 bg-white/10" />
                            </div>
                            <h1 className="text-6xl font-black text-white tracking-tight leading-tight">Selamat Datang,<br /><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic px-2 -ml-2">{user?.full_name || 'Monitoring Team'}</span></h1>
                            <p className="text-slate-400 mt-6 text-xl font-medium flex items-center gap-4">
                                <Calendar className="w-6 h-6 text-blue-500" />
                                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                    )}
                    {view === 'major_students' && (
                        <div className="animate-in slide-in-from-left-8 duration-700">
                            <button onClick={resetView} className="flex items-center gap-3 text-indigo-400 hover:text-indigo-300 transition-all text-[11px] font-black uppercase tracking-[0.3em] mb-10 group">
                                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1.5 transition-transform" /> Kembali ke Portal Command
                            </button>
                            <div className="flex items-center gap-8">
                                <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-600/20 flex items-center justify-center text-indigo-500 border border-indigo-500/20 shadow-inner group transition-transform hover:scale-105 duration-500">
                                    <GraduationCap className="w-12 h-12" />
                                </div>
                                <div>
                                    <h1 className="text-5xl font-black text-white tracking-tight leading-none uppercase">{selectedMajor?.name}</h1>
                                    <div className="flex items-center gap-4 mt-4">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.3em] italic">
                                            Subjek Aktif Berdasarkan Cluster Keahlian
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                {view === 'overview' && (
                    <div className="flex items-center gap-6 bg-[#0A1029]/60 backdrop-blur-3xl border border-white/5 p-4 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-[40px] rounded-full pointer-events-none" />

                        <div className="flex bg-[#050C2E]/60 p-6 rounded-[2.5rem] border border-white/5 text-center min-w-[130px] shadow-inner relative group/stat hover:bg-white/[0.04] transition-all">
                            <div className="flex flex-col items-center">
                                <p className="text-[9px] font-black text-blue-900 uppercase tracking-[0.2em] mb-2 leading-none">Siswa</p>
                                <h4 className="text-4xl font-black text-blue-500 tracking-tighter tabular-nums group-hover/stat:scale-110 transition-transform">{stats.totalStudents}</h4>
                                <p className="text-[8px] text-slate-700 font-black uppercase mt-2 tracking-widest">Terverifikasi</p>
                            </div>
                        </div>

                        <div className="flex bg-[#050C2E]/60 p-6 rounded-[2.5rem] border border-white/5 text-center min-w-[130px] shadow-inner relative group/stat hover:bg-white/[0.04] transition-all">
                            <div className="flex flex-col items-center">
                                <p className="text-[9px] font-black text-indigo-900 uppercase tracking-[0.2em] mb-2 leading-none">Jurusan</p>
                                <h4 className="text-4xl font-black text-indigo-500 tracking-tighter tabular-nums group-hover/stat:scale-100 transition-transform">{majors.length}</h4>
                                <p className="text-[8px] text-slate-700 font-black uppercase mt-2 tracking-widest">Program</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* View Content */}
            {view === 'overview' && (
                <div className="space-y-12">
                    {totalMajorPages > 1 && (
                        <div className="flex justify-end">
                            <div className="flex items-center gap-4 bg-[#0A1029]/60 backdrop-blur-3xl border border-white/10 p-3 rounded-[2.5rem] shadow-2xl">
                                <button
                                    onClick={() => setCurrentMajorPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentMajorPage === 1}
                                    className="w-14 h-14 rounded-3xl bg-[#050C2E] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft className="w-6 h-6" />
                                </button>
                                <div className="flex items-center gap-2 px-4">
                                    <span className="text-xl font-black text-white">{currentMajorPage}</span>
                                    <span className="text-slate-700 font-black">/</span>
                                    <span className="text-xl font-black text-slate-600">{totalMajorPages}</span>
                                </div>
                                <button
                                    onClick={() => setCurrentMajorPage(prev => Math.min(prev + 1, totalMajorPages))}
                                    disabled={currentMajorPage === totalMajorPages}
                                    className="w-14 h-14 rounded-3xl bg-[#050C2E] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronRight className="w-6 h-6" />
                                </button>
                            </div>
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {paginatedMajors.map((major, idx) => (
                            <div
                                key={major.id}
                                onClick={() => handleSelectMajor(major)}
                                className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-12 rounded-[4.5rem] group hover:bg-white/[0.03] hover:border-blue-600/30 transition-all cursor-pointer relative overflow-hidden shadow-2xl animate-in zoom-in-95 duration-700"
                                style={{ animationDelay: `${idx * 150}ms` }}
                            >
                                <div className="absolute -top-16 -right-16 w-64 h-64 bg-blue-600/10 blur-[100px] group-hover:bg-blue-600/20 transition-colors rounded-full" />

                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="w-16 h-16 rounded-[1.8rem] bg-white/5 border border-white/5 flex items-center justify-center text-blue-400 mb-10 group-hover:bg-blue-600 group-hover:text-white group-hover:rotate-12 transition-all duration-700 shadow-2xl group-hover:shadow-blue-600/30">
                                        <GraduationCap className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-3xl font-black text-white mb-4 leading-tight tracking-tight uppercase group-hover:text-blue-400 transition-colors">{major.name}</h3>
                                    <p className="text-slate-500 text-sm line-clamp-2 mb-10 font-bold italic leading-relaxed">&quot;{major.description || 'Analisis dan pemantauan performa progresif siswa PKL dalam ekosistem industri.'}&quot;</p>

                                    <div className="mt-auto flex items-center justify-between pt-10 border-t border-white/5">
                                        <div className="flex items-center gap-5">
                                            <div className="w-10 h-10 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500 border border-blue-500/10">
                                                <Users className="w-5 h-5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-2xl font-black text-white leading-none tracking-tighter">{major.student_count}</span>
                                                <span className="text-[9px] font-black text-slate-800 uppercase tracking-widest mt-1.5">Siswa Aktif</span>
                                            </div>
                                        </div>
                                        <div className="w-14 h-14 rounded-3xl bg-white/[0.03] flex items-center justify-center border border-white/5 text-slate-800 group-hover:text-white group-hover:bg-blue-600 transition-all shadow-xl group-hover:-translate-y-1">
                                            <ArrowRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Empty State */}
                        {majors.length === 0 && (
                            <div className="col-span-full py-48 text-center bg-[#0A1029]/40 rounded-[5rem] border-4 border-dashed border-white/[0.03]">
                                <div className="w-28 h-28 rounded-[3.5rem] bg-white/[0.03] flex items-center justify-center mx-auto mb-10 border border-white/5 shadow-inner">
                                    <GraduationCap className="w-14 h-14 text-slate-900" />
                                </div>
                                <h3 className="text-slate-600 font-black text-3xl tracking-tighter leading-none uppercase mb-4">No Sectors Assigned</h3>
                                <p className="text-slate-800 mt-2 font-medium italic text-xl px-20">Silakan hubungi administrator pusat untuk otorisasi program keahlian.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ... Rest of the views (major_students and student_detail) already look decent, but let's apply the same high-fidelity treatment ... */}

            {view === 'major_students' && (
                <div className="space-y-12 animate-in fade-in duration-700">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="bg-[#0A1029]/60 backdrop-blur-3xl border border-white/10 p-4 rounded-[3.5rem] shadow-2xl flex-1 max-w-2xl">
                            <div className="relative group">
                                <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-800 w-6 h-6 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Cari berdasarkan nama atau ID node..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-[#050C2E] border border-white/5 rounded-[3rem] py-5 pl-16 pr-8 text-white text-base font-bold outline-none focus:ring-4 focus:ring-blue-600/10 transition-all placeholder:text-slate-900"
                                />
                            </div>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-4 bg-[#0A1029]/60 backdrop-blur-3xl border border-white/10 p-3 rounded-[2.5rem] shadow-2xl">
                                <button
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="w-14 h-14 rounded-3xl bg-[#050C2E] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft className="w-6 h-6" />
                                </button>
                                <div className="flex items-center gap-2 px-4">
                                    <span className="text-xl font-black text-white">{currentPage}</span>
                                    <span className="text-slate-700 font-black">/</span>
                                    <span className="text-xl font-black text-slate-600">{totalPages}</span>
                                </div>
                                <button
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="w-14 h-14 rounded-3xl bg-[#050C2E] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronRight className="w-6 h-6" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {paginatedStudents.map((student, idx) => (
                            <div
                                key={student.id}
                                className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-10 rounded-[4.5rem] hover:bg-white/[0.03] transition-all group flex items-center gap-8 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-6"
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-[40px] rounded-full pointer-events-none" />
                                <div className="w-20 h-20 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-blue-800 flex items-center justify-center text-white font-black text-3xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 shadow-2xl shadow-indigo-600/20 ring-4 ring-white/[0.02]">
                                    {student.full_name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-2xl font-black text-white truncate uppercase tracking-tighter group-hover:text-blue-400 transition-colors leading-none mb-3">{student.full_name}</h4>
                                    <div className="flex items-center gap-4 text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">
                                        <Activity className="w-3.5 h-3.5 text-emerald-500" /> ID: {student.nis || 'PENDING'}
                                    </div>
                                </div>
                                <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-slate-800 group-hover:text-blue-400 transition-all shadow-xl">
                                    <Users className="w-6 h-6" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}





            {/* Dashboard Footer Tag */}
            {view === 'overview' && (
                <div className="pt-24 text-center animate-in fade-in duration-1000">
                    <div className="inline-flex items-center gap-10 px-14 py-7 rounded-[4rem] bg-indigo-600/5 border border-indigo-500/10 backdrop-blur-3xl shadow-[0_30px_60px_rgba(0,0,0,0.4)] relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/[0.02] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[3s] ease-in-out" />
                        <p className="text-white text-[10px] font-bold uppercase tracking-[0.8em] flex items-center gap-8 whitespace-nowrap">
                            <Zap className="w-4 h-4 text-indigo-500 animate-pulse text-white" /> integrated by MentorX <Zap className="w-4 h-4 text-indigo-500 animate-pulse text-white" />
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
