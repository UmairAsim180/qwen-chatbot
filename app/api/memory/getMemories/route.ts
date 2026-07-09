import { NextResponse } from 'next/server';
import connectDB from '@/app/utils/connectDB';
import { Memory } from '@/app/model/Memory';

export async function GET() {
    await connectDB();
    try {
        const memories = await Memory.find();
        if (!memories) {
            return NextResponse.json({ error: "No memories found" }, { status: 404 });
        }
        return NextResponse.json(memories, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}