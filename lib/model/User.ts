import { IUser } from "@/types";
import mongoose, { Schema, Document } from "mongoose";


// 2. Create the Mongoose Schema
const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      unique: true,
      required: [true, "Email is required"],
      // Basic regex to validate the email string format
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Email is invalid"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    name: {
      type: String,
      required: false,
    },
    bio: {
    type: String,
    required: false,
    default: "",
  },
  },
  { 
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true 
  }
);

// 3. The Next.js Hot-Reload Trick
// Check if the model already exists in the cache before compiling it again
const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;