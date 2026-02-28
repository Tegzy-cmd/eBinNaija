import { Request, Response } from 'express';
import * as authService from '../services/auth.service';

/**
 * Register user
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await authService.register({ name, email, password, role });
    res.status(201).json({ success: true, message: 'User registered', data: user });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Login user
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const token = await authService.login({ email, password });
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });
    res.status(200).json({ success: true, token });
  } catch (error: any) {
    res.status(401).json({ success: false, message: error.message });
  }
};

/**
 * Send email verification
 */
export const sendVerification = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    await authService.sendVerification(email);
    res.status(200).json({ success: true, message: 'Verification OTP sent' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Verify email
 */
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    await authService.verifyEmail(email, otp);
    res.status(200).json({ success: true, message: 'Email verified' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Request password reset
 */
export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    await authService.requestPasswordReset(email);
    res.status(200).json({ success: true, message: 'Password reset link sent' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Reset password
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Get current user
 */
export const me = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      // Handle case where user ID is missing in the request
      throw new Error('User ID not found in request');
    }

    console.log(`Fetching profile for user ID: ${userId}`);
    
    // Fetch user profile using the service layer
    const user = await authService.me(userId);

    // Return the user profile data if found
    if (!user) {
      throw new Error('User not found');
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An error occurred while fetching user profile.';
    console.error('Error fetching user profile:', errorMessage);

    // Return specific error message based on the context
    res.status(500).json({
      success: false,
      message: errorMessage,
    });
  }
};

/**
 * Logout user
 */
export const logout = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) throw new Error('No token provided');

    await authService.logout(token);
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
