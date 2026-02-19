import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function getApiBaseUrl() {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
}

export function getImageUrl(path: string | undefined) {
    if (!path) return '';

    // Add cachebuster to force refresh if needed
    const cachebuster = `?t=${new Date().getTime()}`;

    // For profile photo and signature, use local proxy endpoints
    if (path === '/api/profile/photo') {
        return `/api/profile/photo${cachebuster}`;
    }
    if (path === '/api/profile/signature') {
        return `/api/profile/signature${cachebuster}`;
    }

    // For other images (like attendance photos), use direct backend URL
    return `${getApiBaseUrl()}${path}`;
}
