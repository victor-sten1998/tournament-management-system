import Team from '../models/Team.js';
import Tournament from '../models/Tournament.js';
import Player from '../models/Player.js';
import Standings from '../models/Standings.js';

// @desc    Get all teams for a tournament
// @route   GET /api/teams/tournament/:tournamentId
export const getTeamsByTournament = async (req, res, next) => {
  try {
    const teams = await Team.find({ tournament: req.params.tournamentId })
      .populate('manager', 'name email avatar')
      .populate('captain', 'name photo jerseyNumber')
      .sort({ createdAt: -1 });
    res.json(teams);
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's teams
// @route   GET /api/teams/my
export const getMyTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({ manager: req.user._id })
      .populate('tournament', 'name sport status')
      .sort({ createdAt: -1 });
    res.json(teams);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all teams (paginated)
// @route   GET /api/teams
export const getAllTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({})
      .populate('tournament', 'name sport')
      .populate('manager', 'name email')
      .sort({ createdAt: -1 });
    res.json(teams);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single team with players
// @route   GET /api/teams/:id
export const getTeamById = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('tournament', 'name sport status venue')
      .populate('manager', 'name email avatar')
      .populate('captain', 'name photo jerseyNumber');
    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }
    const players = await Player.find({ team: req.params.id }).sort({ jerseyNumber: 1 });
    res.json({ ...team.toObject(), players });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a team
// @route   POST /api/teams
export const createTeam = async (req, res, next) => {
  try {
    const { name, tournament, logo, color, homeCity } = req.body;
    if (!name || !tournament) {
      res.status(400);
      throw new Error('Team name and tournament are required');
    }
    const teamExists = await Team.findOne({ name, tournament });
    if (teamExists) {
      res.status(400);
      throw new Error('A team with this name already exists in the tournament');
    }
    const tournamentDoc = await Tournament.findById(tournament);
    if (!tournamentDoc) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const currentTeams = await Team.countDocuments({ tournament });
    if (currentTeams >= tournamentDoc.maxTeams) {
      res.status(400);
      throw new Error('Tournament has reached maximum team limit');
    }
    const team = await Team.create({
      name, tournament, logo: logo || '', color: color || '#06b6d4', homeCity: homeCity || '',
      manager: req.user._id,
      status: (['Super Admin', 'Admin'].includes(req.user.role) || ['Organizer', 'Tournament Manager'].includes(req.user.role)) ? 'Approved' : 'Pending',
    });
    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
};

// @desc    Join a tournament (any user can apply)
// @route   POST /api/teams/join
export const joinTournament = async (req, res, next) => {
  try {
    const { tournamentId, teamName, logo } = req.body;
    if (!tournamentId || !teamName) {
      res.status(400);
      throw new Error('Tournament ID and team name are required');
    }
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    if (!['Open', 'Draft'].includes(tournament.status)) {
      res.status(400);
      throw new Error('Tournament is not open for registration');
    }
    const registrationDeadline = tournament.registrationDeadline;
    if (registrationDeadline && new Date() > registrationDeadline) {
      res.status(400);
      throw new Error('Registration deadline has passed');
    }
    const teamExists = await Team.findOne({ name: teamName, tournament: tournamentId });
    if (teamExists) {
      res.status(400);
      throw new Error('Team name already taken in this tournament');
    }
    const userTeamExists = await Team.findOne({ manager: req.user._id, tournament: tournamentId });
    if (userTeamExists) {
      res.status(400);
      throw new Error('You already have a team registered in this tournament');
    }
    const currentTeams = await Team.countDocuments({ tournament: tournamentId });
    if (currentTeams >= tournament.maxTeams) {
      res.status(400);
      throw new Error('Tournament is full');
    }
    const team = await Team.create({
      name: teamName, tournament: tournamentId, logo: logo || '',
      manager: req.user._id, status: 'Pending',
    });
    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
};

// @desc    Update team details
// @route   PUT /api/teams/:id
export const updateTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }
    if (!['Super Admin', 'Admin'].includes(req.user.role) && team.manager.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this team');
    }
    const { name, logo, color, homeCity, captain } = req.body;
    if (name) team.name = name;
    if (logo !== undefined) team.logo = logo;
    if (color) team.color = color;
    if (homeCity) team.homeCity = homeCity;
    if (captain) team.captain = captain;
    if (['Super Admin', 'Admin'].includes(req.user.role) && req.body.status) team.status = req.body.status;
    const updated = await team.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a team
// @route   PUT /api/teams/:id/approve
export const approveTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id).populate('tournament');
    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }
    const isTournamentManager = ['Organizer', 'Tournament Manager'].includes(req.user.role) &&
      team.tournament.manager?.toString() === req.user._id.toString();
    if (!['Super Admin', 'Admin'].includes(req.user.role) && !isTournamentManager) {
      res.status(403);
      throw new Error('Not authorized to approve this team');
    }
    team.status = 'Approved';
    await team.save();
    // Initialize standings entry
    await Standings.findOneAndUpdate(
      { tournament: team.tournament._id, team: team._id },
      { $setOnInsert: { tournament: team.tournament._id, team: team._id } },
      { upsert: true, new: true }
    );
    res.json({ message: 'Team approved successfully', team });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a team
// @route   PUT /api/teams/:id/reject
export const rejectTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id).populate('tournament');
    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }
    const isTournamentManager = ['Organizer', 'Tournament Manager'].includes(req.user.role) &&
      team.tournament.manager?.toString() === req.user._id.toString();
    if (!['Super Admin', 'Admin'].includes(req.user.role) && !isTournamentManager) {
      res.status(403);
      throw new Error('Not authorized to reject this team');
    }
    team.status = 'Rejected';
    await team.save();
    res.json({ message: 'Team rejected', team });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a team
// @route   DELETE /api/teams/:id
export const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }
    if (!['Super Admin', 'Admin'].includes(req.user.role) && team.manager.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this team');
    }
    await Player.deleteMany({ team: team._id });
    await Standings.deleteMany({ team: team._id });
    await team.deleteOne();
    res.json({ message: 'Team and its players removed' });
  } catch (error) {
    next(error);
  }
};
