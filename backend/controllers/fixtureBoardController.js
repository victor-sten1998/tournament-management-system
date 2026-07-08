import Match from '../models/Match.js';
import Tournament from '../models/Tournament.js';

const hasConflict = async ({ tournamentId, venue, startTime, excludeMatchId }) => {
  const windowStart = new Date(new Date(startTime).getTime() - 90 * 60000);
  const windowEnd = new Date(new Date(startTime).getTime() + 90 * 60000);
  return Match.findOne({
    tournament: tournamentId,
    venue,
    _id: { $ne: excludeMatchId },
    startTime: { $gte: windowStart, $lte: windowEnd },
    status: { $ne: 'Cancelled' },
  });
};

export const getFixtureBoard = async (req, res, next) => {
  try {
    const matches = await Match.find({ tournament: req.params.tournamentId })
      .populate('teamA teamB referee', 'name')
      .sort({ startTime: 1 });
    res.json(matches);
  } catch (error) {
    next(error);
  }
};

export const dragRescheduleFixture = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.matchId);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    const newStartTime = req.body.startTime ? new Date(req.body.startTime) : match.startTime;
    const newVenue = req.body.venue || match.venue;
    const conflict = await hasConflict({
      tournamentId: match.tournament,
      venue: newVenue,
      startTime: newStartTime,
      excludeMatchId: match._id,
    });
    if (conflict) {
      res.status(400);
      throw new Error('Venue slot conflict detected');
    }
    match.rescheduleHistory.push({
      oldStartTime: match.startTime,
      newStartTime,
      reason: req.body.reason || 'Drag-drop reschedule',
      changedBy: req.user._id,
    });
    match.startTime = newStartTime;
    match.venue = newVenue;
    await match.save();
    res.json(match);
  } catch (error) {
    next(error);
  }
};

export const assignReferee = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.matchId);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    match.referee = req.body.refereeId;
    await match.save();
    res.json(match);
  } catch (error) {
    next(error);
  }
};

export const bulkGenerateFixtures = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.tournamentId);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const template = req.body.fixtures || [];
    const docs = template.map((fixture, idx) => ({
      tournament: tournament._id,
      teamA: fixture.teamA,
      teamB: fixture.teamB,
      startTime: fixture.startTime,
      venue: fixture.venue || tournament.venues?.[idx % (tournament.venues?.length || 1)] || tournament.venue,
      round: fixture.round || 'Bulk Scheduled',
      status: fixture.status || 'Scheduled',
      matchNumber: fixture.matchNumber || idx + 1000,
    }));
    if (!docs.length) {
      res.status(400);
      throw new Error('fixtures array is required');
    }
    const inserted = await Match.insertMany(docs);
    res.status(201).json({ inserted: inserted.length });
  } catch (error) {
    next(error);
  }
};

export const setRainDelay = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.matchId);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    match.status = req.body.postponed ? 'Cancelled' : 'Paused';
    match.events.push({
      type: 'Custom',
      description: req.body.postponed ? 'Match postponed due to rain' : 'Rain delay in progress',
      time: match.matchTime?.elapsedSeconds || 0,
    });
    await match.save();
    res.json(match);
  } catch (error) {
    next(error);
  }
};
