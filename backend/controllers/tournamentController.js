import mongoose from 'mongoose';
import Tournament from '../models/Tournament.js';
import { validationResult } from 'express-validator';
import Match from '../models/Match.js';
import Team from '../models/Team.js';
import Notification from '../models/Notification.js';

const makeCode = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

const isManagerOfTournament = (user, tournament) => {
  return user.role === 'Super Admin' || user.role === 'Admin' || tournament.manager?.toString() === user._id.toString();
};

// @desc    Get all tournaments (with pagination, search, filter)
// @route   GET /api/tournaments
export const getTournaments = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const keyword = req.query.keyword
      ? { name: { $regex: req.query.keyword, $options: 'i' } }
      : {};

    const sportFilter = req.query.sport ? { sport: req.query.sport } : {};
    const statusFilter = req.query.status ? { status: req.query.status } : {};

    const query = { ...keyword, ...sportFilter, ...statusFilter };

    const count = await Tournament.countDocuments(query);
    const tournaments = await Tournament.find(query)
      .populate('manager', 'name email avatar')
      .lean()
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort({ createdAt: -1 });

    const TeamModel = mongoose.model('Team');
    const MatchModel = mongoose.model('Match');

    const enhanced = await Promise.all(
      tournaments.map(async (t) => {
        const joinedTeamsCount = await TeamModel.countDocuments({ tournament: t._id });
        const approvedTeamsCount = await TeamModel.countDocuments({ tournament: t._id, status: 'Approved' });
        const pendingTeamsCount = await TeamModel.countDocuments({ tournament: t._id, status: 'Pending' });
        const matchesCount = await MatchModel.countDocuments({ tournament: t._id });
        const liveMatchExists = await MatchModel.exists({ tournament: t._id, status: 'Ongoing' });
        return {
          ...t,
          joinedTeamsCount,
          approvedTeamsCount,
          pendingTeamsCount,
          matchesCount,
          revenue: joinedTeamsCount * (t.entryFee || 0),
          liveMatchExists: !!liveMatchExists,
          progressPercentage: t.maxTeams > 0 ? Math.min((joinedTeamsCount / t.maxTeams) * 100, 100) : 0,
        };
      })
    );

    res.json({ tournaments: enhanced, page, pages: Math.ceil(count / pageSize), total: count });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single tournament by ID or slug
// @route   GET /api/tournaments/:id
export const getTournamentById = async (req, res, next) => {
  try {
    let tournament;
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      tournament = await Tournament.findById(req.params.id).populate('manager', 'name email avatar').lean();
    } else {
      tournament = await Tournament.findOne({ slug: req.params.id }).populate('manager', 'name email avatar').lean();
    }
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const teams = await mongoose.model('Team').find({ tournament: tournament._id }).populate('manager', 'name email').lean();
    const matches = await mongoose.model('Match').find({ tournament: tournament._id })
      .populate('teamA teamB', 'name logo color')
      .sort({ startTime: 1 })
      .lean();
    const standings = await mongoose.model('Standings').find({ tournament: tournament._id })
      .populate('team', 'name logo color')
      .sort({ points: -1, goalDifference: -1 })
      .lean();

    res.json({
      ...tournament,
      joinedTeamsCount: teams.length,
      approvedTeamsCount: teams.filter((t) => t.status === 'Approved').length,
      pendingTeamsCount: teams.filter((t) => t.status === 'Pending').length,
      matchesCount: matches.length,
      liveMatchExists: matches.some((m) => m.status === 'Ongoing'),
      revenue: teams.filter((t) => t.status === 'Approved').length * (tournament.entryFee || 0),
      progressPercentage: tournament.maxTeams > 0 ? Math.min((teams.length / tournament.maxTeams) * 100, 100) : 0,
      teams,
      matches,
      standings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a tournament
// @route   POST /api/tournaments
export const createTournament = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      throw new Error(errors.array()[0].msg);
    }
    const { name, sport, format, venue, startDate, endDate, registrationDeadline, rules, entryFee, prizePool, maxTeams, banner, description } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const tournament = new Tournament({
      name, slug, sport, format, venue, startDate, endDate, registrationDeadline,
      rules, entryFee: entryFee || 0, prizePool: prizePool || 0, maxTeams,
      banner: banner || '', description: description || '',
      manager: req.user._id,
      status: ['Admin', 'Super Admin'].includes(req.user.role) ? 'Open' : 'Draft',
      isApproved: ['Admin', 'Super Admin'].includes(req.user.role),
      visibility: req.body.visibility || 'Public',
      inviteCode: makeCode('INV'),
      qrJoinCode: makeCode('QR'),
      inviteLink: `/join/${slug}`,
      venues: req.body.venues || [venue],
      allowWaitlist: req.body.allowWaitlist ?? true,
    });

    const created = await tournament.save();
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a tournament
// @route   PUT /api/tournaments/:id
export const updateTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    // Only Admin or the tournament manager can update
    if (!isManagerOfTournament(req.user, tournament)) {
      res.status(403);
      throw new Error('Not authorized to update this tournament');
    }
    const fields = ['name', 'sport', 'format', 'venue', 'venues', 'startDate', 'endDate', 'registrationDeadline', 'rules', 'entryFee', 'prizePool', 'maxTeams', 'banner', 'status', 'description', 'visibility', 'allowWaitlist'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) tournament[f] = req.body[f];
    });
    if (req.body.name) {
      tournament.slug = req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    const updated = await tournament.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a tournament (Admin only)
// @route   DELETE /api/tournaments/:id
export const deleteTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    await tournament.deleteOne();
    res.json({ message: 'Tournament removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a tournament (Admin only)
// @route   PUT /api/tournaments/:id/approve
export const approveTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    tournament.isApproved = true;
    tournament.approvedBy = req.user._id;
    tournament.status = 'Open';
    await tournament.save();
    res.json({ message: 'Tournament approved', tournament });
  } catch (error) {
    next(error);
  }
};

export const generateJoinAssets = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    if (!isManagerOfTournament(req.user, tournament)) {
      res.status(403);
      throw new Error('Not authorized');
    }
    tournament.inviteCode = makeCode('INV');
    tournament.qrJoinCode = makeCode('QR');
    tournament.inviteLink = `/join/${tournament.slug}?code=${tournament.inviteCode}`;
    await tournament.save();
    res.json({
      inviteCode: tournament.inviteCode,
      qrJoinCode: tournament.qrJoinCode,
      inviteLink: tournament.inviteLink,
    });
  } catch (error) {
    next(error);
  }
};

export const joinByInvite = async (req, res, next) => {
  try {
    const { inviteCode, teamName } = req.body;
    const tournament = await Tournament.findOne({ inviteCode });
    if (!tournament) {
      res.status(404);
      throw new Error('Invalid invite code');
    }
    if (tournament.visibility === 'Private') {
      res.status(403);
      throw new Error('Tournament is private');
    }
    const count = await Team.countDocuments({ tournament: tournament._id, status: { $ne: 'Rejected' } });
    const team = await Team.create({
      name: teamName,
      manager: req.user._id,
      tournament: tournament._id,
      status: tournament.visibility === 'InviteOnly' ? 'Pending' : 'Approved',
      inviteStatus: 'Accepted',
    });
    if (count >= tournament.maxTeams && tournament.allowWaitlist) {
      team.isWaitlisted = true;
      team.status = 'Pending';
      await team.save();
      tournament.waitlist.push(team._id);
      await tournament.save();
    }
    await Notification.create({
      user: tournament.manager,
      title: 'New team joined via invite',
      message: `${team.name} requested access to ${tournament.name}`,
      type: 'general',
    });
    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
};

export const cloneTournament = async (req, res, next) => {
  try {
    const source = await Tournament.findById(req.params.id);
    if (!source) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    if (!isManagerOfTournament(req.user, source)) {
      res.status(403);
      throw new Error('Not authorized');
    }
    const cloneName = req.body.name || `${source.name} Copy`;
    const clone = await Tournament.create({
      ...source.toObject(),
      _id: undefined,
      name: cloneName,
      slug: `${cloneName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      status: 'Draft',
      isApproved: false,
      archivedAt: undefined,
      clonedFrom: source._id,
      inviteCode: makeCode('INV'),
      qrJoinCode: makeCode('QR'),
      inviteLink: `/join/${source.slug}`,
      createdAt: undefined,
      updatedAt: undefined,
    });
    res.status(201).json(clone);
  } catch (error) {
    next(error);
  }
};

export const archiveTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    if (!isManagerOfTournament(req.user, tournament)) {
      res.status(403);
      throw new Error('Not authorized');
    }
    tournament.status = 'Completed';
    tournament.archivedAt = new Date();
    await tournament.save();
    res.json({ message: 'Tournament archived', tournament });
  } catch (error) {
    next(error);
  }
};

export const randomDraw = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    if (!isManagerOfTournament(req.user, tournament)) {
      res.status(403);
      throw new Error('Not authorized');
    }
    const teams = await Team.find({ tournament: tournament._id, status: 'Approved' });
    const shuffled = [...teams].sort(() => Math.random() - 0.5);
    tournament.bracketSeeds = shuffled.map((team, index) => ({ team: team._id, seed: index + 1 }));
    await tournament.save();
    res.json({ seeds: tournament.bracketSeeds });
  } catch (error) {
    next(error);
  }
};

export const rescheduleMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.matchId).populate('tournament');
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    if (!isManagerOfTournament(req.user, match.tournament)) {
      res.status(403);
      throw new Error('Not authorized');
    }
    const newStartTime = new Date(req.body.startTime);
    const sameVenueConflict = await Match.findOne({
      _id: { $ne: match._id },
      tournament: match.tournament._id,
      venue: req.body.venue || match.venue,
      startTime: { $gte: new Date(newStartTime.getTime() - 90 * 60000), $lte: new Date(newStartTime.getTime() + 90 * 60000) },
    });
    if (sameVenueConflict) {
      res.status(400);
      throw new Error('Scheduling conflict detected at selected venue/time');
    }
    match.rescheduleHistory.push({
      oldStartTime: match.startTime,
      newStartTime,
      reason: req.body.reason || 'Schedule adjustment',
      changedBy: req.user._id,
    });
    match.startTime = newStartTime;
    if (req.body.venue) match.venue = req.body.venue;
    await match.save();
    res.json(match);
  } catch (error) {
    next(error);
  }
};
