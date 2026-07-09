import { NextResponse } from 'next/server';
import connectDB from "@/app/utils/connectDB";
import { Memory } from '@/app/model/Memory';


export async function POST(req: Request) {
  await connectDB();
  try {
    const { memoryId, fact } = await req.json();

    const updated = memoryId
      ? await Memory.findByIdAndUpdate(memoryId, { isActive: false })
      : await Memory.findOneAndUpdate({ fact }, { isActive: false });

    if (!updated) {
      return NextResponse.json({ error: "Memory not found" }, { status: 404 });
    }

    return NextResponse.json({ message: 'Success' }, { status: 200 });
  } catch (error: any) {
    console.error("Failed to deactivate memory:", error);
    return NextResponse.json({ error: "Failed to deactivate memory" }, { status: 500 });
  }
}