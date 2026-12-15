
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import User from '../models/User';
import crypto from 'crypto';
import sendEmail from '../utils/sendEmail';

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, company } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
      });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long',
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create user (role is always user)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      company,
      role: 'user',
    });

    // 6. Generate JWT
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET is not configured');
    }

    const expiresIn = (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'];

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        role: user.role,
      },
      secret,
      { expiresIn }
    );

    // 7. Return safe user data
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
      },
    });
  } catch (error: unknown) {
    console.error('Registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    });
  }
};



// Login
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // 2. Find user by email
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 3. Compare entered password with hashed password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 4. Generate JWT
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET is not configured');
    }

    const expiresIn = (
      process.env.JWT_EXPIRES_IN || '1d'
    ) as SignOptions['expiresIn'];

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        role: user.role,
      },
      secret,
      { expiresIn }
    );

    // 5. Return token and safe user data
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
      },
    });

  } catch (error: unknown) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }

  
};


export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    // Same response whether account exists or not
    const successMessage =
      'If an account exists with this email, a password reset link has been sent.';

    if (!user) {
      return res.status(200).json({
        success: true,
        message: successMessage,
      });
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Store only the hashed token
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Token expires in 15 minutes
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      throw new Error('FRONTEND_URL is not configured');
    }

    const resetLink =
      `${frontendUrl.replace(/\/$/, '')}/reset-password?token=${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset Your AnalyticsPro Password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto; padding: 25px; color: #333;">
            <h2 style="color: #4f46e5;">AnalyticsPro</h2>

            <h3>Reset Your Password</h3>

            <p>We received a request to reset your AnalyticsPro account password.</p>

            <p>Click the button below to choose a new password:</p>

            <a
              href="${resetLink}"
              style="display: inline-block; background: #4f46e5; color: white; padding: 13px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;"
            >
              Reset Password
            </a>

            <p style="margin-top: 25px;">This link will expire in 15 minutes.</p>

            <p>If you did not request a password reset, you can safely ignore this email.</p>

            <p style="color: #888; font-size: 12px;">AnalyticsPro Security Team</p>
          </div>
        `,
      });
    } catch (emailError) {
      // Invalidate token if email delivery fails
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: successMessage,
    });

  } catch (error) {
    console.error('Forgot Password Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to send password reset email. Please try again.',
    });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body;

    if (
      typeof token !== 'string' ||
      !token ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid reset token and password of at least 8 characters are required.',
      });
    }

    // Hash the received token to match the database value
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Find account with a valid, unexpired token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset link is invalid or has expired.',
      });
    }

    // Save new hashed password
    user.password = await bcrypt.hash(password, 10);

    // Make the reset link unusable after successful reset
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful. Please login with your new password.',
    });

  } catch (error) {
    console.error('Reset Password Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to reset password. Please try again.',
    });
  }
};