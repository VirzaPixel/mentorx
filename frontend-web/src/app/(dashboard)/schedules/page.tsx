'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
    Calendar,
    Clock,
    Plus,
    Edit,
    Trash2,
    Save,
    X,
    ChevronRight,
    Search,
    Filter,
    Activity,
    BookOpen,
    Zap,
    Loader2,
} from 'lucide-react';

interface ScheduleDay {
    id?: number;
    day_name: string;
    date: string;
    work_start_time: string;
    work_end_time: string;
    break_start_time: string;
    break_end_time: string;
    activity: string;
}

interface Schedule {
    id: number;
    major_id: number;
    title: string;
    start_date: string;
    end_date: string;
    description: string;
    major?: { id: number; name: string };
    days: ScheduleDay[];
}

const DEFAULT_DAYS = [
    { day_name: 'Senin', work_start_time: '07:30', work_end_time: '15:30', break_start_time: '12:00', break_end_time: '12:45' },
    { day_name: 'Selasa', work_start_time: '07:30', work_end_time: '15:30', break_start_time: '12:00', break_end_time: '12:45' },
    { day_name: 'Rabu', work_start_time: '07:30', work_end_time: '15:30', break_start_time: '12:00', break_end_time: '12:45' },
    { day_name: 'Kamis', work_start_time: '07:30', work_end_time: '15:30', break_start_time: '12:00', break_end_time: '12:45' },
    { day_name: 'Jumat', work_start_time: '07:30', work_end_time: '15:30', break_start_time: '12:00', break_end_time: '12:45' },
];

export default function SchedulesPage() {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [majors, setMajors] = useState<{ id: number; name: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedMajorFilter, setSelectedMajorFilter] = useState<string>('');

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState<'create' | 'edit'>('create');
    const [submitting, setSubmitting] = useState(false);
    const [currentScheduleId, setCurrentScheduleId] = useState<number | null>(null);

    // Form State
    const [form, setForm] = useState({
        major_id: 0,
        title: '',
        start_date: '',
        end_date: '',
        description: '',
        days: DEFAULT_DAYS.map(d => ({ ...d, date: '', activity: '' }))
    });

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [schedRes, majorRes] = await Promise.all([
                api.get('/schedules'),
                api.get('/guru/majors')
            ]);
            setSchedules(schedRes.data.data || []);
            setMajors(majorRes.data.data || []);
        } catch (err) {
            console.error('Failed to fetch schedules', err);
            toast.error('Gagal sinkronisasi data jadwal');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    const resetForm = () => {
        setForm({
            major_id: 0,
            title: '',
            start_date: '',
            end_date: '',
            description: '',
            days: DEFAULT_DAYS.map(d => ({ ...d, date: '', activity: '' }))
        });
        setCurrentScheduleId(null);
    };

    const handleOpenCreate = () => {
        setModalType('create');
        resetForm();
        setShowModal(true);
    };

    const handleOpenEdit = (sched: Schedule) => {
        setModalType('edit');
        setCurrentScheduleId(sched.id);

        // Format dates for input type="date"
        const formattedStartDate = sched.start_date.split('T')[0];
        const formattedEndDate = sched.end_date.split('T')[0];

        setForm({
            major_id: sched.major_id,
            title: sched.title,
            start_date: formattedStartDate,
            end_date: formattedEndDate,
            description: sched.description || '',
            days: sched.days.map(d => ({
                day_name: d.day_name,
                date: d.date.split('T')[0],
                work_start_time: d.work_start_time,
                work_end_time: d.work_end_time,
                break_start_time: d.break_start_time,
                break_end_time: d.break_end_time,
                activity: d.activity
            }))
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Apakah hapus protokol jadwal ini secara permanen?')) return;

        try {
            await api.delete(`/guru/schedules/${id}`);
            toast.success('Entri jadwal berhasil dimusnahkan');
            fetchInitialData();
        } catch (err) { // eslint-disable-line @typescript-eslint/no-unused-vars
            toast.error('Gagal menghapus data jadwal');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (form.major_id === 0) {
            toast.error('Pilih cluster jurusan terlebih dahulu');
            return;
        }

        if (form.days.some(d => !d.date)) {
            toast.error('Seluruh tanggal harian harus ditentukan');
            return;
        }

        setSubmitting(true);
        try {
            if (modalType === 'create') {
                await api.post('/guru/schedules', form);
                toast.success('Protokol jadwal baru berhasil diinisialisasi');
            } else {
                await api.put(`/guru/schedules/${currentScheduleId}`, form);
                toast.success('Konfigurasi jadwal berhasil diperbarui');
            }
            setShowModal(false);
            fetchInitialData();
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast.error(err.response?.data?.error || 'Kegagalan dalam pemrosesan data');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredSchedules = schedules.filter(s => {
        const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase());
        const matchesMajor = selectedMajorFilter ? s.major_id === parseInt(selectedMajorFilter) : true;
        return matchesSearch && matchesMajor;
    });

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">

            {/* Header Hub */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="px-4 py-1.5 rounded-full bg-indigo-600 text-[10px] font-black uppercase tracking-[0.3em] text-white">
                            Teacher
                        </div>
                        <div className="h-0.5 w-12 bg-white/10" />
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tight leading-tight">
                        Pengelolaan Data<br />
                        <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-500 italic px-2 -ml-2 select-none">Jadwal PKL</span>
                    </h1>
                    <p className="text-slate-500 mt-4 text-lg font-medium max-w-2xl leading-relaxed">
                        Konfigurasi rutinitas operasional siswa, definisikan jam kerja, durasi istirahat, dan objektif aktivitas harian secara tersentralisasi.
                    </p>
                </div>

                <div className="flex flex-col md:flex-row items-stretch gap-6">
                    <button
                        onClick={handleOpenCreate}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-6 rounded-[2.5rem] font-black uppercase tracking-[0.3em] text-xs shadow-2xl shadow-indigo-600/30 flex items-center justify-center gap-4 transition-all active:scale-95 group"
                    >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                        <span>Inisialisasi</span>
                    </button>
                </div>
            </div>

            {/* Strategy Hub (Filters) */}
            <div className="bg-[#0A1029]/80 backdrop-blur-3xl border border-white/10 p-4 rounded-[3rem] shadow-2xl flex flex-col md:flex-row gap-4">
                <div className="w-full md:w-64 relative group">
                    <Filter className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800 w-4 h-4 group-focus-within:text-indigo-500 transition-colors pointer-events-none" />
                    <select
                        value={selectedMajorFilter}
                        onChange={(e) => setSelectedMajorFilter(e.target.value)}
                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-[10px] font-black uppercase tracking-[0.2em] focus:bg-white/[0.04] outline-none appearance-none cursor-pointer text-white"
                    >
                        <option value="" className="bg-[#0A1029]">Semua Cluster</option>
                        {majors.map(m => (
                            <option key={m.id} value={m.id} className="bg-[#0A1029]">{m.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex-1 relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800 w-5 h-5 group-focus-within:text-indigo-500 transition-colors pointer-events-none" />
                    <input
                        type="text"
                        placeholder="Identifikasi protokol berdasarkan judul..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white text-sm font-bold focus:bg-white/[0.04] outline-none transition-all placeholder:text-slate-800"
                    />
                </div>
            </div>

            {/* Schedules Grid */}
            {loading ? (
                <div className="py-44 flex flex-col items-center justify-center">
                    <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-8" />
                    <p className="text-slate-600 font-black text-xs uppercase tracking-[0.4em]">Decrypting Schedule Nodes...</p>
                </div>
            ) : filteredSchedules.length === 0 ? (
                <div className="py-44 flex flex-col items-center justify-center bg-[#0A1029]/20 rounded-[5rem] border-4 border-dashed border-white/[0.02]">
                    <Activity className="w-20 h-20 text-slate-800 mb-8" />
                    <h3 className="text-slate-600 font-black text-2xl uppercase tracking-tighter">Database Ledger Empty</h3>
                    <p className="text-slate-800 mt-4 text-center max-w-sm font-medium italic">Sistem belum mendeteksi adanya protokol jadwal yang terdaftar untuk filter ini.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-12">
                    {filteredSchedules.map((sched, idx) => (
                        <div
                            key={sched.id}
                            className="group bg-[#0A1029]/60 backdrop-blur-3xl border border-white/10 rounded-[4rem] p-10 lg:p-14 hover:bg-white/[0.02] transition-all duration-700 relative overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-bottom-8"
                            style={{ animationDelay: `${idx * 100}ms` }}
                        >
                            <div className="flex flex-col gap-10">
                                {/* Top: Header Actions */}
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4">
                                            <div className="px-4 py-1 rounded-full bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-[0.3em]">
                                                Active Schedule
                                            </div>
                                            <span className="text-[10px] text-slate-700 font-black uppercase tracking-widest italic"></span>
                                        </div>
                                        <h3 className="text-4xl font-black text-white tracking-tighter uppercase leading-none group-hover:text-indigo-400 transition-colors">
                                            {sched.title}
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-6 text-slate-500 text-[10px] font-black uppercase tracking-widest pt-2">
                                            <div className="flex items-center gap-2 bg-indigo-600/5 px-3 py-1.5 rounded-lg border border-indigo-500/10 text-indigo-500">
                                                <BookOpen className="w-3.5 h-3.5" /> {sched.major?.name || 'UNLISTED'}
                                            </div>
                                            <div className="flex items-center gap-2 bg-emerald-600/5 px-3 py-1.5 rounded-lg border border-emerald-500/10 text-emerald-500">
                                                <Calendar className="w-3.5 h-3.5" /> {new Date(sched.start_date).toLocaleDateString()} - {new Date(sched.end_date).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => handleOpenEdit(sched)}
                                            className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-slate-600 hover:text-white hover:bg-blue-600 hover:border-blue-500 transition-all active:scale-90"
                                        >
                                            <Edit className="w-6 h-6" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(sched.id)}
                                            className="w-14 h-14 rounded-2xl bg-red-500/5 border border-red-500/10 flex items-center justify-center text-red-500/40 hover:text-red-400 hover:bg-red-500/10 transition-all active:scale-90"
                                        >
                                            <Trash2 className="w-6 h-6" />
                                        </button>
                                    </div>
                                </div>

                                {/* Middle: Description Area */}
                                {sched.description && (
                                    <div className="p-8 bg-white/[0.01] rounded-[2.5rem] border border-white/5 italic text-slate-500 font-medium">
                                        &quot;{sched.description}&quot;
                                    </div>
                                )}

                                {/* Bottom: Scrolling Day Matrix */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Operational Daily Nodes</h4>
                                        <div className="text-[9px] text-slate-800 font-black uppercase tracking-widest">Scroll Horizontal →</div>
                                    </div>

                                    <div className="flex gap-6 overflow-x-auto pb-6 custom-scrollbar snap-x snap-mandatory pr-10">
                                        {sched.days?.map((day, dIdx) => (
                                            <div
                                                key={dIdx}
                                                className="min-w-[320px] md:min-w-[380px] snap-start bg-[#050C2E]/60 border border-white/10 rounded-[3rem] p-8 space-y-6 hover:border-indigo-500/40 transition-all relative group/day"
                                            >
                                                <div className="absolute top-4 right-6 text-[10px] text-indigo-500 font-black opacity-30 group-hover/day:opacity-100 transition-opacity italic self-end">
                                                    NODE-0{dIdx + 1}
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-2xl font-black text-white uppercase tracking-tighter">{day.day_name}</p>
                                                    <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">{day.date ? new Date(day.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</p>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/5">
                                                        <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest mb-2">Shift</p>
                                                        <p className="text-xs font-black text-emerald-400 flex items-center gap-2">
                                                            <Clock className="w-3.5 h-3.5" /> {day.work_start_time} - {day.work_end_time}
                                                        </p>
                                                    </div>
                                                    <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/5">
                                                        <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest mb-2">Break</p>
                                                        <p className="text-xs font-black text-amber-500 flex items-center gap-2">
                                                            <Zap className="w-3.5 h-3.5" /> {day.break_start_time} - {day.break_end_time}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="bg-indigo-600/5 border border-indigo-500/10 p-5 rounded-3xl min-h-[80px]">
                                                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3 leading-none">Primary Mission</p>
                                                    <p className="text-white text-xs font-bold leading-relaxed line-clamp-2">
                                                        {day.activity || 'Tiada instruksi aktivitas spesifik...'}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Protocol */}
            {showModal && (
                <div className="fixed inset-0 z-[150] flex items-start justify-center p-4 bg-black/95 backdrop-blur-3xl animate-in fade-in duration-500 overflow-y-auto pt-20 pb-10">
                    <div className="max-w-4xl w-full p-10 md:p-14 relative border border-white/10 bg-[#0A1029]/80 shadow-[0_40px_100px_rgba(0,0,0,0.8)] rounded-[3.5rem] md:rounded-[4.5rem] animate-in zoom-in-95 duration-500 overflow-hidden">

                        {/* Background Accents */}
                        <div className="absolute -top-24 -right-24 w-80 h-80 bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />
                        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

                        <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 text-slate-500 hover:text-white hover:rotate-90 transition-all duration-300 bg-white/5 p-4 rounded-2xl z-20 group">
                            <X className="w-8 h-8 group-hover:scale-110" />
                        </button>

                        <div className="relative z-10 mb-14">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 rounded-[1.8rem] bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-2xl rotate-3">
                                    <Calendar className="w-8 h-8 fill-white/20" />
                                </div>
                                <div>
                                    <h3 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">
                                        {modalType === 'create' ? 'Inisialisasi Protokol' : 'Rekonfigurasi Jadwal'}
                                    </h3>
                                    <div className="flex items-center gap-3 mt-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] italic">Schedule Governance Node</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="relative z-10 space-y-12">
                            {/* Section 1: Core Definitions */}
                            <div className="space-y-8">
                                <div className="flex items-center gap-4 border-b border-white/5 pb-4">
                                    <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
                                    <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">Core Parameters</h4>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4 group">
                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-indigo-500 transition-colors">Judul Protokol</label>
                                        <input
                                            type="text"
                                            value={form.title}
                                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 px-10 text-white text-base font-black focus:bg-white/[0.04] focus:border-indigo-600/30 outline-none transition-all placeholder:text-slate-800 shadow-inner"
                                            placeholder="CONTOH: MINGGU ORIENTASI TEKNIS..."
                                            required
                                        />
                                    </div>
                                    <div className="space-y-4 group">
                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-indigo-500 transition-colors">Target Cluster Jurusan</label>
                                        <div className="relative">
                                            <select
                                                value={form.major_id}
                                                onChange={(e) => setForm({ ...form, major_id: parseInt(e.target.value) })}
                                                className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 px-10 text-white text-base font-black focus:bg-white/[0.04] focus:border-indigo-600/30 outline-none appearance-none cursor-pointer shadow-inner pr-16"
                                                required
                                            >
                                                <option value={0} className="bg-[#0A1029] text-slate-600">-- PILIH JURUSAN --</option>
                                                {majors.map(m => (
                                                    <option key={m.id} value={m.id} className="bg-[#0A1029] text-white font-bold">{m.name}</option>
                                                ))}
                                            </select>
                                            <ChevronRight className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-500 rotate-90 pointer-events-none w-5 h-5" />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="group space-y-4">
                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2">Waktu Efektif (Mulai)</label>
                                        <input
                                            type="date"
                                            value={form.start_date}
                                            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 px-10 text-white text-base font-black focus:bg-white/[0.04] outline-none shadow-inner"
                                            required
                                        />
                                    </div>
                                    <div className="group space-y-4">
                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2">Waktu Efektif (Akhir)</label>
                                        <input
                                            type="date"
                                            value={form.end_date}
                                            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 px-10 text-white text-base font-black focus:bg-white/[0.04] outline-none shadow-inner"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4 group">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-indigo-500 transition-colors">Manifesto Deskripsi</label>
                                    <textarea
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-[2.5rem] py-7 px-10 text-white text-base font-bold focus:bg-white/[0.04] focus:border-indigo-600/30 outline-none min-h-[120px] shadow-inner resize-none scrollbar-hide"
                                        placeholder="OBJEKTIF CAPAIAN MINGGUAN..."
                                    />
                                </div>
                            </div>

                            {/* Section 2: Daily Matrix Protocols */}
                            <div className="space-y-8">
                                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                                        <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">Daily Matrix Protocol (Vertical Sequence)</h4>
                                    </div>
                                    <div className="text-[9px] text-slate-700 font-bold uppercase tracking-widest">5 Nodes Configured</div>
                                </div>

                                <div className="space-y-10">
                                    {form.days.map((day, idx) => (
                                        <div key={idx} className="bg-white/[0.01] border border-white/5 p-10 rounded-[3rem] space-y-8 shadow-inner relative overflow-hidden group/item hover:bg-white/[0.02] transition-all">
                                            <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600/20 group-hover/item:bg-indigo-600 transition-colors" />

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <span className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-black text-indigo-500 text-xs shadow-inner uppercase tracking-tighter italic">#{idx + 1}</span>
                                                    <h5 className="text-2xl font-black text-white uppercase tracking-tighter">{day.day_name}</h5>
                                                </div>
                                                <input
                                                    type="date"
                                                    value={day.date}
                                                    onChange={(e) => {
                                                        const newDays = [...form.days];
                                                        newDays[idx].date = e.target.value;
                                                        setForm({ ...form, days: newDays });
                                                    }}
                                                    className="bg-[#050C2E] border border-white/10 rounded-xl px-4 py-2 outline-none text-white text-[10px] font-black transition-all focus:border-indigo-500"
                                                    required
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                                <div className="space-y-3">
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Work Start</label>
                                                    <input
                                                        type="time"
                                                        value={day.work_start_time}
                                                        onChange={(e) => {
                                                            const newDays = [...form.days];
                                                            newDays[idx].work_start_time = e.target.value;
                                                            setForm({ ...form, days: newDays });
                                                        }}
                                                        className="w-full bg-[#050C2E] border border-white/5 rounded-xl py-4 px-4 text-white text-xs font-black shadow-inner focus:border-indigo-500/30 outline-none transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Work End</label>
                                                    <input
                                                        type="time"
                                                        value={day.work_end_time}
                                                        onChange={(e) => {
                                                            const newDays = [...form.days];
                                                            newDays[idx].work_end_time = e.target.value;
                                                            setForm({ ...form, days: newDays });
                                                        }}
                                                        className="w-full bg-[#050C2E] border border-white/5 rounded-xl py-4 px-4 text-white text-xs font-black shadow-inner focus:border-indigo-500/30 outline-none transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Break Start</label>
                                                    <input
                                                        type="time"
                                                        value={day.break_start_time}
                                                        onChange={(e) => {
                                                            const newDays = [...form.days];
                                                            newDays[idx].break_start_time = e.target.value;
                                                            setForm({ ...form, days: newDays });
                                                        }}
                                                        className="w-full bg-[#050C2E] border border-white/5 rounded-xl py-4 px-4 text-white text-xs font-black shadow-inner focus:border-indigo-500/30 outline-none transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Break End</label>
                                                    <input
                                                        type="time"
                                                        value={day.break_end_time}
                                                        onChange={(e) => {
                                                            const newDays = [...form.days];
                                                            newDays[idx].break_end_time = e.target.value;
                                                            setForm({ ...form, days: newDays });
                                                        }}
                                                        className="w-full bg-[#050C2E] border border-white/5 rounded-xl py-4 px-4 text-white text-xs font-black shadow-inner focus:border-indigo-500/30 outline-none transition-all"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <label className="text-[9px] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Activity Primary Mission</label>
                                                <textarea
                                                    value={day.activity}
                                                    onChange={(e) => {
                                                        const newDays = [...form.days];
                                                        newDays[idx].activity = e.target.value;
                                                        setForm({ ...form, days: newDays });
                                                    }}
                                                    className="w-full bg-[#050C2E] border border-white/5 rounded-2xl py-5 px-8 text-white text-xs font-bold shadow-inner placeholder:text-slate-900 outline-none transition-all focus:border-indigo-500/30 resize-none h-24"
                                                    placeholder="Deskripsikan misi harian..."
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-8 mt-6 bg-gradient-to-r from-indigo-600 to-blue-700 hover:from-indigo-500 hover:to-blue-600 rounded-[2.5rem] font-black uppercase tracking-[0.5em] shadow-2xl shadow-indigo-600/40 hover:shadow-indigo-600/60 active:scale-[0.98] transition-all text-sm border-none text-white outline-none flex items-center justify-center gap-6 disabled:opacity-50 ring-4 ring-indigo-600/10"
                            >
                                {submitting ? <Loader2 className="w-10 h-10 animate-spin text-white" /> : <Save className="w-8 h-8" />}
                                <span>{modalType === 'create' ? 'Inisialisasi Protokol Jadwal' : 'Terapkan Rekonfigurasi'}</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Footer Protocol */}
            <div className="pt-20 text-center">
                <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.5em] flex items-center justify-center gap-6">
                    <Zap className="w-3 h-3 text-indigo-500" />
                </p>
            </div>
        </div>
    );
}
