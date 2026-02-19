'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
    Users,
    Trash2,
    Edit,
    Plus,
    Search,
    X,
    Mail,
    User,
    Hash,
    ChevronDown,
    Shield,
    AtSign,
    Filter,
    Zap,
    ChevronLeft,
    ChevronRight,
    Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Major {
    id: number;
    name: string;
}

interface Student {
    id: number;
    email: string;
    username?: string;
    full_name: string;
    major_id: number;
    major_name?: string;
    nis?: string;
}

export default function StudentsPage() {
    const router = useRouter();
    const [majors, setMajors] = useState<Major[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedMajor, setSelectedMajor] = useState<string>('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState<'create' | 'edit'>('create');

    // Form States
    const [form, setForm] = useState({
        id: 0,
        email: '',
        username: '',
        password: '',
        full_name: '',
        major_id: 0,
        nis: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [majorsRes, studentsRes] = await Promise.all([
                api.get('/guru/majors'),
                api.get(`/guru/students`)
            ]);
            setMajors(majorsRes.data.data || []);
            setStudents(studentsRes.data.data || []);
        } catch (err) {
            console.error('Failed to fetch data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Frontend validation for better UX
        if (modalType === 'create' && form.password.length < 6) {
            toast.error('Gagal: Password minimal harus 6 karakter');
            return;
        }

        try {
            if (modalType === 'create') {
                await api.post('/guru/students', form);
                toast.success('Entitas siswa baru berhasil diinisialisasi');
            } else {
                const { password, ...updateData } = form;
                await api.put(`/guru/students/${form.id}`, password ? form : updateData);
                toast.success('Konfigurasi data siswa berhasil diperbarui');
            }
            setShowModal(false);
            fetchData();
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            const errorMessage = err.response?.data?.error || '';

            if (errorMessage.includes("'Password' failed on the 'min' tag")) {
                toast.error('Otorisasi Gagal: Password harus berisi minimal 6 karakter');
            } else if (errorMessage.includes("Email sudah terdaftar")) {
                toast.error('Otorisasi Gagal: Email ini sudah digunakan dalam sistem');
            } else {
                toast.error(errorMessage || 'Terjadi gangguan pada sinkronisasi data');
            }
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Hapus akun siswa ini secara permanen? Opsi ini tidak dapat dibatalkan.')) return;
        try {
            await api.delete(`/guru/students/${id}`);
            toast.success('Pembersihan record siswa berhasil dilakukan');
            fetchData();
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast.error(err.response?.data?.error || 'Gagal menghapus entitas siswa');
        }
    };

    const filteredStudents = students.filter(s => {
        const matchesSearch = s.full_name.toLowerCase().includes(search.toLowerCase()) ||
            s.email.toLowerCase().includes(search.toLowerCase()) ||
            s.nis?.toLowerCase().includes(search.toLowerCase());
        const matchesMajor = selectedMajor ? s.major_id.toString() === selectedMajor : true;
        return matchesSearch && matchesMajor;
    });

    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
    const paginatedStudents = filteredStudents.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, selectedMajor]);

    return (
        <>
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
                        <h1 className="text-5xl font-black text-white tracking-tight leading-tight">Pengelolaan Data<br /><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic px-2 -ml-2">Siswa</span></h1>
                        <p className="text-slate-400 mt-4 text-lg font-medium max-w-xl">
                            Kelola direktori siswa aktif dan administrasi program bimbingan industri secara terpusat.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setModalType('create');
                            setForm({ id: 0, email: '', username: '', password: '', full_name: '', major_id: 0, nis: '' });
                            setShowModal(true);
                        }}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl shadow-blue-600/30 flex items-center gap-4 group active:scale-95 whitespace-nowrap"
                    >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" /> Tambah Siswa Baru
                    </button>
                </div>

                {/* Filter Hub */}
                <div className="bg-[#0A1029]/60 backdrop-blur-2xl border border-white/5 p-3 rounded-[2.5rem] flex flex-col md:flex-row gap-4 shadow-2xl">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari nama, email, atau NIS siswa..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-[#050C2E] border border-white/5 rounded-[1.8rem] py-5 pl-16 pr-8 text-white text-sm font-black focus:ring-4 focus:ring-blue-600/20 outline-none transition-all placeholder:text-slate-800"
                        />
                    </div>
                    <div className="w-full md:w-80 relative group">
                        <Filter className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700 w-4 h-4 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
                        <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-700 w-4 h-4 pointer-events-none" />
                        <select
                            value={selectedMajor}
                            onChange={(e) => setSelectedMajor(e.target.value)}
                            className="w-full bg-[#050C2E] border border-white/5 rounded-[1.8rem] py-5 pl-14 pr-12 text-white text-xs font-black uppercase tracking-widest focus:ring-4 focus:ring-blue-600/20 outline-none appearance-none cursor-pointer transition-all"
                        >
                            <option value="" className="bg-[#0A1029]">Semua Jurusan</option>
                            {majors.map(m => (
                                <option key={m.id} value={m.id} className="bg-[#0A1029]">{m.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Main Content View */}
                <div className="bg-[#0A1029]/40 backdrop-blur-3xl border border-white/10 rounded-[3.5rem] overflow-hidden shadow-2xl relative">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-50" />

                    {/* Pagination Controls - Moved to Top */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-12 py-6 bg-white/[0.02] border-b border-white/5">
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                                Displaying {paginatedStudents.length} of {filteredStudents.length} Entities
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="w-10 h-10 rounded-xl bg-[#050C2E] border border-white/10 flex items-center justify-center text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <div className="flex items-center gap-2">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={cn(
                                                "w-10 h-10 rounded-xl font-black text-[10px] transition-all border",
                                                currentPage === page
                                                    ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20"
                                                    : "bg-[#050C2E] border-white/10 text-slate-500 hover:text-white"
                                            )}
                                        >
                                            {page}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="w-10 h-10 rounded-xl bg-[#050C2E] border border-white/10 flex items-center justify-center text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/[0.02]">
                                    <th className="px-12 py-8 text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">Identitas Pendidik</th>
                                    <th className="px-8 py-8 text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">Kompetensi Keahlian</th>
                                    <th className="px-8 py-8 text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">Account Authentication</th>
                                    <th className="px-12 py-8 text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">Opsi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.05]">
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className="px-12 py-32 text-center">
                                            <div className="relative inline-block">
                                                <div className="w-20 h-20 rounded-full border-4 border-blue-600/20 border-t-blue-600 animate-spin" />
                                                <Users className="w-8 h-8 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                                            </div>
                                            <p className="text-slate-500 mt-8 font-black text-xs uppercase tracking-[0.3em]">Synchronizing Records...</p>
                                        </td>
                                    </tr>
                                ) : paginatedStudents.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-12 py-40 text-center">
                                            <div className="bg-white/[0.03] w-24 h-24 rounded-[3rem] flex items-center justify-center mx-auto mb-10 border border-white/5 shadow-inner">
                                                <User className="w-10 h-10 text-slate-800" />
                                            </div>
                                            <h3 className="text-slate-400 font-black text-2xl tracking-tight uppercase">Database Kosong</h3>
                                            <p className="text-slate-600 mt-2 font-medium italic text-lg px-20">
                                                {search ? `Pencarian "${search}" tidak ditemukan dalam sistem.` : 'Belum ada siswa yang terregistrasi dalam modul manajemen ini.'}
                                            </p>
                                        </td>
                                    </tr>
                                ) : paginatedStudents.map((student, idx) => (
                                    <tr key={student.id} className="hover:bg-white/[0.04] transition-all group animate-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${idx * 50}ms` }}>
                                        <td className="px-12 py-8">
                                            <div className="flex items-center gap-6">
                                                <div className="relative">
                                                    <div className="w-16 h-16 rounded-[1.8rem] bg-gradient-to-br from-blue-600/10 to-indigo-600/20 flex items-center justify-center text-blue-400 font-black text-2xl border border-blue-500/10 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 shadow-xl">
                                                        {student.full_name?.charAt(0)}
                                                    </div>
                                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#050C2E] rounded-full flex items-center justify-center border border-white/10">
                                                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-white font-black text-xl tracking-tight leading-none group-hover:text-blue-400 transition-colors uppercase">{student.full_name}</p>
                                                    <div className="flex items-center gap-3 mt-3">
                                                        <div className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 flex items-center gap-1.5">
                                                            <Hash className="w-3 h-3 text-slate-700" />
                                                            <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{student.nis || 'NO NIS'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-8">
                                            <div className="inline-flex items-center px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-blue-600/10 text-blue-400 border border-blue-500/10 shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                                {student.major_name || 'UNDEFINED CLUSTER'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-8">
                                            <div className="flex flex-col gap-3">
                                                <div className="flex items-center gap-3 text-slate-500 text-xs font-bold bg-white/5 py-1.5 px-3 rounded-xl border border-white/5 w-fit">
                                                    <AtSign className="w-3.5 h-3.5 text-slate-700" /> {student.username || '---'}
                                                </div>
                                                <div className="flex items-center gap-3 text-slate-500 text-xs font-bold hover:text-white transition-colors cursor-default">
                                                    <Mail className="w-3.5 h-3.5 text-slate-700" /> {student.email}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-12 py-8 text-right">
                                            <div className="flex items-center justify-end gap-3 translate-x-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                                                <button
                                                    onClick={() => router.push(`/students/${student.id}`)}
                                                    className="w-12 h-12 rounded-[1.2rem] bg-gradient-to-br from-emerald-600/20 to-teal-600/20 border border-emerald-500/20 flex items-center justify-center text-emerald-400 hover:text-white hover:from-emerald-600 hover:to-teal-600 transition-all shadow-xl group/btn hover-lift"
                                                >
                                                    <Eye className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setModalType('edit');
                                                        setForm({ ...student, password: '', nis: student.nis || '', username: student.username || '' });
                                                        setShowModal(true);
                                                    }}
                                                    className="w-12 h-12 rounded-[1.2rem] bg-[#050C2E] border border-white/10 flex items-center justify-center text-slate-500 hover:text-white hover:bg-blue-600 transition-all shadow-xl group/btn hover-lift"
                                                >
                                                    <Edit className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(student.id)}
                                                    className="w-12 h-12 rounded-[1.2rem] bg-[#050C2E] border border-white/10 flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all hover-lift"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer Tag - Removed as requested */}
                <div className="pt-20 text-center animate-in fade-in duration-1000">
                    <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.5em] flex items-center justify-center gap-4 text-balance">
                        <Zap className="w-3 h-3 text-blue-500" />
                    </p>
                </div>
            </div>

            {/* Student Modal - Fixed Positioning outside main container */}
            {showModal && (
                <div className="fixed inset-0 z-[150] flex items-start justify-center p-4 bg-black/90 backdrop-blur-3xl animate-in fade-in duration-500 overflow-y-auto pt-20 pb-10">
                    <div className="max-w-2xl w-full p-10 md:p-14 relative border border-white/10 bg-[#0A1029]/80 shadow-[0_40px_100px_rgba(0,0,0,0.8)] rounded-[3.5rem] md:rounded-[4.5rem] animate-in zoom-in-95 duration-500 overflow-hidden">
                        {/* Design Elements */}
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/10 blur-[80px] rounded-full pointer-events-none" />
                        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-600/10 blur-[80px] rounded-full pointer-events-none" />

                        <button onClick={() => setShowModal(false)} className="absolute top-8 md:top-12 right-8 md:right-12 text-slate-500 hover:text-white hover:rotate-90 transition-all duration-300 bg-white/5 p-3 rounded-2xl z-20 group">
                            <X className="w-6 h-6 md:w-8 md:h-8 group-hover:scale-110" />
                        </button>

                        <div className="relative z-10 mb-14">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 rounded-[1.8rem] bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-2xl shadow-blue-600/20 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                                    <Zap className="w-8 h-8 fill-white/20" />
                                </div>
                                <div>
                                    <h3 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">
                                        {modalType === 'create' ? 'Inisialisasi' : 'Resinkronisasi'}
                                    </h3>
                                    <div className="flex items-center gap-3 mt-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] italic">Registrasi Entitas Siswa</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="relative z-10 space-y-10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-4 group">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-blue-500 transition-colors leading-none">Nomenklatur Lengkap</label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                            <User className="text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                        </div>
                                        <input
                                            type="text"
                                            value={form.full_name}
                                            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white text-base font-black focus:bg-white/[0.04] focus:border-blue-600/30 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                            placeholder="NAMA LENGKAP PADA SISTEM..."
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4 group">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-blue-500 transition-colors leading-none">Nomor Induk (NIS)</label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                            <Hash className="text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                        </div>
                                        <input
                                            type="text"
                                            value={form.nis}
                                            onChange={(e) => setForm({ ...form, nis: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white text-base font-black focus:bg-white/[0.04] focus:border-blue-600/30 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                            placeholder="NIS: 212210..."
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 group">
                                <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-blue-500 transition-colors leading-none">Email Kredensial</label>
                                <div className="relative">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <Mail className="text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                    </div>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white text-base font-black focus:bg-white/[0.04] focus:border-blue-600/30 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                        placeholder="ALAMAT@EMAIL.SCH.ID"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-4 group">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-blue-500 transition-colors leading-none">Username ID</label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                            <AtSign className="text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                        </div>
                                        <input
                                            type="text"
                                            value={form.username}
                                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white text-base font-black focus:bg-white/[0.04] focus:border-blue-600/30 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                            placeholder="ID_SISTEM_UNIK"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4 group">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-blue-500 transition-colors leading-none">
                                        {modalType === 'create' ? 'Security Password' : 'New Security Key'}
                                    </label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                            <Shield className="text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                        </div>
                                        <input
                                            type="password"
                                            value={form.password}
                                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white text-base font-black focus:bg-white/[0.04] focus:border-blue-600/30 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                            placeholder="••••••••"
                                            required={modalType === 'create'}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 group">
                                <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] ml-2 group-focus-within:text-blue-500 transition-colors leading-none">Penempatan Cluster Jurusan</label>
                                <div className="relative">
                                    <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <ChevronDown className="text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                    </div>
                                    <select
                                        value={form.major_id}
                                        onChange={(e) => setForm({ ...form, major_id: parseInt(e.target.value) })}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] py-6 px-10 text-white text-base font-black focus:bg-white/[0.04] focus:border-blue-600/30 focus:ring-4 focus:ring-blue-600/10 outline-none appearance-none cursor-pointer transition-all shadow-inner"
                                        required
                                    >
                                        <option value={0} className="bg-[#0A1029] text-slate-600 font-bold uppercase tracking-widest text-[10px]">-- PILIH AREA PENEMPATAN --</option>
                                        {majors.map(m => (
                                            <option key={m.id} value={m.id} className="bg-[#0A1029] text-white font-black uppercase text-xs tracking-widest">{m.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button type="submit" className="w-full py-8 mt-12 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 rounded-[2.5rem] font-black uppercase tracking-[0.5em] shadow-2xl shadow-blue-600/40 hover:shadow-blue-500/50 active:scale-[0.98] transition-all text-xs border-none text-white outline-none ring-4 ring-blue-600/10">
                                {modalType === 'create' ? 'Otorisasi Registrasi Node' : 'Komit Perubahan Sistem'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

        </>
    );
}
