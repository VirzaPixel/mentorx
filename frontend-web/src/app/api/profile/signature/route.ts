import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

    try {
        const response = await fetch(`${apiUrl}/api/profile/signature`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            cache: 'no-store', // Disable internal fetch cache
        });

        if (!response.ok) {
            return NextResponse.json({ error: 'Failed to fetch signature' }, { status: response.status });
        }

        const imageBuffer = await response.arrayBuffer();

        return new NextResponse(imageBuffer, {
            headers: {
                'Content-Type': 'image/png',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0',
            },
        });
    } catch (error) {
        console.error('Error fetching signature:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
