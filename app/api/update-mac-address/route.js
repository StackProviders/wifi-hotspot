import { updateHotspotUsersMacAddress } from '@/app/actions/admin';
import { NextResponse } from 'next/server';

export const GET = async (_req) => {
    try {
        const result = await updateHotspotUsersMacAddress();
        
        return NextResponse.json({
            success: result.success,
            message: result.message
        });
    } catch (error) {
        return NextResponse.json({
            success: false,
            error: error.message
        }, { status: 500 });
    }
};
