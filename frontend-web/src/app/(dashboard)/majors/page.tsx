'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
    Edit,
    Trash2,
    GraduationCap,
    X,
    FolderPlus,
    AlignLeft,
    Search,
    ChevronRight,
    Zap,
    LayoutGrid,
} from 'lucide-react';

interface Major {
    id: number;
    name: string;
    description: string;
}

export default function MajorsPage() {
    const [majors, setMajors] = useState<Major[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState<'create' | 'edit'>('create');
    const [form, setForm] = useState({ id: 0, name: '', description: '' });
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/guru/majors');
            setMajors(res.data.data || []);
        } catch (err) {
            console.error('Failed to fetch majors', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (modalType === 'create') {
                await api.post('/guru/majors', form);
                toast.success('Program keahlian baru berhasil diinisialisasi');
            } else {
                await api.put(`/guru/majors/${form.id}`, form);
                toast.success('Perubahan program keahlian berhasil diotorisasi');
            }
            setShowModal(false);
            fetchData();
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast.error(err.response?.data?.error || 'Sinkronisasi data cluster gagal');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Hapus program keahlian ini? Tindakan ini tidak dapat dibatalkan.')) return;
        try {
            await api.delete(`/guru/majors/${id}`);
            toast.success('Record program keahlian berhasil dibersihkan');
            fetchData();
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast.error(err.response?.data?.error || 'Gagal menghapus data cluster');
        }
    };

    const filteredMajors = majors.filter(m =>
        m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalPages = Math.ceil(filteredMajors.length / itemsPerPage);
    const paginatedMajors = filteredMajors.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
                    <h1 className="text-5xl font-black text-white tracking-tight leading-tight">Kompentensi Keahlian<br /><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic px-2 -ml-2">Jurusan</span></h1>
                    <p className="text-slate-400 mt-4 text-lg font-medium max-w-xl">
                        Kelola program praktik kerja lapangan secara Online.
                    </p>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="bg-[#0A1029]/60 backdrop-blur-xl border border-white/5 p-2 rounded-[2rem] flex items-center gap-2 shadow-2xl">
                        <div className="relative">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-700 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Cari jurusan..."
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                className="bg-[#050C2E] border border-white/5 rounded-[1.5rem] py-4 pl-14 pr-6 text-white text-sm font-black focus:ring-2 focus:ring-indigo-600/50 outline-none w-full md:w-64 transition-all placeholder:text-slate-800"
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            setModalType('create');
                            setForm({ id: 0, name: '', description: '' });
                            setShowModal(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl shadow-indigo-600/30 flex items-center gap-4 group active:scale-95"
                    >
                        <FolderPlus className="w-5 h-5 group-hover:rotate-12 transition-transform" /> Tambah Jurusan
                    </button>
                </div>
            </div>

            {/* Content View */}
            <div className="min-h-[600px]">
                {loading ? (
                    <div className="col-span-full py-32 text-center">
                        <div className="relative inline-block">
                            <div className="w-20 h-20 rounded-full border-4 border-indigo-600/20 border-t-indigo-600 animate-spin" />
                            <LayoutGrid className="w-8 h-8 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                        </div>
                        <p className="text-slate-500 mt-8 font-black text-xs uppercase tracking-[0.3em]">Querying Cluster Data...</p>
                    </div>
                ) : filteredMajors.length === 0 ? (
                    <div className="col-span-full py-40 text-center bg-white/[0.02] rounded-[4rem] border-2 border-dashed border-white/5 animate-in zoom-in-95 duration-700">
                        <div className="w-24 h-24 rounded-[3rem] bg-white/5 flex items-center justify-center mx-auto mb-10 border border-white/5">
                            <GraduationCap className="w-12 h-12 text-slate-800" />
                        </div>
                        <h3 className="text-slate-400 font-black text-2xl tracking-tight leading-tight uppercase">Database Kosong</h3>
                        <p className="text-slate-600 mt-3 font-medium italic text-lg text-balance px-10">
                            {searchQuery ? `Hasil pencarian untuk "${searchQuery}" tidak ditemukan.` : 'Mulailah dengan merumuskan program kompetensi keahlian pertama Anda.'}
                        </p>
                        {searchQuery && (
                            <button onClick={() => { setSearchQuery(''); setCurrentPage(1); }} className="mt-8 text-indigo-400 font-black text-xs uppercase tracking-widest hover:text-white transition-colors">
                                Reset Pencarian
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {paginatedMajors.map((major) => (
                            <div
                                key={`${major.id}-${currentPage}`}
                                className="bg-[#0A1029]/60 backdrop-blur-2xl border border-white/10 p-10 rounded-[3rem] group hover:bg-white/[0.04] hover:border-indigo-500/30 transition-all duration-700 relative overflow-hidden shadow-2xl animate-in fade-in duration-1000"
                            >
                                <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-600/5 blur-[80px] group-hover:bg-indigo-600/10 transition-all rounded-full" />

                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="flex items-start justify-between mb-10">
                                        <div className="w-16 h-16 rounded-[1.8rem] bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-6 transition-all duration-500 shadow-xl group-hover:shadow-indigo-600/30">
                                            <GraduationCap className="w-8 h-8" />
                                        </div>
                                        <div className="flex gap-3 translate-x-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
                                            <button
                                                onClick={() => { setModalType('edit'); setForm(major); setShowModal(true); }}
                                                className="w-12 h-12 rounded-2xl bg-[#050C2E] border border-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-indigo-600 transition-all shadow-xl hover-lift"
                                            >
                                                <Edit size={20} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(major.id)}
                                                className="w-12 h-12 rounded-2xl bg-[#050C2E] border border-white/5 flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all hover-lift"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-black text-white mb-4 tracking-tight leading-none uppercase group-hover:text-indigo-400 transition-colors">{major.name}</h3>
                                    <p className="text-slate-500 text-sm font-medium leading-relaxed italic line-clamp-3 mb-10 group-hover:text-slate-400 transition-colors">
                                        &quot;{major.description || 'Analisis dan pemantauan performa progresif siswa PKL dalam cluster ini.'}&quot;
                                    </p>

                                    <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">CID: {major.id.toString().padStart(4, '0')}</span>
                                        </div>
                                        <Zap className="w-5 h-5 text-white/[0.02] group-hover:text-indigo-600 transition-colors" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Pagination Hub - Simple & Clean Design */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-10 pt-16 animate-in fade-in duration-1000">
                    <button
                        onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            setCurrentPage(prev => Math.max(1, prev - 1));
                        }}
                        disabled={currentPage === 1}
                        className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-indigo-600 transition-all disabled:opacity-5 disabled:cursor-not-allowed group active:scale-90"
                    >
                        <ChevronRight className="w-6 h-6 rotate-180" />
                    </button>

                    <div className="flex items-center text-lg font-black italic text-white min-w-[3rem] justify-center tracking-tighter">
                        {currentPage}
                    </div>

                    <button
                        onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            setCurrentPage(prev => Math.min(totalPages, prev + 1));
                        }}
                        disabled={currentPage === totalPages}
                        className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-indigo-600 transition-all disabled:opacity-5 disabled:cursor-not-allowed group active:scale-90"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                </div>
            )}

            {/* Modal & Form Logic */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-3xl animate-in fade-in duration-500 overflow-y-auto pt-24 pb-12">
                    <div className="max-w-xl w-full p-10 sm:p-14 relative border border-white/10 bg-[#0A1029]/80 shadow-[0_40px_100px_rgba(0,0,0,0.8)] rounded-[3rem] sm:rounded-[4.5rem] animate-in zoom-in-95 duration-500 overflow-hidden">

                        {/* Background Accents */}
                        <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-600/10 blur-[80px] rounded-full pointer-events-none" />
                        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-600/10 blur-[80px] rounded-full pointer-events-none" />

                        <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 sm:top-12 sm:right-12 text-slate-500 hover:text-white hover:rotate-90 transition-all duration-300 bg-white/5 p-3 rounded-2xl z-20 group">
                            <X className="w-6 h-6 sm:w-8 sm:h-8 group-hover:scale-110" />
                        </button>

                        <div className="relative z-10 mb-14 text-center">
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2rem] bg-gradient-to-br from-indigo-600 to-blue-700 text-white shadow-2xl shadow-indigo-600/20 mb-6 rotate-6 flex-shrink-0">
                                <GraduationCap className="w-10 h-10" />
                            </div>
                            <h3 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">Definisi Cluster</h3>
                            <div className="flex items-center justify-center gap-3 mt-4">
                                <div className="h-px w-8 bg-indigo-500/30" />
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] italic">Standardisasi Program Keahlian</p>
                                <div className="h-px w-8 bg-indigo-500/30" />
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="relative z-10 space-y-10">
                            <div className="space-y-4 group">
                                <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-indigo-500 transition-colors leading-none">Nomenklatur Program</label>
                                <div className="relative">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <GraduationCap className="text-slate-800 w-5 h-5 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white text-base font-black focus:bg-white/[0.04] focus:border-indigo-600/30 focus:ring-4 focus:ring-indigo-600/10 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                        placeholder="KONFIGURASI PROGRAM KEAHLIAN..."
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 group">
                                <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-indigo-500 transition-colors leading-none">Visi & Kompetensi</label>
                                <div className="relative">
                                    <div className="absolute left-6 top-7 pointer-events-none">
                                        <AlignLeft className="text-slate-800 w-5 h-5 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <textarea
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-[2.5rem] py-7 pl-16 pr-8 text-white text-base font-bold focus:bg-white/[0.04] focus:border-indigo-600/30 focus:ring-4 focus:ring-indigo-600/10 outline-none min-h-[200px] transition-all placeholder:text-slate-600 shadow-inner resize-none leading-relaxed scrollbar-hide"
                                        placeholder="URAIKAN DESKRIPSI DAN OBJEKTIF KOMPETENSI..."
                                    />
                                </div>
                            </div>

                            <button type="submit" className="w-full py-8 mt-12 bg-gradient-to-r from-indigo-700 to-blue-800 hover:from-indigo-600 hover:to-blue-700 rounded-[2.5rem] font-black uppercase tracking-[0.5em] shadow-2xl shadow-indigo-600/40 hover:shadow-indigo-600/60 active:scale-[0.98] transition-all text-xs border-none text-white outline-none ring-4 ring-indigo-600/10">
                                {modalType === 'create' ? 'Otorisasi Inisialisasi Node' : 'Komit Perubahan Cluster'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
