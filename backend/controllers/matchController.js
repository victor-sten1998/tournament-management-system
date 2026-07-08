import Match from '../models/Match.js';
import Team from '../models/Team.js';
import Tournament from '../models/Tournament.js';
import Standings from '../models/Standings.js';

// Helper: recalculate standings after match completion
const recalculateStandings = async (tournamentId, teamAId, teamBId, scoreA, scoreB) => {
  // Team A
  let sA = await Standings.findOne({ tournament: tournamentId, team: teamAId });
  if (!sA) sA = new Standings({ tournament: tournamentId, team: teamAId });
  sA.played += 1;
  sA.goalsFor = (sA.goalsFor || 0) + scoreA;
  sA.goalsAgainst = (sA.goalsAgainst || 0) + scoreB;
  if (scoreA > scoreB) { sA.won += 1; sA.points += 3; }
  else if (scoreA === scoreB) { sA.drawn += 1; sA.points += 1; }
  else { sA.lost += 1; }
  sA.goalDifference = sA.goalsFor - sA.goalsAgainst;
  await sA.save();

  // Team B
  let sB = await Standings.findOne({ tournament: tournamentId, team: teamBId });
  if (!sB) sB = new Standings({ tournament: tournamentId, team: teamBId });
  sB.played += 1;
  sB.goalsFor = (sB.goalsFor || 0) + scoreB;
  sB.goalsAgainst = (sB.goalsAgainst || 0) + scoreA;
  if (scoreB > scoreA) { sB.won += 1; sB.points += 3; }
  else if (scoreA === scoreB) { sB.drawn += 1; sB.points += 1; }
  else { sB.lost += 1; }
  sB.goalDifference = sB.goalsFor - sB.goalsAgainst;
  await sB.save();
};

// @desc    Get matches by tournament
// @route   GET /api/matches/tournament/:tournamentId
export const getMatchesByTournament = async (req, res, next) => {
  try {
    const matches = await Match.find({ tournament: req.params.tournamentId })
      .populate('teamA', 'name logo color')
      .populate('teamB', 'name logo color')
      .populate('winner', 'name')
      .sort({ startTime: 1 });
    res.json(matches);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all matches (with optional filters)
// @route   GET /api/matches
export const getAllMatches = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const matches = await Match.find(filter)
      .populate('teamA', 'name logo color')
      .populate('teamB', 'name logo color')
      .populate('tournament', 'name sport')
      .sort({ startTime: -1 })
      .limit(50);
    res.json(matches);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single match
// @route   GET /api/matches/:id
export const getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('teamA', 'name logo color')
      .populate('teamB', 'name logo color')
      .populate('tournament', 'name sport')
      .populate('events.player', 'name jerseyNumber')
      .populate('events.team', 'name')
      .populate('winner', 'name logo')
      .populate('mvp', 'name photo position');
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    res.json(match);
  } catch (error) {
    next(error);
  }
};

// @desc    Create match
// @route   POST /api/matches
export const createMatch = async (req, res, next) => {
  try {
    const { tournament, teamA, teamB, startTime, venue, round, matchNumber } = req.body;
    const match = new Match({ tournament, teamA, teamB, startTime, venue: venue || '', round: round || 'Round 1', matchNumber: matchNumber || 1 });
    const created = await match.save();
    const populated = await Match.findById(created._id)
      .populate('teamA', 'name logo color')
      .populate('teamB', 'name logo color');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update match score & standings
// @route   PUT /api/matches/:id/score
export const updateMatchScore = async (req, res, next) => {
  try {
    const { scoreA, scoreB, status, events, matchTime, mvp, summary, extendedScores, refereeNotes, statistics } = req.body;
    const match = await Match.findById(req.params.id);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }

    const wasCompleted = match.status === 'Completed';
    match.scoreA = scoreA !== undefined ? scoreA : match.scoreA;
    match.scoreB = scoreB !== undefined ? scoreB : match.scoreB;
    match.status = status || match.status;
    if (events) match.events = events;
    if (matchTime) match.matchTime = matchTime;
    if (mvp) match.mvp = mvp;
    if (summary) match.summary = summary;
    if (extendedScores) match.extendedScores = { ...match.extendedScores, ...extendedScores };
    if (refereeNotes !== undefined) match.refereeNotes = refereeNotes;
    if (statistics) match.statistics = { ...match.statistics, ...statistics };

    // Determine winner
    if (match.status === 'Completed') {
      if (match.scoreA > match.scoreB) match.winner = match.teamA;
      else if (match.scoreB > match.scoreA) match.winner = match.teamB;
    }

    await match.save();

    // Update standings only when newly completing
    if (!wasCompleted && match.status === 'Completed') {
      await recalculateStandings(match.tournament, match.teamA, match.teamB, match.scoreA, match.scoreB);
    }

    const updated = await Match.findById(match._id)
      .populate('teamA', 'name logo color')
      .populate('teamB', 'name logo color')
      .populate('winner', 'name');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Control match state (start/pause/resume/complete)
// @route   PUT /api/matches/:id/control
export const controlMatch = async (req, res, next) => {
  try {
    const { action } = req.body; // 'start', 'pause', 'resume', 'complete'
    const match = await Match.findById(req.params.id);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }

    const now = new Date();
    if (action === 'start') {
      match.status = 'Ongoing';
      match.matchTime.timerRunning = true;
      match.matchTime.lastStartedAt = now;
    } else if (action === 'pause') {
      if (match.matchTime.timerRunning && match.matchTime.lastStartedAt) {
        const elapsed = Math.floor((now - match.matchTime.lastStartedAt) / 1000);
        match.matchTime.elapsedSeconds = (match.matchTime.elapsedSeconds || 0) + elapsed;
      }
      match.status = 'Paused';
      match.matchTime.timerRunning = false;
    } else if (action === 'resume') {
      match.status = 'Ongoing';
      match.matchTime.timerRunning = true;
      match.matchTime.lastStartedAt = now;
    } else if (action === 'complete') {
      if (match.matchTime.timerRunning && match.matchTime.lastStartedAt) {
        const elapsed = Math.floor((now - match.matchTime.lastStartedAt) / 1000);
        match.matchTime.elapsedSeconds = (match.matchTime.elapsedSeconds || 0) + elapsed;
      }
      match.status = 'Completed';
      match.matchTime.timerRunning = false;
      if (match.scoreA > match.scoreB) match.winner = match.teamA;
      else if (match.scoreB > match.scoreA) match.winner = match.teamB;
      // Update standings
      await recalculateStandings(match.tournament, match.teamA, match.teamB, match.scoreA, match.scoreB);
    }

    await match.save();
    const updated = await Match.findById(match._id)
      .populate('teamA', 'name logo color')
      .populate('teamB', 'name logo color');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Add match event
// @route   POST /api/matches/:id/events
export const addMatchEvent = async (req, res, next) => {
  try {
    const { type, team, player, time, description } = req.body;
    const match = await Match.findById(req.params.id);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    match.events.push({ type, team, player, time, description, createdAt: new Date() });

    // Auto-update score on goal events
    if (type === 'Goal') {
      if (team && match.teamA.toString() === team.toString()) match.scoreA += 1;
      else if (team && match.teamB.toString() === team.toString()) match.scoreB += 1;
    }
    if (type === 'Foul') {
      if (team && match.teamA.toString() === team.toString()) match.statistics.foulsA += 1;
      else if (team && match.teamB.toString() === team.toString()) match.statistics.foulsB += 1;
    }
    if (type === 'Injury') {
      if (team && match.teamA.toString() === team.toString()) match.statistics.injuriesA += 1;
      else if (team && match.teamB.toString() === team.toString()) match.statistics.injuriesB += 1;
    }
    if (type === 'Substitution') {
      if (team && match.teamA.toString() === team.toString()) match.statistics.substitutionsA += 1;
      else if (team && match.teamB.toString() === team.toString()) match.statistics.substitutionsB += 1;
    }

    await match.save();
    res.json(match);
  } catch (error) {
    next(error);
  }
};

export const addMatchMedia = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    if (!req.body.url) {
      res.status(400);
      throw new Error('Media URL is required');
    }
    match.media.push({ url: req.body.url, kind: req.body.kind || 'image' });
    await match.save();
    res.json(match);
  } catch (error) {
    next(error);
  }
};

// @desc    Auto-generate fixtures
// @route   POST /api/matches/tournament/:tournamentId/generate
export const generateFixtures = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    const existing = await Match.countDocuments({ tournament: tournamentId });
    if (existing > 0) {
      res.status(400);
      throw new Error('Fixtures already generated for this tournament');
    }
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const teams = await Team.find({ tournament: tournamentId, status: 'Approved' });
    if (teams.length < 2) {
      res.status(400);
      throw new Error('Need at least 2 approved teams');
    }

    const matchDocs = [];
    let matchCounter = 1;
    const baseDate = new Date(tournament.startDate);

    if (tournament.format === 'Knockout') {
      // Knockout: pair teams sequentially
      for (let i = 0; i < teams.length - 1; i += 2) {
        if (teams[i + 1]) {
          const mt = new Date(baseDate.getTime() + matchCounter * 3 * 3600000);
          matchDocs.push(new Match({
            tournament: tournamentId, teamA: teams[i]._id, teamB: teams[i + 1]._id,
            startTime: mt, venue: tournament.venue || '', round: 'Round of ' + teams.length,
            matchNumber: matchCounter, status: 'Scheduled',
          }));
          matchCounter++;
        }
      }
    } else {
      // Round Robin (default)
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          const mt = new Date(baseDate.getTime() + matchCounter * 3 * 3600000);
          matchDocs.push(new Match({
            tournament: tournamentId, teamA: teams[i]._id, teamB: teams[j]._id,
            startTime: mt, venue: tournament.venue || '', round: 'Round 1',
            matchNumber: matchCounter, status: 'Scheduled',
          }));
          // Init standings
          await Standings.findOneAndUpdate(
            { tournament: tournamentId, team: teams[i]._id },
            { $setOnInsert: { tournament: tournamentId, team: teams[i]._id } },
            { upsert: true, new: true }
          );
          await Standings.findOneAndUpdate(
            { tournament: tournamentId, team: teams[j]._id },
            { $setOnInsert: { tournament: tournamentId, team: teams[j]._id } },
            { upsert: true, new: true }
          );
          matchCounter++;
        }
      }
    }

    await Match.insertMany(matchDocs);
    tournament.status = 'Active';
    await tournament.save();

    res.status(201).json({ message: `Generated ${matchDocs.length} fixtures successfully` });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete match
// @route   DELETE /api/matches/:id
export const deleteMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    await match.deleteOne();
    res.json({ message: 'Match deleted' });
  } catch (error) {
    next(error);
  }
};
