import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { validationResult } from 'express-validator';
import {
  PLATFORM_ROLES,
  createSha256,
  generateOtpCode,
  generateResetToken,
  normalizeRole,
} from '../utils/authHelpers.js';

const withPublicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: normalizeRole(user.role),
  avatar: user.avatar,
  organization: user.organization,
  phone: user.phone,
  bio: user.bio,
  emailVerified: user.emailVerified,
  profileCompleted: user.profileCompleted,
  profileCompletionStep: user.profileCompletionStep,
});

const getClientMeta = (req) => ({
  userAgent: req.headers['user-agent'] || '',
  device: req.headers['x-device-name'] || 'Web Browser',
  ipAddress: req.ip || req.connection?.remoteAddress || 'Unknown IP',
});

const attachSessionAndToken = async (user, req) => {
  const sessionId = `${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  const meta = getClientMeta(req);
  user.sessions.push({ sessionId, ...meta });
  await user.save({ validateBeforeSave: false });
  const token = generateToken(user._id, sessionId);
  return { sessionId, token };
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
export const authUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      throw new Error(errors.array()[0].msg);
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password');
    }
    if (user.isBanned) {
      res.status(403);
      throw new Error('Your account has been suspended. Reason: ' + (user.banReason || 'Policy violation'));
    }
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password');
    }
    // Email verification check removed - users can login immediately after registration
    user.lastLogin = new Date();
    const { token } = await attachSessionAndToken(user, req);
    res.json({
      ...withPublicUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register new user
// @route   POST /api/auth/register
export const registerUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      throw new Error(errors.array()[0].msg);
    }
    const { name, email, password, role = 'Spectator' } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists with this email');
    }
    const requestedRole = normalizeRole(role);
    if (!PLATFORM_ROLES.includes(requestedRole)) {
      res.status(400);
      throw new Error('Invalid role selected');
    }
    // Create user without OTP - instant verification
    const user = await User.create({
      name,
      email,
      password,
      role: requestedRole,
      emailVerified: true, // Auto-verify email
      profileCompleted: false,
      profileCompletionStep: 1,
    });
    if (user) {
      // Auto-login after registration
      user.lastLogin = new Date();
      const { token } = await attachSessionAndToken(user, req);
      res.status(201).json({
        ...withPublicUser(user),
        token,
        message: 'Account created successfully! You are now logged in.',
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json({ ...withPublicUser(user), lastLogin: user.lastLogin, createdAt: user.createdAt });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/me
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    user.name = req.body.name || user.name;
    user.organization = req.body.organization || user.organization;
    user.phone = req.body.phone || user.phone;
    user.bio = req.body.bio || user.bio;
    user.avatar = req.body.avatar || user.avatar;
    if (req.body.password) {
      user.password = req.body.password;
    }
    user.profileCompleted = Boolean(user.organization && user.phone && user.bio);
    user.profileCompletionStep = user.profileCompleted ? 3 : 2;
    const updatedUser = await user.save();
    res.json(withPublicUser(updatedUser));
  } catch (error) {
    next(error);
  }
};

export const verifyEmailOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (!user.emailVerificationOtpHash || !user.emailVerificationOtpExpiresAt || user.emailVerificationOtpExpiresAt < new Date()) {
      res.status(400);
      throw new Error('OTP expired. Request a new OTP.');
    }
    if (user.emailVerificationOtpHash !== createSha256(otp)) {
      res.status(400);
      throw new Error('Invalid OTP');
    }
    user.emailVerified = true;
    user.emailVerificationOtpHash = '';
    user.emailVerificationOtpExpiresAt = undefined;
    const { token } = await attachSessionAndToken(user, req);
    res.json({ ...withPublicUser(user), token, message: 'Email verification successful' });
  } catch (error) {
    next(error);
  }
};

export const resendEmailOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    const otp = generateOtpCode();
    user.emailVerificationOtpHash = createSha256(otp);
    user.emailVerificationOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    res.json({
      message: 'A new OTP has been issued',
      otpHint: process.env.NODE_ENV !== 'production' ? otp : undefined,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ message: 'If account exists, password reset link has been generated' });
    const resetToken = generateResetToken();
    user.passwordResetTokenHash = createSha256(resetToken);
    user.passwordResetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    res.json({
      message: 'Password reset token generated',
      resetTokenHint: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const hashed = createSha256(token);
    const user = await User.findOne({
      passwordResetTokenHash: hashed,
      passwordResetTokenExpiresAt: { $gt: new Date() },
    }).select('+password');
    if (!user) {
      res.status(400);
      throw new Error('Invalid or expired password reset token');
    }
    user.password = newPassword;
    user.passwordResetTokenHash = '';
    user.passwordResetTokenExpiresAt = undefined;
    user.sessions = [];
    await user.save();
    res.json({ message: 'Password reset successful. Login again with new password.' });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

export const completeProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    user.organization = req.body.organization || user.organization;
    user.phone = req.body.phone || user.phone;
    user.bio = req.body.bio || user.bio;
    user.avatar = req.body.avatar || user.avatar;
    user.profileCompleted = Boolean(user.organization && user.phone && user.bio);
    user.profileCompletionStep = user.profileCompleted ? 3 : 2;
    await user.save();
    res.json({ ...withPublicUser(user), message: user.profileCompleted ? 'Profile completed' : 'Profile saved' });
  } catch (error) {
    next(error);
  }
};

export const getSessions = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const sessions = (user?.sessions || []).map((session) => ({
      sessionId: session.sessionId,
      device: session.device,
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      issuedAt: session.issuedAt,
      lastActiveAt: session.lastActiveAt,
      isCurrent: req.sessionId === session.sessionId,
      isRevoked: session.isRevoked,
    }));
    res.json(sessions);
  } catch (error) {
    next(error);
  }
};

export const revokeSession = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const session = user?.sessions?.find((s) => s.sessionId === req.params.sessionId);
    if (!session) {
      res.status(404);
      throw new Error('Session not found');
    }
    session.isRevoked = true;
    await user.save({ validateBeforeSave: false });
    res.json({ message: 'Session revoked successfully' });
  } catch (error) {
    next(error);
  }
};

export const logoutCurrentSession = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user?.sessions?.length && req.sessionId) {
      user.sessions = user.sessions.map((session) => ({
        ...session.toObject(),
        isRevoked: session.sessionId === req.sessionId ? true : session.isRevoked,
      }));
      await user.save({ validateBeforeSave: false });
    }
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const logoutAllSessions = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.sessions = [];
    await user.save({ validateBeforeSave: false });
    res.json({ message: 'Logged out from all devices' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/auth/users
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/auth/users/:id/role
export const updateUserRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    const allowedRoles = PLATFORM_ROLES;
    if (!allowedRoles.includes(req.body.role)) {
      res.status(400);
      throw new Error('Invalid role');
    }
    user.role = normalizeRole(req.body.role);
    await user.save({ validateBeforeSave: false });
    res.json({ message: 'User role updated', user });
  } catch (error) {
    next(error);
  }
};

// @desc    Ban/Unban user (Admin only)
// @route   PUT /api/auth/users/:id/ban
export const banUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (normalizeRole(user.role) === 'Super Admin') {
      res.status(403);
      throw new Error('Cannot ban an admin account');
    }
    user.isBanned = !user.isBanned;
    user.banReason = req.body.reason || '';
    await user.save({ validateBeforeSave: false });
    res.json({ message: user.isBanned ? 'User banned' : 'User unbanned', user });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/auth/users/:id
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (normalizeRole(user.role) === 'Super Admin') {
      res.status(403);
      throw new Error('Cannot delete an admin account');
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Request manager role
// @route   POST /api/auth/request-manager
export const requestManagerRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.managerRequestStatus === 'Pending') {
      res.status(400);
      throw new Error('Request already pending');
    }
    user.managerRequestStatus = 'Pending';
    await user.save({ validateBeforeSave: false });
    res.json({ message: 'Manager role request submitted for approval' });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject manager request (Admin)
// @route   PUT /api/auth/users/:id/approve-manager
export const approveManagerRequest = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    const { action } = req.body; // 'approve' or 'reject'
    if (action === 'approve') {
      user.role = 'Organizer';
      user.managerRequestStatus = 'Approved';
    } else {
      user.managerRequestStatus = 'Rejected';
    }
    await user.save({ validateBeforeSave: false });
    res.json({ message: `Manager request ${action}d`, user });
  } catch (error) {
    next(error);
  }
};
