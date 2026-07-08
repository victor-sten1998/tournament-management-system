import Player from '../models/Player.js';
import Team from '../models/Team.js';

// @desc    Get players by team
// @route   GET /api/players/team/:teamId
export const getPlayersByTeam = async (req, res, next) => {
  try {
    const players = await Player.find({ team: req.params.teamId }).sort({ jerseyNumber: 1 });
    res.json(players);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all players
// @route   GET /api/players
export const getAllPlayers = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 100;
    const skip = (page - 1) * limit;
    const players = await Player.find({})
      .populate('team', 'name tournament')
      .sort({ 'stats.goals': -1 })
      .skip(skip)
      .limit(limit);
    const total = await Player.countDocuments();
    res.json({ players, page, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single player
// @route   GET /api/players/:id
export const getPlayerById = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id).populate('team', 'name logo tournament');
    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }
    res.json(player);
  } catch (error) {
    next(error);
  }
};

// @desc    Create player
// @route   POST /api/players
export const createPlayer = async (req, res, next) => {
  try {
    const { name, team, photo, age, nationality, position, role, jerseyNumber, isCaptain } = req.body;
    if (!name || !team || !position || !jerseyNumber) {
      res.status(400);
      throw new Error('Name, team, position, and jersey number are required');
    }
    const teamDoc = await Team.findById(team);
    if (!teamDoc) {
      res.status(404);
      throw new Error('Team not found');
    }
    // Authorization: only team manager or admin
    if (!['Super Admin', 'Admin'].includes(req.user.role) && teamDoc.manager.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to add players to this team');
    }
    const jerseyExists = await Player.findOne({ team, jerseyNumber });
    if (jerseyExists) {
      res.status(400);
      throw new Error(`Jersey number ${jerseyNumber} is already taken`);
    }
    const player = await Player.create({
      name, team, photo: photo || '', age: age || 0, nationality: nationality || '',
      position, role: role || position, jerseyNumber,
      isCaptain: isCaptain || false,
    });
    // If marked as captain, update team
    if (isCaptain) {
      teamDoc.captain = player._id;
      await teamDoc.save();
    }
    res.status(201).json(player);
  } catch (error) {
    next(error);
  }
};

// @desc    Update player
// @route   PUT /api/players/:id
export const updatePlayer = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }
    const team = await Team.findById(player.team);
    if (!['Super Admin', 'Admin'].includes(req.user.role) && team?.manager.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this player');
    }
    const fields = ['name', 'photo', 'age', 'nationality', 'position', 'role', 'jerseyNumber', 'injuryStatus', 'isCaptain', 'ratingScore', 'stats'];
    fields.forEach(f => { if (req.body[f] !== undefined) player[f] = req.body[f]; });
    // Handle nested stats
    if (req.body.stats) {
      player.stats = { ...player.stats.toObject(), ...req.body.stats };
    }
    const updated = await player.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete player
// @route   DELETE /api/players/:id
export const deletePlayer = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }
    const team = await Team.findById(player.team);
    if (!['Super Admin', 'Admin'].includes(req.user.role) && team?.manager.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this player');
    }
    await player.deleteOne();
    res.json({ message: 'Player removed' });
  } catch (error) {
    next(error);
  }
};

export const getPlayerCareer = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id)
      .populate('team', 'name logo')
      .populate('transferHistory.fromTeam transferHistory.toTeam', 'name');
    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }
    const achievements = [];
    if ((player.stats?.goals || 0) >= 10) achievements.push('Goal Machine');
    if ((player.stats?.assists || 0) >= 8) achievements.push('Playmaker');
    if ((player.mvpAwards || 0) >= 3) achievements.push('MVP Elite');
    const trophyCabinet = [
      ...(player.awards || []).map((award) => ({ title: award.title, date: award.date })),
      ...(player.mvpAwards ? [{ title: `${player.mvpAwards}x MVP Awards`, date: new Date() }] : []),
    ];
    const rankingTimeline = Array.from({ length: 6 }).map((_, idx) => ({
      month: idx + 1,
      rank: Math.max(1, 50 - idx * 5 - Math.floor(player.ratingScore || 7)),
    }));
    res.json({
      player,
      career: {
        statsHistory: player.stats,
        trophyCabinet,
        achievements,
        transferHistory: player.transferHistory || [],
        rankingTimeline,
      },
    });
  } catch (error) {
    next(error);
  }
};
