import Tournament from '../models/Tournament.js';
import Team from '../models/Team.js';
import Match from '../models/Match.js';
import Player from '../models/Player.js';
import mongoose from 'mongoose';

const deterministicHash = (value) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) % 100000;
  return hash;
};

const scoreTeamStrength = (team, players) => {
  const roster = players.filter((player) => player.team.toString() === team._id.toString());
  const avgRating = roster.length ? roster.reduce((sum, player) => sum + (player.ratingScore || 7), 0) / roster.length : 7;
  const formBonus = (team.stats?.wins || 0) * 1.5 - (team.stats?.losses || 0);
  return Number((avgRating * 10 + formBonus + (team.rankingPoints || 0) / 10).toFixed(2));
};

export const getAiInsights = async (req, res, next) => {
  try {
    const key = req.params.tournamentId;
    const tournamentDoc = mongoose.Types.ObjectId.isValid(key)
      ? await Tournament.findById(key)
      : await Tournament.findOne({ slug: key });
    const tournamentId = tournamentDoc?._id;
    const [tournament, teams, players, matches] = await Promise.all([
      Promise.resolve(tournamentDoc),
      Team.find({ tournament: tournamentId, status: 'Approved' }),
      Player.find({}),
      Match.find({ tournament: tournamentId }),
    ]);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const strength = teams.map((team) => ({
      teamId: team._id,
      teamName: team.name,
      strength: scoreTeamStrength(team, players),
    })).sort((a, b) => b.strength - a.strength);
    const predictedWinner = strength[0] || null;
    const upcomingMatches = matches.filter((match) => match.status === 'Scheduled');
    const difficulty = upcomingMatches.map((match) => {
      const a = strength.find((row) => row.teamId.toString() === match.teamA?.toString());
      const b = strength.find((row) => row.teamId.toString() === match.teamB?.toString());
      const diff = Math.abs((a?.strength || 50) - (b?.strength || 50));
      return {
        matchId: match._id,
        difficultyScore: Number((100 - Math.min(diff * 2, 95)).toFixed(2)),
      };
    });
    const attendanceForecast = Number((teams.length * 75 + deterministicHash(tournament.name) % 400).toFixed(0));
    const scheduleRiskAlerts = upcomingMatches
      .filter((match) => {
        const sameTime = upcomingMatches.filter((m) => (
          m._id.toString() !== match._id.toString()
          && m.venue === match.venue
          && Math.abs(new Date(m.startTime).getTime() - new Date(match.startTime).getTime()) < 90 * 60000
        ));
        return sameTime.length > 0;
      })
      .map((match) => ({ matchId: match._id, risk: 'Venue conflict risk' }));
    res.json({
      predictedWinner,
      teamStrength: strength,
      matchDifficulty: difficulty,
      suggestedLineups: strength.slice(0, 4).map((team) => ({ team: team.teamName, suggestion: 'Use balanced 4-3-3 with high press for first half' })),
      attendanceForecast,
      scheduleRiskAlerts,
    });
  } catch (error) {
    next(error);
  }
};
