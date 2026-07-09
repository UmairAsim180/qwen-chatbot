import { Memory } from '@/app/model/Memory';
import connectDB from '@/app/utils/connectDB';
import { NextResponse } from 'next/server';


export async function POST(req: Request) {
    await connectDB
    try {
        const { id, action, activeStatus } = await req.json();
        switch (action) {
            case 'delete':
                const deleted = await Memory.findByIdAndDelete(id);
                if (!deleted) {
                    return NextResponse.json({ error: 'Memory not found' }, { status: 404 });
                }
                return NextResponse.json({ message: 'Memory deleted successfully' }, { status: 200 });
                break;
            case 'toggle':
                // toggle active status of the memory
                if (typeof activeStatus !== 'boolean') {
                    return NextResponse.json({ error: 'Invalid activeStatus' }, { status: 400 });
                }
                const updated = await Memory.findByIdAndUpdate(id, { isActive: !activeStatus }, { new: true });
                if (!updated) {
                    return NextResponse.json({ error: 'Memory not found' }, { status: 404 });
                }
                return NextResponse.json({ message: 'Memory updated successfully' }, { status: 200 });

                break;

            default:
                console.log('Invalid action');
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
                break;
        }

        // return NextResponse.json({ message: 'Success' }, { status: 200 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}