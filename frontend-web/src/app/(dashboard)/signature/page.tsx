/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Loader2, PenTool, Save, Undo, Shield, Zap, Image as ImageIcon } from 'lucide-react';
import SignaturePad from 'react-signature-canvas';
import { getImageUrl } from '@/lib/utils';

export default function SignaturePage() {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const sigPad = useRef<SignaturePad>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (user?.signature_url) {
            setPreviewUrl(getImageUrl(user.signature_url));
        }
    }, [user?.signature_url]);

    const clearSignature = () => {
        sigPad.current?.clear();
    };

    const saveSignature = async () => {
        if (sigPad.current?.isEmpty()) {
            toast.error('Gagal: Canvas tanda tangan masih kosong!');
            return;
        }

        setLoading(true);

        const signatureData = sigPad.current?.getTrimmedCanvas().toDataURL('image/png');

        try {
            const res = await fetch(signatureData!);
            const blob = await res.blob();
            const file = new File([blob], "signature.png", { type: "image/png" });

            const formData = new FormData();
            formData.append('signature', file);

            const response = await api.put('/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const { data } = response.data;
            updateUser(data);

            toast.success('Otorisasi digital berhasil diverifikasi dan disimpan!');
            setPreviewUrl(signatureData!);

        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error(err);
            toast.error(err.response?.data?.error || 'Kegagalan sistem saat menyimpan otentikasi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">

            {/* Header Section */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
                <div className="space-y-4 animate-in slide-in-from-left-8 duration-700">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="px-4 py-1.5 rounded-full bg-blue-600 text-[10px] font-black uppercase tracking-[0.3em] text-white shadow-lg shadow-blue-600/20">
                            Teacher
                        </div>
                        <div className="h-0.5 w-12 bg-white/10" />
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tight leading-tight">Auto Digital<br /><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic px-2 -ml-2">Signature</span></h1>
                    <p className="text-slate-400 mt-4 text-lg font-medium max-w-xl">
                        Verifikasi identitas Anda untuk validasi laporan harian dan otorisasi dokumen bimbingan PKL.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">

                {/* 1. Canvas Editor Area */}
                <div className="lg:col-span-7 space-y-8 animate-in slide-in-from-left-8 duration-1000 delay-300">
                    <div className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full" />

                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 flex items-center justify-center text-blue-400 shadow-inner">
                                <PenTool size={22} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white tracking-tight leading-tight uppercase">Canvas Otorisasi</h3>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Goreskan tanda tangan Anda</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2.5rem] overflow-hidden border-[12px] border-[#050C2E] shadow-2xl relative group/canvas">
                            <SignaturePad
                                ref={sigPad}
                                canvasProps={{
                                    className: "w-full h-80 cursor-crosshair transition-all"
                                }}
                            />
                            <div className="absolute inset-0 pointer-events-none border border-black/5 rounded-[1.5rem]" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-10">
                            <button
                                onClick={clearSignature}
                                className="flex items-center justify-center gap-3 py-4 rounded-2xl bg-[#050C2E] border border-white/5 text-slate-500 hover:text-white hover:bg-white/5 transition-all font-black text-xs uppercase tracking-[0.2em] active:scale-95 group"
                            >
                                <Undo className="w-4 h-4 group-hover:-rotate-45 transition-transform" /> Bersihkan Canvas
                            </button>
                            <button
                                onClick={saveSignature}
                                disabled={loading}
                                className="flex items-center justify-center gap-3 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 transition-all active:scale-95 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Verifikasi & Simpan
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. Preview & Visual Hub */}
                <div className="lg:col-span-5 space-y-8 animate-in slide-in-from-right-8 duration-1000 delay-500">
                    <div className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden h-full flex flex-col group">
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/5 blur-[100px] rounded-full" />

                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 shadow-inner">
                                <Shield size={22} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white tracking-tight leading-tight uppercase">Preview Aktif</h3>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Identitas Digital Terdaftar</p>
                            </div>
                        </div>

                        <div className="flex-1 flex flex-col justify-center gap-10">
                            <div className="w-full aspect-[4/3] bg-[#050C2E] rounded-[3rem] border-2 border-dashed border-white/5 flex items-center justify-center overflow-hidden relative group/preview shadow-inner">
                                {previewUrl ? (
                                    <div className="relative w-full h-full flex items-center justify-center p-12 animate-in zoom-in duration-500">
                                        <img
                                            src={previewUrl}
                                            alt="Signature Registered"
                                            className="max-w-full max-h-full object-contain filter invert brightness-200 group-hover/preview:scale-110 transition-transform duration-700"
                                        />
                                        <div className="absolute top-6 right-6 px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[8px] font-black text-emerald-500 tracking-widest uppercase">Verified Asset</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center group-hover/preview:scale-110 transition-transform duration-500">
                                        <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10">
                                            <ImageIcon className="w-10 h-10 text-slate-700" />
                                        </div>
                                        <span className="text-xs font-black text-slate-600 uppercase tracking-[0.3em]">Pending Signature</span>
                                    </div>
                                )}
                            </div>

                            <div className="bg-white/5 border border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden group/info">
                                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-indigo-600/10 blur-[40px] rounded-full group-hover/info:bg-indigo-600/20 transition-colors" />
                                <div className="relative z-10 space-y-3">
                                    <h4 className="text-xs font-black text-blue-400 flex items-center gap-2 uppercase tracking-[0.2em] mb-4">
                                        <Zap className="w-4 h-4" /> Protokol Otorisasi
                                    </h4>
                                    <p className="text-slate-400 text-xs leading-relaxed font-medium italic">
                                        &quot;Tanda tangan digital ini berfungsi sebagai segel validitas pada setiap laporan harian yang Anda tinjau. Pastikan goresan jelas dan mewakili identitas profesional Anda di platform MentorX.&quot;
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Tag */}
            <div className="pt-20 text-center animate-in fade-in duration-1000">
                <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.5em] flex items-center justify-center gap-4">
                    <Zap className="w-3 h-3 text-blue-500" />
                </p>
            </div>
        </div>
    );
}
