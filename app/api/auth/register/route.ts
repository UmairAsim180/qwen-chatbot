import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import  connectDB  from "@/lib/connectDB"; // Adjust path if needed
import User from "@/lib/model/User";              // Adjust path if needed

export async function POST(req: Request) {
  try {
    // 1. Grab the data sent from your Shadcn register form
    const body = await req.json();
    const { name, email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    // 2. Connect to MongoDB
    await connectDB();

    // 3. Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 } // 409 means "Conflict"
      );
    }

    // 4. Hash the password
    // The "10" is the salt rounds (how many times it scrambles it)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Save the new user to the database
    await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // 6. Tell the frontend it worked!
    return NextResponse.json(
      { message: "User registered successfully" },
      { status: 201 } // 201 means "Created"
    );
    
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { message: "An error occurred during registration" },
      { status: 500 }
    );
  }
}