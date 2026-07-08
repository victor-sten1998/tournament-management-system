import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { PLATFORM_ROLES, normalizeRole } from '../utils/authHelpers.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: [...PLATFORM_ROLES, 'Admin', 'Tournament Manager', 'User'],
      default: 'Spectator',
    },
    avatar: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    isBanned: { type: Boolean, default: false },
    banReason: { type: String, default: '' },
    lastLogin: { type: Date },
    phone: { type: String, default: '' },
    organization: { type: String, default: '' },
    bio: { type: String, default: '' },
    managerRequestStatus: {
      type: String,
      enum: ['None', 'Pending', 'Approved', 'Rejected'],
      default: 'None',
    },
    emailVerified: { type: Boolean, default: false },
    emailVerificationOtpHash: { type: String, default: '' },
    emailVerificationOtpExpiresAt: { type: Date },
    passwordResetTokenHash: { type: String, default: '' },
    passwordResetTokenExpiresAt: { type: Date },
    profileCompleted: { type: Boolean, default: false },
    profileCompletionStep: { type: Number, default: 1 },
    sessions: [
      {
        sessionId: { type: String, required: true },
        device: { type: String, default: 'Unknown Device' },
        ipAddress: { type: String, default: 'Unknown IP' },
        userAgent: { type: String, default: '' },
        issuedAt: { type: Date, default: Date.now },
        lastActiveAt: { type: Date, default: Date.now },
        isRevoked: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.getNormalizedRole = function () {
  return normalizeRole(this.role);
};

const User = mongoose.model('User', userSchema);
export default User;
