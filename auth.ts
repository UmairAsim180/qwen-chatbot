import Credentials from "next-auth/providers/credentials";
import connectDB from "@/lib/connectDB"; // Adjust to your actual path
import User from "@/lib/model/User";           // Adjust to your actual path
import bcrypt from "bcryptjs";
import NextAuth, { type DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

export const { handlers, signIn, signOut, auth, unstable_update } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing credentials");
        }

        await connectDB();
        
        // Find the user in your database
        const user = await User.findOne({ email: credentials.email });
        if (!user) {
          throw new Error("Invalid email or password");
        }

        // Compare the provided password with the hashed one in the DB
        const isMatch = await bcrypt.compare(
          credentials.password as string, 
          user.password
        );
        
        if (!isMatch) {
          throw new Error("Invalid email or password");
        }

        // Anything returned here gets saved in the JWT token
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name, // If you have a name field
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    // 2. Add 'trigger' and 'session' to the jwt parameters
    async jwt({ token, user, trigger, session }) { //
      if (user) {
        token.id = user.id;
      }
      
      // 3. Catch the update trigger and modify the token
      if (trigger === "update" && session?.user) { //
        token.name = session.user.name; //
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.id) {
        session.user.id = token.id as string;
      }
      return session;
    }
  }
});