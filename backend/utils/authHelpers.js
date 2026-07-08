import crypto from 'crypto';

export const PLATFORM_ROLES = [
  'Super Admin',
  'Organizer',
  'Manager',
  'Coach',
  'Player',
  'Referee',
  'Spectator',
];

export const LEGACY_ROLE_MAP = {
  Admin: 'Super Admin',
  'Tournament Manager': 'Organizer',
  'Team Manager': 'Manager',
  User: 'Spectator',
};

export const normalizeRole = (role = 'Spectator') => {
  return LEGACY_ROLE_MAP[role] || role;
};

export const generateOtpCode = () => {
  return String(Math.floor(100000 + Math.random() * 900000));
};

export const createSha256 = (value) => {
  return crypto.createHash('sha256').update(value).digest('hex');
};

export const generateResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};
