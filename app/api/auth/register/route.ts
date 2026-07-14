import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import  connectDB  from "@/lib/connectDB";
import User from "@/lib/model/User";             

export async function POST(req: Request) {
  try {
   
    const body = await req.json();
    const { name, email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

   
    await connectDB();

   
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 }
      );
    }

   
   
    const hashedPassword = await bcrypt.hash(password, 10);

   
    await User.create({
      name,
      email,
      password: hashedPassword,
    });

   
    return NextResponse.json(
      { message: "User registered successfully" },
      { status: 201 }
    );
    
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { message: "An error occurred during registration" },
      { status: 500 }
    );
  }
}