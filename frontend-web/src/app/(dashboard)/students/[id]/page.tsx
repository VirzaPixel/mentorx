/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { getImageUrl, cn } from '@/lib/utils';
import {
    ArrowLeft,
    User,
    Mail,
    GraduationCap,
    Hash,
    Calendar,
    Clock,
    FileText,
    XCircle,
    Image as ImageIcon,
    X,
    Zap,
    Activity,
    ShieldCheck,
    AtSign,
} from 'lucide-react';

interface Student {
    id: number;
    full_name: string;
    email: string;
    major_id: number;
    major_name: string;
    nis: string;
    username?: string;
}

interface Attendance {
    id: number;
    date: string;
    morning_check_in?: string;
    afternoon_check_in?: string;
    morning_photo_url?: string;
    afternoon_photo_url?: string;
}

interface Report {
    id: number;
    date: string;
    status: string;
    grade?: string;
    activities?: string;
    content?: string;
    photo_url?: string;
}

export default function StudentDetailPage() {
    const router = useRouter();
    const params = useParams();
    const studentId = params.id as string;

    const [student, setStudent] = useState<Student | null>(null);
    const [attendances, setAttendances] = useState<Attendance[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPhoto, setSelectedPhoto] = useState<{ url: string, type: string } | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [studentRes, attendanceRes, reportRes] = await Promise.all([
                    api.get(`/guru/students/${studentId}`),
                    api.get(`/guru/attendances?user_id=${studentId}`),
                    api.get(`/guru/reports/daily?user_id=${studentId}`)
                ]);

                setStudent(studentRes.data.data);
                setAttendances(Array.isArray(attendanceRes.data.data) ? attendanceRes.data.data : []);
                setReports(Array.isArray(reportRes.data.data) ? reportRes.data.data : []);
            } catch (err) {
                console.error('Failed to fetch student data', err);
                toast.error('Gagal memuat data siswa');
            } finally {
                setLoading(false);
            }
        };

        if (studentId) {
            fetchData();
        }
    }, [studentId]);

    if (loading) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center">
                <div className="relative inline-block">
                    <div className="w-24 h-24 rounded-full border-4 border-indigo-600/10 border-t-indigo-600 animate-spin" />
                    <Zap className="w-10 h-10 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <p className="mt-10 text-slate-700 font-black text-xs uppercase tracking-[0.5em] animate-pulse">Memuat Data Siswa...</p>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center">
                <div className="text-center space-y-6 animate-in fade-in zoom-in-95 duration-700">
                    <div className="w-24 h-24 rounded-[3rem] bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
                        <XCircle className="w-12 h-12 text-red-400" />
                    </div>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tight">Siswa Tidak Ditemukan</h3>
                    <p className="text-slate-500 font-medium">Data siswa tidak ditemukan dalam database</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-6 px-10 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl shadow-blue-600/30 active:scale-95"
                    >
                        Kembali
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-1000 px-4 sm:px-0">
            {/* Back Button */}
            <button
                onClick={() => router.back()}
                className="flex items-center gap-3 text-indigo-400 hover:text-indigo-300 transition-all text-[11px] font-black uppercase tracking-[0.3em] group"
            >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1.5 transition-transform" /> Kembali ke Daftar Siswa
            </button>

            {/* Header Section */}
            <div className="animate-in slide-in-from-left-8 duration-700">
                <div className="flex items-center gap-10 mb-8">
                    <div className="relative">
                        <div className="w-28 h-28 rounded-[3rem] bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center text-white font-black text-5xl shadow-2xl ring-[14px] ring-white/[0.03] transition-transform hover:rotate-6 duration-700">
                            {student.full_name?.charAt(0)}
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-[#0A1029] border border-white/10 flex items-center justify-center text-emerald-500 shadow-2xl">
                            <Zap className="w-5 h-5 animate-pulse" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-5xl font-black text-white tracking-tight leading-none mb-6 uppercase">{student.full_name}</h1>
                        <div className="flex flex-wrap items-center gap-6">
                            <div className="px-5 py-2 rounded-2xl bg-white/5 border border-white/5 text-slate-500 text-[10px] font-black tracking-[0.2em] uppercase shadow-inner">
                                NIS: {student.nis || 'BELUM TERDAFTAR'}
                            </div>
                            <div className="h-1.5 w-1.5 rounded-full bg-slate-800" />
                            <div className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-3">
                                <GraduationCap className="w-5 h-5" /> {student.major_name}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                {/* Left Column - Identity */}
                <div className="lg:col-span-4 space-y-12">

                    {/* Student Identity */}
                    <div className="bg-[#0A1029]/80 backdrop-blur-3xl border border-white/10 p-12 rounded-[4.5rem] shadow-2xl relative overflow-hidden group animate-in fade-in slide-in-from-left-8 duration-700">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/5 blur-[60px] rounded-full" />

                        <div className="relative z-10">
                            <h3 className="text-2xl font-black text-white flex items-center gap-4 uppercase tracking-tighter mb-10">
                                <User className="w-7 h-7 text-blue-500" />
                                Identitas Siswa
                            </h3>

                            <div className="space-y-6">
                                <div className="bg-[#050C2E] border border-white/5 p-6 rounded-[2rem] hover:bg-white/[0.04] transition-all group/item shadow-inner">
                                    <div className="flex items-center gap-3 mb-2">
                                        <User className="w-4 h-4 text-blue-500" />
                                        <span className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">Nama Lengkap</span>
                                    </div>
                                    <p className="text-white font-black text-lg tracking-tight">{student.full_name}</p>
                                </div>

                                <div className="bg-[#050C2E] border border-white/5 p-6 rounded-[2rem] hover:bg-white/[0.04] transition-all group/item shadow-inner">
                                    <div className="flex items-center gap-3 mb-2">
                                        <AtSign className="w-4 h-4 text-blue-500" />
                                        <span className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">Username</span>
                                    </div>
                                    <p className="text-white font-black text-lg tracking-tight">{student.username || '-'}</p>
                                </div>

                                <div className="bg-[#050C2E] border border-white/5 p-6 rounded-[2rem] hover:bg-white/[0.04] transition-all group/item shadow-inner">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Mail className="w-4 h-4 text-purple-500" />
                                        <span className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">Email</span>
                                    </div>
                                    <p className="text-white font-black text-lg tracking-tight break-all">{student.email}</p>
                                </div>

                                <div className="bg-[#050C2E] border border-white/5 p-6 rounded-[2rem] hover:bg-white/[0.04] transition-all group/item shadow-inner">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Hash className="w-4 h-4 text-emerald-500" />
                                        <span className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">NIS</span>
                                    </div>
                                    <p className="text-white font-black text-lg tracking-tight">{student.nis || '-'}</p>
                                </div>

                                <div className="bg-[#050C2E] border border-white/5 p-6 rounded-[2rem] hover:bg-white/[0.04] transition-all group/item shadow-inner">
                                    <div className="flex items-center gap-3 mb-2">
                                        <GraduationCap className="w-4 h-4 text-amber-500" />
                                        <span className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">Jurusan</span>
                                    </div>
                                    <p className="text-white font-black text-lg tracking-tight">{student.major_name}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Statistics */}
                    <div className="bg-[#0A1029]/80 backdrop-blur-3xl border border-white/10 p-12 rounded-[4.5rem] shadow-2xl relative overflow-hidden group animate-in fade-in slide-in-from-left-8 duration-700 delay-150">
                        <div className="absolute top-0 right-0 w-full h-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500" />

                        <div className="relative z-10">
                            <h3 className="text-2xl font-black text-white flex items-center gap-4 uppercase tracking-tighter mb-10">
                                <Activity className="w-7 h-7 text-blue-500" />
                                Statistik
                            </h3>

                            <div className="space-y-8">
                                <div className="flex items-center justify-between p-8 bg-[#050C2E]/60 rounded-[2.5rem] border border-white/5 shadow-inner group/data hover:border-emerald-500/20 transition-all">
                                    <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] leading-none group-hover/data:text-emerald-500 transition-colors">Total Absensi</p>
                                    <div className="flex items-end gap-2">
                                        <p className="text-4xl font-black text-emerald-400 tabular-nums tracking-tighter leading-none">{attendances.length}</p>
                                        <span className="text-[10px] text-slate-800 font-black uppercase tracking-widest mb-1.5">Hari</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-8 bg-[#050C2E]/60 rounded-[2.5rem] border border-white/5 shadow-inner group/data hover:border-indigo-500/20 transition-all">
                                    <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] leading-none group-hover/data:text-indigo-500 transition-colors">Total Laporan</p>
                                    <div className="flex items-end gap-2">
                                        <p className="text-4xl font-black text-indigo-400 tabular-nums tracking-tighter leading-none">{reports.length}</p>
                                        <span className="text-[10px] text-slate-800 font-black uppercase tracking-widest mb-1.5">Laporan</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Attendance & Reports */}
                <div className="lg:col-span-8 space-y-12">

                    {/* Attendance */}
                    <div className="bg-[#0A1029]/80 backdrop-blur-3xl border border-white/10 p-14 rounded-[5rem] shadow-2xl relative overflow-hidden group animate-in fade-in slide-in-from-right-8 duration-700">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-600/5 blur-[120px] rounded-full pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 mb-14">
                                <h3 className="text-3xl font-black text-white flex items-center gap-5 uppercase tracking-tighter">
                                    <Calendar className="w-10 h-10 text-emerald-600" />
                                    Data Absensi
                                </h3>
                                <div className="px-5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-500 uppercase tracking-widest shadow-lg">
                                    {attendances.length} Absensi Tercatat
                                </div>
                            </div>

                            {attendances.length === 0 ? (
                                <div className="py-44 text-center bg-[#050C2E]/40 rounded-[4rem] border-4 border-dashed border-white/[0.02]">
                                    <div className="w-24 h-24 rounded-[3rem] bg-white/[0.03] flex items-center justify-center mx-auto mb-10 border border-white/5">
                                        <Calendar className="w-12 h-12 text-slate-900" />
                                    </div>
                                    <p className="text-slate-700 text-sm font-black uppercase tracking-[0.5em]">Belum Ada Data Absensi</p>
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {attendances.map((att, idx) => (
                                        <div
                                            key={att.id}
                                            className="bg-[#050C2E] border border-white/5 p-10 rounded-[4rem] hover:bg-white/[0.02] transition-all shadow-inner relative overflow-hidden group/card animate-in slide-in-from-right-8"
                                            style={{ animationDelay: `${idx * 100}ms` }}
                                        >
                                            <div className="absolute top-0 right-0 w-1.5 h-full bg-emerald-500/20 group-hover/card:bg-emerald-500 transition-colors" />

                                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                                <div className="flex-1">
                                                    <h4 className="text-2xl font-black text-white uppercase tracking-tighter leading-none mb-6">
                                                        {new Date(att.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                                    </h4>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                        <div className="space-y-2">
                                                            <span className="text-[9px] text-slate-800 font-black uppercase tracking-[0.3em] leading-none">Masuk Pagi</span>
                                                            <div className="flex items-center gap-3 text-white font-black text-xl tracking-tighter">
                                                                <Clock className="w-4 h-4 text-emerald-500" /> {att.morning_check_in || '--:--'}
                                                            </div>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <span className="text-[9px] text-slate-800 font-black uppercase tracking-[0.3em] leading-none">Pulang Siang</span>
                                                            <div className="flex items-center gap-3 text-white font-black text-xl tracking-tighter">
                                                                <Clock className="w-4 h-4 text-blue-500" /> {att.afternoon_check_in || '--:--'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex gap-3">
                                                    {att.morning_photo_url && (
                                                        <button
                                                            onClick={() => setSelectedPhoto({ url: att.morning_photo_url!, type: 'Foto Absensi Pagi' })}
                                                            className="px-6 py-4 rounded-[1.8rem] bg-emerald-600/20 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 hover:text-white hover:bg-emerald-600 transition-all text-xs font-black uppercase tracking-widest shadow-2xl group/btn active:scale-95"
                                                        >
                                                            <ImageIcon size={18} className="group-hover/btn:rotate-12 transition-transform" /> Pagi
                                                        </button>
                                                    )}
                                                    {att.afternoon_photo_url && (
                                                        <button
                                                            onClick={() => setSelectedPhoto({ url: att.afternoon_photo_url!, type: 'Foto Absensi Siang' })}
                                                            className="px-6 py-4 rounded-[1.8rem] bg-blue-600/20 border border-blue-500/20 flex items-center gap-3 text-blue-400 hover:text-white hover:bg-blue-600 transition-all text-xs font-black uppercase tracking-widest shadow-2xl group/btn active:scale-95"
                                                        >
                                                            <ImageIcon size={18} className="group-hover/btn:rotate-12 transition-transform" /> Siang
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Reports */}
                    <div className="bg-[#0A1029]/80 backdrop-blur-3xl border border-white/10 p-14 rounded-[5rem] shadow-2xl relative overflow-hidden group animate-in fade-in slide-in-from-right-8 duration-700 delay-150">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 mb-14">
                                <h3 className="text-3xl font-black text-white flex items-center gap-5 uppercase tracking-tighter">
                                    <FileText className="w-10 h-10 text-blue-600" />
                                    Data Laporan
                                </h3>
                                <div className="flex -space-x-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="w-12 h-12 rounded-[1.2rem] border-4 border-[#0A1029] bg-white/5 backdrop-blur-xl" />
                                    ))}
                                </div>
                            </div>

                            {reports.length === 0 ? (
                                <div className="py-44 text-center bg-[#050C2E]/40 rounded-[4rem] border-4 border-dashed border-white/[0.02]">
                                    <div className="w-24 h-24 rounded-[3rem] bg-white/[0.03] flex items-center justify-center mx-auto mb-10 border border-white/5">
                                        <FileText className="w-12 h-12 text-slate-900" />
                                    </div>
                                    <p className="text-slate-700 text-sm font-black uppercase tracking-[0.5em]">Belum Ada Laporan</p>
                                </div>
                            ) : (
                                <div className="space-y-10">
                                    {reports.map((r, idx) => (
                                        <div
                                            key={r.id}
                                            className="bg-[#050C2E] border border-white/5 p-12 rounded-[4rem] group/card hover:bg-white/[0.02] hover:border-blue-600/20 transition-all shadow-inner relative overflow-hidden animate-in fade-in slide-in-from-bottom-8"
                                            style={{ animationDelay: `${idx * 150}ms` }}
                                        >
                                            <div className="absolute top-0 left-0 w-2.5 h-full bg-blue-600/10 group-hover/card:bg-blue-600 transition-colors" />

                                            <div className="flex flex-col md:flex-row items-start justify-between gap-10 mb-10">
                                                <div className="space-y-4 flex-1">
                                                    <h4 className="text-3xl font-black text-white uppercase tracking-tighter leading-none group-hover/card:text-blue-400 transition-colors">
                                                        {new Date(r.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                                    </h4>
                                                    <div className="flex items-center gap-4">
                                                        <span className={cn(
                                                            "inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] px-5 py-2 rounded-full border shadow-xl",
                                                            r.status === 'approved' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                                        )}>
                                                            {r.status === 'approved' ? <><ShieldCheck className="w-4 h-4" /> Disetujui {r.grade ? `• Nilai: ${r.grade}` : ''}</> : <><Clock className="w-4 h-4" /> Menunggu Persetujuan</>}
                                                        </span>
                                                        <div className="h-px w-8 bg-white/10" />
                                                        <span className="text-[9px] text-slate-800 font-black uppercase tracking-widest italic leading-none">ID: #{r.id}</span>
                                                    </div>
                                                </div>
                                                {r.photo_url && (
                                                    <button
                                                        onClick={() => setSelectedPhoto({ url: r.photo_url!, type: 'Foto Laporan' })}
                                                        className="px-8 py-4 rounded-[1.8rem] bg-white/[0.03] flex items-center gap-4 text-slate-600 hover:text-white hover:bg-blue-600 transition-all text-xs font-black uppercase tracking-widest shadow-2xl group/btn border border-white/5 active:scale-95"
                                                    >
                                                        <ImageIcon size={18} className="group-hover/btn:rotate-12 transition-transform" /> Lihat Foto
                                                    </button>
                                                )}
                                            </div>

                                            <div className="bg-[#0A1029] p-10 rounded-[3rem] border border-white/5 relative group/content shadow-2xl">
                                                <p className="text-slate-400 text-xl leading-relaxed italic font-bold relative z-10 transition-colors group-hover/content:text-white">&quot;{r.activities || r.content || 'Tidak ada deskripsi aktivitas'}&quot;</p>
                                                <Zap className="absolute -bottom-6 -right-6 w-32 h-32 text-indigo-500/[0.015] -rotate-12 group-hover/content:scale-125 transition-transform duration-1000" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Photo Modal */}
            {selectedPhoto && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-10 bg-black/98 backdrop-blur-3xl animate-in fade-in duration-500">
                    <div className="relative max-w-6xl w-full flex flex-col items-center gap-12 animate-in zoom-in-95 duration-500">
                        <button
                            onClick={() => setSelectedPhoto(null)}
                            className="absolute -top-12 -right-4 text-slate-700 hover:text-white transition-all bg-white/5 hover:bg-white/10 p-5 rounded-[2.2rem] shadow-2xl z-[110] border border-white/10 group"
                        >
                            <X className="w-10 h-10 group-hover:rotate-90 transition-transform duration-300" />
                        </button>

                        <div className="text-center space-y-4">
                            <div className="flex items-center justify-center gap-6 mb-2">
                                <div className="h-px w-10 bg-blue-600/30" />
                                <span className="text-[11px] font-black text-blue-600 uppercase tracking-[0.8em] leading-none">Dokumentasi</span>
                                <div className="h-px w-10 bg-blue-600/30" />
                            </div>
                            <h3 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">{selectedPhoto.type}</h3>
                        </div>

                        <div className="w-full aspect-video relative rounded-[5rem] overflow-hidden shadow-[0_0_150px_rgba(37,99,235,0.2)] border-[16px] border-[#0A1029] ring-2 ring-white/10 group/modalimg">
                            <img
                                src={getImageUrl(selectedPhoto.url)}
                                alt="Dokumentasi"
                                className="w-full h-full object-cover bg-slate-900 group-hover/modalimg:scale-105 transition-transform duration-1000"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/20 pointer-events-none" />

                            <div className="absolute bottom-16 left-16 flex items-center gap-10">
                                <div className="w-20 h-20 rounded-[2.5rem] bg-blue-600/20 backdrop-blur-3xl border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                                    <ShieldCheck className="w-10 h-10" />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-4">
                                        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                                        <p className="text-[12px] font-black text-emerald-500 uppercase tracking-[0.4em] leading-none">Terverifikasi</p>
                                    </div>
                                    <p className="text-white font-black text-3xl tracking-tighter leading-none uppercase italic">{student.full_name}</p>
                                </div>
                            </div>
                        </div>

                        <div className="px-14 py-6 rounded-[2.2rem] bg-white/[0.02] border border-white/5 text-slate-700 font-black text-[10px] tracking-[0.8em] uppercase shadow-2xl">
                            Sistem Monitoring PKL • MentorX
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
