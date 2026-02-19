/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { User, Mail, Shield, Camera, Save, Loader2, PenTool, AtSign, Zap, ArrowRight, ShieldCheck, Key, X } from 'lucide-react';
import SignaturePad from 'react-signature-canvas';
import { getImageUrl } from '@/lib/utils';

export default function ProfilePage() {
    const { user, updateUser } = useAuth();
    const [fullName, setFullName] = useState(user?.full_name || '');
    const [username, setUsername] = useState(user?.username || '');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [showSignaturePad, setShowSignaturePad] = useState(false);

    const sigPad = useRef<SignaturePad>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user) {
            setFullName(user.full_name);
            setUsername(user.username || '');
        }
    }, [user]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password && password.length < 6) {
            toast.error('Otorisasi Gagal: Security Key minimal harus 6 karakter');
            return;
        }

        setLoading(true);

        try {
            const response = await api.put('/profile', {
                full_name: fullName,
                username: username,
                ...(password && { password })
            });

            if (response.data.success && response.data.data) {
                const userData = response.data.data;
                updateUser(userData);
                toast.success('Otentikasi profil berhasil diperbarui!');
                setPassword('');
            }
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error('Profile update error:', err);
            toast.error(err.response?.data?.error || 'Gagal sinkronisasi data.');
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingPhoto(true);

        const formData = new FormData();
        formData.append('photo', file);

        try {
            const res = await api.put('/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success && res.data.data) {
                const userData = res.data.data;
                updateUser(userData);
                toast.success('Identitas visual berhasil diperbarui!');

                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error('Photo update error:', err);
            toast.error(err.response?.data?.error || 'Gagal mengupload avatar.');
        } finally {
            setUploadingPhoto(false);
        }
    };

    const saveSignature = async () => {
        if (sigPad.current?.isEmpty()) {
            toast.error('Tanda tangan kosong!');
            return;
        }

        setLoading(true);
        const signatureData = sigPad.current?.getTrimmedCanvas().toDataURL('image/png');

        try {
            const response = await fetch(signatureData!);
            const blob = await response.blob();

            const formData = new FormData();
            formData.append('signature', blob, 'signature.png');

            const res = await api.put('/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success && res.data.data) {
                const userData = res.data.data;
                updateUser(userData);
                toast.success('Otorisasi digital berhasil disimpan!');
                setShowSignaturePad(false);

                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }
        } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error('Signature update error:', err);
            toast.error(err.response?.data?.error || 'Gagal menyimpan otentikasi.');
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
                        <div className="px-4 py-1.5 rounded-full bg-indigo-600 text-[10px] font-black uppercase tracking-[0.3em] text-white">
                            Teacher
                        </div>
                        <div className="h-0.5 w-12 bg-white/10" />
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tight leading-tight">Detail Profile <br /><span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic px-2 -ml-2">Identitas</span></h1>
                    <p className="text-slate-400 mt-4 text-lg font-medium max-w-xl">
                        Akses dan modifikasi parameter keamanan serta profil profesional Anda di platform MentorX.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                {/* 1. Left Column: Identity Card */}
                <div className="lg:col-span-4 space-y-10">
                    <div className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-10 rounded-[3.5rem] flex flex-col items-center text-center shadow-2xl relative overflow-hidden group h-fit">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full" />

                        <div className="relative">
                            <div className="w-44 h-44 rounded-[3.5rem] bg-gradient-to-br from-[#050C2E] to-[#0A1029] flex items-center justify-center text-white font-black text-6xl shadow-2xl border border-white/10 overflow-hidden ring-[12px] ring-white/[0.02] group-hover:ring-blue-600/10 transition-all duration-700">
                                {user?.photo_url ? (
                                    <img
                                        src={getImageUrl(user.photo_url)}
                                        alt="Profile"
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                    />
                                ) : (
                                    user?.full_name?.charAt(0) || 'U'
                                )}

                                {uploadingPhoto && (
                                    <div className="absolute inset-0 bg-[#050C2E]/80 backdrop-blur-sm flex items-center justify-center">
                                        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploadingPhoto}
                                className="absolute -bottom-2 -right-2 w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-700 hover:rotate-12 rounded-2xl flex items-center justify-center text-white shadow-2xl border-[6px] border-[#0A1029] transition-all active:scale-90"
                            >
                                <Camera className="w-6 h-6" />
                            </button>
                            <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
                        </div>

                        <div className="mt-10 space-y-2">
                            <h3 className="text-3xl font-black text-white tracking-tight uppercase leading-none">{user?.full_name}</h3>
                            <p className="text-blue-400 text-xs font-black uppercase tracking-[0.3em]">@{user?.username || 'mentor_id'}</p>

                            <div className="pt-6 flex justify-center">
                                <div className="px-6 py-2 rounded-full bg-white/5 border border-white/5 flex items-center gap-3">
                                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user?.role} Access Platform</span>
                                </div>
                            </div>
                        </div>

                        <div className="w-full mt-12 pt-10 border-t border-white/5 flex flex-col gap-6">
                            <div className="flex items-center gap-5 text-slate-500 group/item">
                                <div className="w-12 h-12 rounded-2xl bg-[#050C2E] border border-white/5 flex items-center justify-center group-hover/item:text-blue-500 transition-colors">
                                    <Mail size={20} />
                                </div>
                                <div className="text-left">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-700">Official Email</p>
                                    <p className="text-sm font-bold text-slate-400 truncate max-w-[180px]">{user?.email}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Signature Preview Card */}
                    <div className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                        <h4 className="text-xs font-black text-white flex items-center gap-3 uppercase tracking-[0.2em] mb-8">
                            <PenTool className="w-5 h-5 text-indigo-500" /> Authorized Sign
                        </h4>

                        <div className="aspect-[4/3] bg-white rounded-[2.5rem] border border-white/5 flex items-center justify-center overflow-hidden shadow-inner relative">
                            {user?.signature_url ? (
                                <img
                                    src={getImageUrl(user.signature_url)}
                                    alt="Auth Sign"
                                    className="max-h-[70%] object-contain group-hover:scale-110 transition-transform duration-700"
                                />
                            ) : (
                                <div className="text-center space-y-4">
                                    <Zap className="w-10 h-10 text-slate-800 mx-auto animate-pulse" />
                                    <p className="text-slate-700 text-[10px] font-black uppercase tracking-widest leading-none">Not Authorized</p>
                                </div>
                            )}

                            <div className="absolute top-4 right-4 group-hover:rotate-45 transition-transform duration-700">
                                <ArrowRight className="w-4 h-4 text-white/[0.02]" />
                            </div>
                        </div>

                        <button
                            onClick={() => setShowSignaturePad(true)}
                            className="w-full mt-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-white/5 border border-white/5 text-slate-500 hover:text-white hover:bg-white/10 transition-all duration-300 active:scale-95"
                        >
                            Update Authorization
                        </button>
                    </div>
                </div>

                {/* 2. Right Column: Security Center */}
                <div className="lg:col-span-8">
                    <div className="bg-[#0A1029]/80 backdrop-blur-2xl border border-white/10 p-14 rounded-[3.5rem] shadow-2xl relative overflow-hidden h-full">
                        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-600/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-5 mb-14">
                                <div className="w-16 h-16 rounded-[2rem] bg-indigo-600/20 flex items-center justify-center text-indigo-500 border border-indigo-500/20 shadow-inner">
                                    <Shield className="w-8 h-8" />
                                </div>
                                <h3 className="text-4xl font-black text-white tracking-tight leading-none uppercase">Configuration<br /><span className="text-indigo-500 italic lowercase text-2xl font-black">Guru</span></h3>
                            </div>

                            <form onSubmit={handleUpdateProfile} className="space-y-12">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-4 group">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within:text-blue-500 transition-colors">Nama Lengkap</label>
                                        <div className="relative">
                                            <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                            <input
                                                type="text"
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                className="w-full bg-[#050C2E] border border-white/5 rounded-[1.8rem] py-5 pl-16 pr-8 text-white text-base font-black focus:ring-4 focus:ring-blue-600/20 outline-none transition-all placeholder:text-slate-800"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-4 group">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within:text-blue-500 transition-colors">Username (Static ID)</label>
                                        <div className="relative">
                                            <AtSign className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                            <input
                                                type="text"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                                className="w-full bg-[#050C2E] border border-white/5 rounded-[1.8rem] py-5 pl-16 pr-8 text-white text-base font-black focus:ring-4 focus:ring-blue-600/20 outline-none transition-all placeholder:text-slate-800"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-4 group">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within:text-blue-500 transition-colors">Update Security Key</label>
                                        <div className="relative">
                                            <Key className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                                            <input
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="••••••••••••"
                                                className="w-full bg-[#050C2E] border border-white/5 rounded-[1.8rem] py-5 pl-16 pr-8 text-white text-base font-black focus:ring-4 focus:ring-blue-600/20 outline-none transition-all placeholder:text-slate-800"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-4 opacity-50 select-none">
                                        <label className="text-xs font-black text-slate-700 uppercase tracking-[0.2em] ml-1">Kanal Autentikasi (Sistem)</label>
                                        <div className="relative">
                                            <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-900 w-5 h-5" />
                                            <input
                                                type="email"
                                                value={user?.email}
                                                disabled
                                                className="w-full bg-[#050C2E]/30 border border-white/5 rounded-[1.8rem] py-5 pl-16 pr-8 text-slate-700 text-base font-black cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-10">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-indigo-700 hover:shadow-blue-600/40 px-14 py-6 rounded-[2rem] text-white font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all active:scale-95 disabled:opacity-50 shadow-2xl group"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                <span>Deploy Configurations</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Signature Pad Modal UI */}
            {showSignaturePad && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-500">
                    <div className="bg-[#0A1029] border border-white/10 p-8 sm:p-12 rounded-[2.5rem] sm:rounded-[4rem] max-w-3xl w-full shadow-[0_0_100px_rgba(37,99,235,0.1)] animate-in zoom-in-95 duration-500 relative text-white max-h-[95vh] overflow-y-auto custom-scrollbar">
                        <button onClick={() => setShowSignaturePad(false)} className="absolute top-6 right-6 sm:top-10 sm:right-10 text-slate-700 hover:text-white transition-colors bg-white/5 p-2 sm:p-3 rounded-full">
                            <X className="w-6 h-6 sm:w-8 sm:h-8" />
                        </button>

                        <div className="flex items-center gap-5 mb-10">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 flex items-center justify-center text-indigo-500 border border-indigo-500/10 shadow-inner">
                                <PenTool size={28} />
                            </div>
                            <div>
                                <h3 className="text-3xl font-black text-white tracking-tight uppercase">Otentikasi Digital</h3>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] italic mt-1">Teacher Identity Protocol</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-[3rem] overflow-hidden border-[16px] border-[#050C2E] shadow-2xl">
                            <SignaturePad
                                ref={sigPad}
                                canvasProps={{
                                    className: "w-full h-80 cursor-crosshair transition-all"
                                }}
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-8 mt-12">
                            <button
                                onClick={() => sigPad.current?.clear()}
                                className="order-2 sm:order-1 px-8 py-3 text-slate-700 hover:text-red-400 transition-colors text-[10px] font-black uppercase tracking-widest border border-transparent hover:border-red-500/10 rounded-xl"
                                disabled={loading}
                            >
                                Reset Canvas
                            </button>

                            <div className="order-1 sm:order-2 flex items-center gap-5 w-full sm:w-auto">
                                <button
                                    onClick={() => setShowSignaturePad(false)}
                                    className="flex-1 sm:flex-none px-10 py-5 rounded-2xl text-slate-500 hover:text-white hover:bg-white/5 transition-all text-[10px] font-black uppercase tracking-widest"
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={saveSignature}
                                    className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-500 px-12 py-5 rounded-[1.8rem] text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3 active:scale-95"
                                    disabled={loading}
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    Confirm authorization
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer Tag */}
            <div className="pt-20 text-center animate-in fade-in duration-1000">
                <p className="text-slate-800 text-[10px] font-black uppercase tracking-[0.5em] flex items-center justify-center gap-4">
                    <Zap className="w-3 h-3 text-indigo-500" />
                </p>
            </div>
        </div>
    );
}
