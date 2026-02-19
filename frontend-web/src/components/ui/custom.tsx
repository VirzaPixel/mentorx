import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export function GlassCard({ children, className, hoverEffect = true }: { children: React.ReactNode, className?: string, hoverEffect?: boolean }) {
    return (
        <div className={cn(
            "bg-[#0F172A]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-6 relative overflow-hidden group/card",
            hoverEffect && "hover:bg-[#1E293B]/80 hover:border-white/10 hover:shadow-2xl hover:shadow-blue-900/20 transition-all duration-500 ease-out",
            className
        )}>
            {/* Subtle gradient glow */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none group-hover/card:bg-blue-500/20 transition-colors duration-500" />

            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}

export function Button({
    children,
    onClick,
    variant = "primary",
    className,
    disabled,
    loading,
    type = "button"
}: {
    children: React.ReactNode,
    onClick?: () => void,
    variant?: "primary" | "secondary" | "danger" | "ghost",
    className?: string,
    disabled?: boolean,
    loading?: boolean,
    type?: "button" | "submit" | "reset"
}) {
    const variants = {
        primary: "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25",
        secondary: "bg-[#1E293B] hover:bg-[#334155] text-white border border-white/5 shadow-lg shadow-black/20",
        danger: "bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20",
        ghost: "hover:bg-white/5 text-slate-400 hover:text-white"
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2",
                variants[variant],
                (disabled || loading) && "opacity-50 cursor-not-allowed",
                className
            )}
        >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {children}
        </button>
    );
}

export function Input({
    value,
    onChange,
    placeholder,
    type = "text",
    className,
    required,
    label
}: {
    value: string | number,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    placeholder?: string,
    type?: string,
    className?: string,
    required?: boolean,
    label?: string
}) {
    return (
        <div className="space-y-1.5">
            {label && <label className="text-sm font-medium text-slate-400 ml-1">{label}</label>}
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                className={cn(
                    "w-full bg-[#0F1631] border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium",
                    className
                )}
            />
        </div>
    );
}
