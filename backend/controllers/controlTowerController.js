import mongoose from 'mongoose';
import AuditLog from '../models/AuditLog.js';
import Tournament from '../models/Tournament.js';
import User from '../models/User.js';
import Announcement from '../models/Announcement.js';
import Match from '../models/Match.js';
import Team from '../models/Team.js';

export const getControlTowerOverview = async (req, res, next) => {
  try {
    const [users, tournaments, matches, teams, announcements, auditLogs] = await Promise.all([
      User.countDocuments(),
      Tournament.countDocuments(),
      Match.countDocuments(),
      Team.countDocuments(),
      Announcement.countDocuments({ isActive: true }),
      AuditLog.find({}).sort({ createdAt: -1 }).limit(50).populate('user', 'name role'),
    ]);
    const dbState = mongoose.connection.readyState;
    res.json({
      totals: { users, tournaments, matches, teams, announcements },
      dbHealth: {
        status: dbState === 1 ? 'Connected' : 'Degraded',
        readyState: dbState,
      },
      usageMetrics: {
        avgMatchesPerTournament: tournaments ? Number((matches / tournaments).toFixed(2)) : 0,
        avgTeamsPerTournament: tournaments ? Number((teams / tournaments).toFixed(2)) : 0,
      },
      auditLogs,
    });
  } catch (error) {
    next(error);
  }
};

export const suspendTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    tournament.status = 'Cancelled';
    await tournament.save();
    await AuditLog.create({
      user: req.user._id,
      action: 'SUSPEND_TOURNAMENT',
      entityType: 'Tournament',
      entityId: tournament._id,
      details: { reason: req.body.reason || 'Administrative suspension' },
      ipAddress: req.ip,
    });
    res.json(tournament);
  } catch (error) {
    next(error);
  }
};

export const moderateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      res.status(404);
      throw new Error('Announcement not found');
    }
    announcement.isActive = false;
    await announcement.save();
    res.json({ message: 'Content moderated', announcement });
  } catch (error) {
    next(error);
  }
};
