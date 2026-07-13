import { auth } from '@/auth'
import SettingsPage from '@/components/settings/Settings'
import connectDB from '@/lib/connectDB';
import User from '@/lib/model/User';
import React from 'react'

const page = async () => {
  const session = await auth(); 
  if (!session?.user?.id) return null;

  // Fetch fresh user data from DB to get the bio
  await connectDB();
  const dbUser = await User.findById(session.user.id).lean();

  return (
    <SettingsPage
      session={session} 
      dbBio={dbUser?.bio || ""} 
    />
  );
}

export default page