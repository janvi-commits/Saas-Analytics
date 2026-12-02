
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

import connectDB from '../config/db';
import User from '../models/User';

dotenv.config();

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const company = process.env.ADMIN_COMPANY;

    if (!name || !email || !password) {
      throw new Error('Admin environment variables are missing');
    }

    if (password.length < 8) {
      throw new Error('Admin password must be at least 8 characters');
    }

    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log('Admin account already exists.');
        return;
      }

      throw new Error(
        'This email already belongs to a normal user. Use another email.'
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      company,
      role: 'admin',
    });

    console.log('Admin account created successfully!');
    console.log('Admin Email:', normalizedEmail);

  } catch (error) {
    console.error('Admin creation failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
