  import mongoose, { Document, Schema } from "mongoose";

  interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role : "admin" | "user";
    company : string;
    resetPasswordToken?: string;
resetPasswordExpires?: Date;
  }

  const userSchema = new Schema<IUser>(
    {
      name: {
        type: String,
        required: true,
      },

      email: {
        type: String,
        required: true,
        unique: true,
      },

      password: {
        type: String,
        required : true,
      },

      role: {
        type: String,
        enum: ["admin", "user"],
        default: "user",
        required : true
      },

      company: {
        type: String,
      },

      resetPasswordToken: {
        type: String,
        select: false,
        },
        
        resetPasswordExpires: {
          type: Date,
          select: false,
        },
    },
    {
      timestamps: true,
    }
  );

  const User = mongoose.model<IUser>("User", userSchema);

  export default User;