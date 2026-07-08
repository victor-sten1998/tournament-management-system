import Match from '../models/Match.js';
import Tournament from '../models/Tournament.js';
import mongoose from 'mongoose';

const chunk = (arr, size) => {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};

const roundName = (count) => {
  if (count === 2) return 'Final';
  if (count === 4) return 'Semi Final';
  if (count === 8) return 'Quarter Final';
  return `Round of ${count}`;
};

export const getBracket = async (req, res, next) => {
  try {
    const key = req.params.tournamentId;
    const tournament = mongoose.Types.ObjectId.isValid(key)
      ? await Tournament.findById(key).populate('bracketSeeds.team', 'name logo color')
      : await Tournament.findOne({ slug: key }).populate('bracketSeeds.team', 'name logo color');
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const matches = await Match.find({ tournament: tournament._id })
      .populate('teamA teamB winner', 'name logo color')
      .sort({ matchNumber: 1 });
    const rounds = {};
    matches.forEach((match) => {
      rounds[match.round] = rounds[match.round] || [];
      rounds[match.round].push(match);
    });
    res.json({
      format: tournament.format,
      seeds: tournament.bracketSeeds,
      rounds: Object.entries(rounds).map(([name, fixtures]) => ({ name, fixtures })),
      thirdPlacePlayoff: matches.find((match) => match.round === 'Third Place Playoff') || null,
    });
  } catch (error) {
    next(error);
  }
};

export const generateBracketTree = async (req, res, next) => {
  try {
    const key = req.params.tournamentId;
    const tournament = mongoose.Types.ObjectId.isValid(key)
      ? await Tournament.findById(key).populate('bracketSeeds.team')
      : await Tournament.findOne({ slug: key }).populate('bracketSeeds.team');
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    if (!['Knockout', 'Double Elimination', 'Group Stage + Knockout', 'Hybrid'].includes(tournament.format)) {
      res.status(400);
      throw new Error('Bracket tree can only be generated for knockout-oriented formats');
    }
    const seeded = tournament.bracketSeeds.filter((row) => row.team).sort((a, b) => a.seed - b.seed);
    if (seeded.length < 2) {
      res.status(400);
      throw new Error('At least two seeded teams are required');
    }
    await Match.deleteMany({ tournament: tournament._id, round: /Final|Semi|Quarter|Round of|Consolation|Third Place/i });
    const firstRoundName = roundName(seeded.length);
    const pairs = chunk(seeded, 2);
    const created = [];
    let matchNumber = 1;
    for (const pair of pairs) {
      if (!pair[1]) continue;
      created.push({
        tournament: tournament._id,
        teamA: pair[0].team._id,
        teamB: pair[1].team._id,
        startTime: new Date(tournament.startDate.getTime() + matchNumber * 60 * 60 * 1000),
        venue: tournament.venues?.[0] || tournament.venue,
        round: firstRoundName,
        matchNumber,
        status: 'Scheduled',
      });
      matchNumber += 1;
    }
    if (tournament.format === 'Double Elimination') {
      created.push({
        tournament: tournament._id,
        startTime: new Date(tournament.startDate.getTime() + matchNumber * 60 * 60 * 1000),
        venue: tournament.venues?.[0] || tournament.venue,
        round: 'Consolation Bracket',
        matchNumber,
        status: 'Scheduled',
      });
      matchNumber += 1;
    }
    created.push({
      tournament: tournament._id,
      startTime: new Date(tournament.startDate.getTime() + matchNumber * 60 * 60 * 1000),
      venue: tournament.venues?.[0] || tournament.venue,
      round: 'Third Place Playoff',
      matchNumber,
      status: 'Scheduled',
    });
    await Match.insertMany(created);
    res.status(201).json({ message: 'Bracket generated', count: created.length });
  } catch (error) {
    next(error);
  }
};

export const overrideBracketWinner = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.matchId);
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }
    if (!req.body.winnerTeamId) {
      res.status(400);
      throw new Error('winnerTeamId is required');
    }
    match.winner = req.body.winnerTeamId;
    match.status = 'Completed';
    await match.save();
    res.json(match);
  } catch (error) {
    next(error);
  }
};

export const autoProgressWinners = async (req, res, next) => {
  try {
    const key = req.params.tournamentId;
    const tournament = mongoose.Types.ObjectId.isValid(key)
      ? await Tournament.findById(key)
      : await Tournament.findOne({ slug: key });
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const completed = await Match.find({ tournament: tournament._id, status: 'Completed', winner: { $ne: null } }).sort({ matchNumber: 1 });
    const winners = completed.map((match) => match.winner).filter(Boolean);
    if (winners.length < 2) {
      res.status(400);
      throw new Error('Not enough completed matches for progression');
    }
    const existingFinal = await Match.findOne({ tournament: tournament._id, round: 'Final' });
    if (!existingFinal) {
      await Match.create({
        tournament: tournament._id,
        teamA: winners[0],
        teamB: winners[1],
        startTime: new Date(Date.now() + 3 * 60 * 60 * 1000),
        venue: tournament.venues?.[0] || tournament.venue,
        round: 'Final',
        matchNumber: 999,
        status: 'Scheduled',
      });
    }
    res.json({ message: 'Winner progression updated' });
  } catch (error) {
    next(error);
  }
};
