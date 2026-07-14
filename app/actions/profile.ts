"use server";

import { auth, unstable_update } from "@/auth"; 
import connectDB from "@/lib/connectDB";
import User from "@/lib/model/User";

export async function updateProfile(name: string, bio: string) {
 
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

 
  await connectDB();
  await User.findByIdAndUpdate(session.user.id, { name, bio });

 
  await unstable_update({
    user: {
      ...session.user,
      name: name,
    },
  });

  return { success: true };
}