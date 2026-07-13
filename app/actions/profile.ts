"use server";

import { auth, unstable_update } from "@/auth"; 
import connectDB from "@/lib/connectDB";
import User from "@/lib/model/User";

export async function updateProfile(name: string, bio: string) {
  // 1. Verify the user is logged in
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // 2. Update the document in MongoDB
  await connectDB();
  await User.findByIdAndUpdate(session.user.id, { name, bio });

  // 3. Update the NextAuth Session Cookie
  await unstable_update({ //
    user: {
      ...session.user,
      name: name,
    },
  });

  return { success: true };
}