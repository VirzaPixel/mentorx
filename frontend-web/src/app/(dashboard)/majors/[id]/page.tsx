'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
    ArrowLeft,
    GraduationCap,
    Users,
    Mail,
    Hash,
    Eye,
    Calendar,
    TrendingUp,
} from 'lucide-react';

interface Student {
    id: number;
    email: string;
    username?: string;
    full_name: string;
    major_id: number;
    major_name?: string;
    nis?: string;
}

interface Major {
    id: number;
    name: string;
    description: string;
}

export default function MajorDetailPage() {
    const router = useRouter();
    const params = useParams();
    const majorId = params.id as string;

    const [major, setMajor] = useState<Major | null>(null);
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [majorRes, studentsRes] = await Promise.all([
                    api.get(`/guru/majors/${majorId}`),
                    api.get(`/guru/students`)
                ]);

                setMajor(majorRes.data.data);

                // Filter students by major_id
                const allStudents = studentsRes.data.data || [];
                const filteredStudents = allStudents.filter(
                    (s: Student) => s.major_id === parseInt(majorId)
                );
                setStudents(filteredStudents);
            } catch (err) {
                console.error('Failed to fetch data', err);
                toast.error('Gagal memuat data jurusan');
            } finally {
                setLoading(false);
            }
        };

        if (majorId) {
            fetchData();
        }
    }, [majorId]);

    const filteredStudents = students.filter(s =>
        s.full_name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.nis?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto py-32 text-center animate-fade-in">
                <div className="relative inline-block">
                    <div className="w-20 h-20 rounded-full border-4 border-indigo-600/20 border-t-indigo-600 animate-spin" />
                    <GraduationCap className="w-8 h-8 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <p className="text-slate-500 mt-8 font-black text-xs uppercase tracking-[0.3em]">Memuat Data Jurusan...</p>
            </div>
        );
    }

    if (!major) {
        return (
            <div className="max-w-7xl mx-auto py-32 text-center">
                <p className="text-slate-400">Jurusan tidak ditemukan</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20 animate-fade-in">
            {/* Back Button */}
            <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-smooth group"
            >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span>Kembali ke Daftar Jurusan</span>
            </button>

            {/* Major Header Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 border border-slate-700 shadow-xl hover-lift animate-fade-in-up stagger-1 relative overflow-hidden group">
                {/* Animated Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/5 via-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <GraduationCap className="w-8 h-8 text-indigo-400" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white gradient-text">{major.name}</h1>
                                <p className="text-sm text-slate-400 mt-1">Kompetensi Keahlian</p>
                            </div>
                        </div>

                        {/* Stats Badge */}
                        <div className="px-6 py-3 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                            <div className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-indigo-400" />
                                <span className="text-lg font-bold text-indigo-400">{students.length}</span>
                                <span className="text-sm text-slate-400">Siswa</span>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    {major.description && (
                        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50">
                            <p className="text-slate-300 leading-relaxed italic">
                                &quot;{major.description}&quot;
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700 shadow-xl animate-fade-in-up stagger-2">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Cari siswa berdasarkan nama, email, atau NIS..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl py-4 px-6 text-white text-sm font-medium focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-500"
                    />
                </div>
            </div>

            {/* Students List */}
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 shadow-xl hover-lift animate-fade-in-up stagger-3 relative overflow-hidden group">
                {/* Animated Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/5 to-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Users className="w-6 h-6 text-indigo-400" />
                            </div>
                            <span className="gradient-text">Daftar Siswa</span>
                        </h2>
                        <div className="px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                            <span className="text-sm font-semibold text-indigo-400">
                                Total: {filteredStudents.length} siswa
                            </span>
                        </div>
                    </div>

                    {filteredStudents.length === 0 ? (
                        <div className="text-center py-20 animate-scale-in">
                            <div className="w-20 h-20 rounded-2xl bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                                <Users className="w-10 h-10 text-slate-500" />
                            </div>
                            <p className="text-slate-400">
                                {search ? `Tidak ada siswa yang cocok dengan pencarian "${search}"` : 'Belum ada siswa terdaftar di jurusan ini'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredStudents.map((student, index) => (
                                <div
                                    key={student.id}
                                    className="bg-slate-900 rounded-xl p-6 border border-slate-700 hover:border-indigo-500/50 transition-smooth hover-lift animate-slide-in-right group/card"
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold text-lg group-hover/card:scale-110 transition-transform">
                                                {student.full_name?.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white group-hover/card:text-indigo-400 transition-colors">
                                                    {student.full_name}
                                                </h3>
                                                {student.nis && (
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Hash className="w-3 h-3 text-slate-500" />
                                                        <span className="text-xs text-slate-500 font-medium">{student.nis}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => router.push(`/students/${student.id}`)}
                                            className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-600/20 to-blue-600/20 border border-indigo-500/20 flex items-center justify-center text-indigo-400 hover:text-white hover:from-indigo-600 hover:to-blue-600 transition-all hover-lift opacity-0 group-hover/card:opacity-100"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-slate-400">
                                        <Mail className="w-4 h-4" />
                                        <span className="truncate">{student.email}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up stagger-4">
                <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-2xl p-6 border border-emerald-500/20 hover-lift">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">Total Siswa Aktif</p>
                            <p className="text-2xl font-bold text-white">{students.length}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-2xl p-6 border border-blue-500/20 hover-lift">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">Program Keahlian</p>
                            <p className="text-xl font-bold text-white truncate">{major.name}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl p-6 border border-purple-500/20 hover-lift">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <GraduationCap className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">ID Jurusan</p>
                            <p className="text-2xl font-bold text-white">#{major.id.toString().padStart(4, '0')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
