/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
    FileText,
    Search,
    Calendar,
    Filter,
    MessageSquare,
    Image as ImageIcon,
    Loader2,
    X,
    Star,
    PenTool,
    GraduationCap,
    ChevronDown,
    Zap,
    Activity,
    ShieldCheck,
} from 'lucide-react';
import { cn, getImageUrl } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface Report {
    id: number;
    full_name: string;
    date: string;
    major_name: string;
    activities: string;
    photo_url?: string;
    status: string;
    grade?: string;
    notes?: string;
}

export default function ReportsPage() {
    const { user } = useAuth();
    const [majors, setMajors] = useState<{ id: number; name: string }[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [selectedMajor, setSelectedMajor] = useState<string>('');
    const [status, setStatus] = useState<string>('pending');
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Photo Modal State
    const [showPhotoModal, setShowPhotoModal] = useState<{ url: string, name: string, date: string } | null>(null);

    // Grading State
    const [showGradeModal, setShowGradeModal] = useState<Report | null>(null);
    const [grade, setGrade] = useState('A');
    const [gradeNotes, setGradeNotes] = useState('');
    const [gradingLoader, setGradingLoader] = useState(false);

    const fetchMajors = async () => {
        try {
            const res = await api.get('/guru/majors');
            setMajors(res.data.data || []);
        } catch (err) {
            console.error('Failed to fetch majors', err);
            toast.error('Gagal sinkronisasi data cluster');
        }
    };

    useEffect(() => {
        fetchMajors();
    }, []);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const url = `/guru/reports/daily?status=${status}${selectedMajor ? `&major_id=${selectedMajor}` : ''}`;
            const res = await api.get(url);
            setReports(res.data.data || []);
        } catch (err) {
            console.error('Failed to fetch reports', err);
            toast.error('Gagal mengambil paket laporan harian');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [status, selectedMajor]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleGradeReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.signature_url) {
            toast.error('Otorisasi Ditolak: Anda harus mengatur tanda tangan digital di profil sebelum menilai!');
            return;
        }

        if (!showGradeModal) return;

        setGradingLoader(true);
        try {
            await api.post(`/guru/reports/daily/${showGradeModal.id}/grade`, {
                grade,
                notes: gradeNotes,
                signature_url: user.signature_url
            });
            toast.success('Evaluasi berhasil dikomit ke ledger sistem');
            setShowGradeModal(null);
            fetchReports();
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast.error(err.response?.data?.error || 'Kegagalan dalam proses audit laporan');
        } finally {
            setGradingLoader(false);
        }
    };

    const filteredReports = reports.filter(r =>
        r.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.activities?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">

            {/* Header Section */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
                <div className="space-y-4 animate-in slide-in-from-left-8 duration-700">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="px-4 py-1.5 rounded-full bg-indigo-600 text-[10px] font-black uppercase tracking-[0.3em] text-white">
                            Teacher
                        </div>
                        <div className="h-0.5 w-12 bg-white/10" />
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tight leading-tight">Data Laporan<br /><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic px-2 -ml-2">Harian</span></h1>
                    <p className="text-slate-400 mt-4 text-lg font-medium max-w-2xl">
                        Tinjau dokumentasi aktivitas harian, berikan feedback penilaian, dan verifikasi kompetensi siswa secara digital.
                    </p>
                </div>

                {/* Status Switcher Hub */}
                <div className="bg-[#0A1029]/60 backdrop-blur-3xl border border-white/5 p-2 rounded-[2.5rem] flex items-center shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-[40px] rounded-full pointer-events-none" />
                    <button
                        onClick={() => setStatus('pending')}
                        className={cn(
                            "px-10 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] transition-all relative z-10 whitespace-nowrap",
                            status === 'pending'
                                ? "bg-amber-600 text-white shadow-2xl shadow-amber-600/30 ring-4 ring-amber-600/10"
                                : "text-slate-600 hover:text-white"
                        )}
                    >
                        Pending Review
                    </button>
                    <button
                        onClick={() => setStatus('graded')}
                        className={cn(
                            "px-10 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] transition-all relative z-10 whitespace-nowrap",
                            status === 'graded'
                                ? "bg-emerald-600 text-white shadow-2xl shadow-emerald-600/30 ring-4 ring-emerald-600/10"
                                : "text-slate-600 hover:text-white"
                        )}
                    >
                        Archived / Graded
                    </button>
                </div>
            </div>

            {/* Filter Hub */}
            <div className="bg-[#0A1029]/40 backdrop-blur-3xl border border-white/10 p-4 rounded-[3.8rem] shadow-2xl">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="w-full md:w-80 relative group">
                        <Filter className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-800 w-5 h-5 pointer-events-none group-focus-within:text-indigo-500 transition-colors" />
                        <ChevronDown className="absolute right-7 top-1/2 -translate-y-1/2 text-slate-800 w-4 h-4 pointer-events-none" />
                        <select
                            value={selectedMajor}
                            onChange={(e) => setSelectedMajor(e.target.value)}
                            className="w-full bg-[#050C2E] border border-white/5 rounded-[2.5rem] py-6 pl-16 pr-12 text-white text-xs font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-600/10 outline-none appearance-none cursor-pointer transition-all"
                        >
                            <option value="" className="bg-[#0A1029]">Semua Cluster Keahlian</option>
                            {majors.map(m => (
                                <option key={m.id} value={m.id} className="bg-[#0A1029]">{m.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex-1 relative group">
                        <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-800 w-6 h-6 pointer-events-none group-focus-within:text-indigo-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari berdasarkan nama siswa atau narasi aktivitas..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#050C2E] border border-white/5 rounded-[2.5rem] py-6 pl-20 pr-10 text-white text-base font-bold focus:ring-4 focus:ring-indigo-600/10 outline-none transition-all placeholder:text-slate-900"
                        />
                    </div>
                </div>
            </div>

            {/* Reports Catalog */}
            <div className="space-y-10">
                {loading ? (
                    <div className="py-44 flex flex-col items-center justify-center bg-[#0A1029]/40 rounded-[4rem] border border-white/5 shadow-inner">
                        <div className="relative inline-block">
                            <div className="w-24 h-24 rounded-full border-4 border-indigo-600/10 border-t-indigo-600 animate-spin" />
                            <Activity className="w-10 h-10 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                        </div>
                        <p className="text-slate-600 mt-12 font-black text-xs uppercase tracking-[0.4em]">Deciphering Report Packets...</p>
                    </div>
                ) : filteredReports.length === 0 ? (
                    <div className="py-44 flex flex-col items-center justify-center bg-[#0A1029]/20 rounded-[5rem] border-4 border-dashed border-white/[0.02]">
                        <div className="w-28 h-28 rounded-[3.5rem] bg-white/[0.03] flex items-center justify-center mb-12 border border-white/5 shadow-inner">
                            <FileText className="w-14 h-14 text-slate-900" />
                        </div>
                        <h3 className="text-slate-600 font-black text-3xl tracking-tighter uppercase mb-4 leading-none">Catalog Exhausted</h3>
                        <p className="text-slate-800 font-medium italic text-xl px-20 text-center max-w-xl">Belum ada transmisi laporan yang memerlukan tindakan evaluasi pada filter ini.</p>
                    </div>
                ) : (
                    filteredReports.map((r, idx) => (
                        <div
                            key={r.id}
                            className="bg-[#0A1029]/80 backdrop-blur-3xl border border-white/10 p-12 rounded-[5rem] hover:bg-white/[0.03] transition-all group relative overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-bottom-8 duration-700"
                            style={{ animationDelay: `${idx * 150}ms` }}
                        >
                            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                            <div className="flex flex-col lg:flex-row gap-16 relative z-10">
                                {/* Left: Subject Bio & Content */}
                                <div className="flex-1 space-y-12">
                                    <div className="flex items-center gap-10">
                                        <div className="relative">
                                            <div className="w-28 h-28 rounded-[3.5rem] bg-gradient-to-br from-indigo-600 to-blue-800 flex items-center justify-center text-white text-5xl font-black shadow-2xl ring-[12px] ring-white/[0.03] group-hover:rotate-6 transition-all duration-700">
                                                {r.full_name?.charAt(0) || 'S'}
                                            </div>
                                            <div className="absolute -top-3 -right-3 w-10 h-10 rounded-2xl bg-[#050C2E] border border-white/10 flex items-center justify-center shadow-2xl">
                                                <Zap className="w-5 h-5 text-indigo-500 animate-pulse" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-4xl font-black text-white tracking-tight leading-none group-hover:text-indigo-400 transition-colors uppercase">{r.full_name}</h3>
                                            <div className="flex items-center gap-6 mt-6">
                                                <div className="flex items-center gap-3 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                                                    <Calendar className="w-4 h-4 text-indigo-500" /> {r.date}
                                                </div>
                                                <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                                                <div className="flex items-center gap-3 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">
                                                    <GraduationCap className="w-4 h-4" /> {r.major_name || 'UNLISTED'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-slate-700">
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <p className="text-[11px] font-black text-slate-600 uppercase tracking-[0.4em]">Narrative Log Data</p>
                                            </div>
                                            <div className="h-px flex-1 bg-white/5 mx-6" />
                                        </div>
                                        <div className="bg-[#050C2E]/40 p-10 rounded-[3.5rem] border border-white/5 relative group/text shadow-inner hover:bg-[#050C2E]/60 transition-colors">
                                            <p className="text-slate-300 leading-relaxed text-lg font-bold relative z-10 transition-colors group-hover/text:text-white">{r.activities}</p>
                                            <MessageSquare className="absolute -bottom-4 -right-4 w-24 h-24 text-indigo-500/5 -rotate-12 group-hover/text:scale-110 transition-transform duration-700" />
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Visual Evidence & Evaluation */}
                                <div className="lg:w-[420px] space-y-12 shrink-0">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-slate-700">
                                                <ImageIcon className="w-5 h-5" />
                                            </div>
                                            <p className="text-[11px] font-black text-slate-600 uppercase tracking-[0.4em]">Visual Payload</p>
                                        </div>
                                        <button
                                            onClick={() => r.photo_url && setShowPhotoModal({ url: r.photo_url, name: r.full_name, date: r.date })}
                                            className="w-full aspect-[16/11] bg-[#050C2E] rounded-[3.5rem] border border-white/5 flex items-center justify-center overflow-hidden relative group/img shadow-2xl disabled:cursor-default"
                                            disabled={!r.photo_url}
                                        >
                                            {r.photo_url ? (
                                                <>
                                                    <img
                                                        src={getImageUrl(r.photo_url)}
                                                        alt="Subject Evidence"
                                                        className="w-full h-full object-cover opacity-60 group-hover/img:opacity-100 transition-all duration-1000 group-hover/img:scale-110"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                                                        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 shadow-2xl scale-50 group-hover/img:scale-100 transition-transform duration-700">
                                                            <ImageIcon className="w-10 h-10 text-white" />
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="flex flex-col items-center gap-6 opacity-20">
                                                    <ImageIcon className="w-16 h-16 text-slate-500" />
                                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">No Image Hash</span>
                                                </div>
                                            )}
                                        </button>
                                    </div>

                                    <div className="pt-10 border-t border-white/5">
                                        {r.status === 'pending' ? (
                                            <button
                                                onClick={() => { setShowGradeModal(r); setGrade('A'); setGradeNotes(''); }}
                                                className="w-full bg-gradient-to-r from-indigo-700 to-blue-800 hover:from-indigo-600 hover:to-blue-700 text-white font-black py-7 rounded-[2.5rem] flex items-center justify-center gap-5 shadow-[0_20px_40px_rgba(67,56,202,0.25)] active:scale-95 transition-all text-[11px] uppercase tracking-[0.4em]"
                                            >
                                                <Star className="w-6 h-6 fill-white animate-pulse" /> Finalize Evaluation
                                            </button>
                                        ) : (
                                            <div className="bg-emerald-500/5 border border-emerald-500/10 p-8 rounded-[3.5rem] flex items-center justify-between group/status shadow-inner">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-20 h-20 rounded-[2.2rem] bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-black text-4xl shadow-xl shadow-emerald-500/20 group-hover/status:rotate-6 transition-transform">
                                                        {r.grade || 'A'}
                                                    </div>
                                                    <div>
                                                        <p className="text-emerald-500 font-black text-xs uppercase tracking-[0.3em] leading-none mb-2">Verified Ledger</p>
                                                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">Audit Completed</p>
                                                    </div>
                                                </div>
                                                <div className="w-14 h-14 rounded-[1.5rem] bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/10">
                                                    <ShieldCheck className="w-7 h-7" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Evaluation Modal Protocol */}
            {showGradeModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-500">
                    <div className="bg-[#0A1029] border border-white/10 p-8 sm:p-14 rounded-[3rem] sm:rounded-[5rem] max-w-3xl w-full shadow-[0_0_120px_rgba(79,70,229,0.15)] relative animate-in zoom-in-95 duration-500 max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-600" />

                        <button onClick={() => setShowGradeModal(null)} className="absolute top-8 right-8 sm:top-12 sm:right-12 text-slate-700 hover:text-white transition-all bg-white/5 p-3 sm:p-4 rounded-3xl group">
                            <X className="w-6 h-6 sm:w-8 sm:h-8 group-hover:rotate-90 transition-transform duration-300" />
                        </button>

                        <div className="mb-14">
                            <div className="flex items-center gap-6 mb-8">
                                <div className="w-16 h-16 rounded-[2rem] bg-indigo-600/20 flex items-center justify-center text-indigo-500 shadow-inner">
                                    <Star className="w-9 h-9 fill-indigo-500" />
                                </div>
                                <div>
                                    <h3 className="text-4xl font-black text-white tracking-tight uppercase">Audit Protocol</h3>
                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] italic mt-2">Subject Performance Evaluation</p>
                                </div>
                            </div>
                            <div className="bg-white/5 px-10 py-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-10 shadow-inner">
                                <p className="text-slate-400 font-bold text-lg leading-none">Subject: <span className="text-white uppercase font-black tracking-tight">{showGradeModal.full_name}</span></p>
                                <div className="h-4 w-px bg-white/10 hidden sm:block" />
                                <p className="text-slate-600 text-xs font-black uppercase tracking-[0.3em] leading-none">{showGradeModal.date}</p>
                            </div>
                        </div>

                        <form onSubmit={handleGradeReport} className="space-y-14">
                            <div className="space-y-8">
                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] ml-4">Grade Classification</label>
                                <div className="grid grid-cols-4 gap-6">
                                    {['A', 'B', 'C', 'D'].map((g) => (
                                        <button
                                            key={g}
                                            type="button"
                                            onClick={() => setGrade(g)}
                                            className={cn(
                                                "h-24 rounded-[2.5rem] font-black text-4xl transition-all border-4 relative overflow-hidden active:scale-95",
                                                grade === g
                                                    ? "bg-indigo-600/20 border-indigo-600 text-white shadow-[0_0_50px_rgba(79,70,229,0.3)] scale-105"
                                                    : "bg-[#050C2E] border-white/5 text-slate-800 hover:border-white/10"
                                            )}
                                        >
                                            {g}
                                            {grade === g && <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-white animate-pulse shadow-[0_0_10px_white]" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-8">
                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] ml-4">Performance Feedback</label>
                                <div className="relative">
                                    <MessageSquare className="absolute left-8 top-8 text-slate-800 w-6 h-6 pointer-events-none" />
                                    <textarea
                                        value={gradeNotes}
                                        onChange={(e) => setGradeNotes(e.target.value)}
                                        className="w-full bg-[#050C2E] border-2 border-white/5 rounded-[3.5rem] py-8 pl-20 pr-10 text-white font-bold focus:outline-none focus:border-indigo-600/50 min-h-[200px] transition-all placeholder:text-slate-900 text-xl shadow-inner scrollbar-hide"
                                        placeholder="Enter constructive feedback for subject logs..."
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-8 bg-blue-600/5 p-8 rounded-[3.5rem] border border-blue-500/10 mb-10 shadow-inner group/auth">
                                <div className="w-20 h-20 bg-blue-600/10 rounded-[2rem] flex items-center justify-center text-blue-500 border border-blue-500/10">
                                    <PenTool className="w-10 h-10 group-hover/auth:rotate-12 transition-transform" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-white font-black text-2xl tracking-tighter uppercase leading-none mb-2">Mentor Authorization</p>
                                    <p className="text-slate-600 text-xs font-bold leading-relaxed">Nilai akan dipublikasikan ke portal siswa dengan <span className="text-indigo-400">Digital Signature</span> terverifikasi.</p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={gradingLoader}
                                className="w-full bg-gradient-to-r from-indigo-700 to-blue-800 hover:from-indigo-600 hover:to-blue-700 text-white font-black py-8 rounded-[3rem] transition-all shadow-[0_20px_60px_rgba(79,70,229,0.3)] flex items-center justify-center gap-6 active:scale-[0.98] disabled:opacity-50 text-xl uppercase tracking-[0.4em]"
                            >
                                {gradingLoader ? <Loader2 className="w-10 h-10 animate-spin" /> : <ShieldCheck className="w-10 h-10" />}
                                Commit Audit Report
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Photo Modal UI */}
            {showPhotoModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-3xl animate-in fade-in duration-500">
                    <div className="max-w-6xl w-full flex flex-col items-center gap-8 relative max-h-[95vh] overflow-y-auto custom-scrollbar p-6">
                        <button
                            onClick={() => setShowPhotoModal(null)}
                            className="absolute top-0 right-0 text-slate-700 hover:text-white transition-all bg-white/5 hover:bg-white/10 p-5 rounded-[2rem] group z-10 border border-white/5"
                        >
                            <X className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
                        </button>

                        <div className="text-center space-y-4">
                            <h3 className="text-5xl font-black text-white tracking-tight uppercase leading-none">{showPhotoModal.name}</h3>
                            <div className="flex items-center justify-center gap-6">
                                <span className="px-6 py-2 rounded-full bg-indigo-600 text-[10px] font-black uppercase tracking-[0.3em]">Evidence Payload</span>
                                <div className="h-0.5 w-10 bg-white/10" />
                                <span className="text-slate-500 text-xs font-black uppercase tracking-widest">{showPhotoModal.date}</span>
                            </div>
                        </div>

                        <div className="w-full aspect-[16/10] relative rounded-[4rem] overflow-hidden shadow-[0_0_150px_rgba(79,70,229,0.2)] border-[15px] border-white/5 group/modalimg">
                            <img
                                src={getImageUrl(showPhotoModal.url)}
                                alt="Report Evidence"
                                className="w-full h-full object-cover transition-transform duration-[4s] group-hover/modalimg:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                            <div className="absolute bottom-12 left-12 flex items-center gap-8">
                                <div className="w-20 h-20 rounded-[2.2rem] bg-indigo-600/20 backdrop-blur-3xl border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-2xl">
                                    <ShieldCheck className="w-10 h-10 shrink-0" />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                        <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em] leading-none">Security Hash Verified</p>
                                    </div>
                                    <p className="text-white font-black text-2xl tracking-tight leading-none">Metadata Integrity Confirmed</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer Tag */}
            <div className="pt-20 text-center animate-in fade-in duration-1000">
                <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.5em] flex items-center justify-center gap-6">
                    <Zap className="w-3 h-3 text-indigo-500" />
                </p>
            </div>
        </div>
    );
}
