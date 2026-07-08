import Standings from '../models/Standings.js';
import Match from '../models/Match.js';
import Player from '../models/Player.js';

// @desc    Get standings for a tournament
// @route   GET /api/standings/:tournamentId
export const getStandings = async (req, res, next) => {
  try {
    const standings = await Standings.find({ tournament: req.params.tournamentId })
      .populate('team', 'name logo color')
      .sort({ points: -1, goalDifference: -1, goalsFor: -1 });
    const playerStats = await Player.aggregate([
      { $match: {} },
      { $project: { name: 1, team: 1, goals: '$stats.goals', assists: '$stats.assists', mvpAwards: 1 } },
      { $sort: { goals: -1 } },
      { $limit: 10 },
    ]);
    const topAssists = [...playerStats].sort((a, b) => b.assists - a.assists).slice(0, 10);
    const mvpRankings = [...playerStats].sort((a, b) => b.mvpAwards - a.mvpAwards).slice(0, 10);
    res.json({ standings, topScorers: playerStats, topAssists, mvpRankings });
  } catch (error) {
    next(error);
  }
};

export const getLeaderboardInsights = async (req, res, next) => {
  try {
    const tournamentId = req.params.tournamentId;
    const standings = await Standings.find({ tournament: tournamentId })
      .populate('team', 'name logo color')
      .sort({ points: -1, goalDifference: -1, nrr: -1, goalsFor: -1 });
    const matches = await Match.find({ tournament: tournamentId, status: 'Completed' }).sort({ updatedAt: -1 }).limit(100);
    const completionRateBase = await Match.countDocuments({ tournament: tournamentId });
    const completionRate = completionRateBase ? (matches.length / completionRateBase) * 100 : 0;
    const formMap = {};
    for (const match of matches) {
      const a = match.teamA.toString();
      const b = match.teamB.toString();
      formMap[a] = formMap[a] || [];
      formMap[b] = formMap[b] || [];
      if (match.scoreA > match.scoreB) {
        formMap[a].push('W'); formMap[b].push('L');
      } else if (match.scoreA < match.scoreB) {
        formMap[a].push('L'); formMap[b].push('W');
      } else {
        formMap[a].push('D'); formMap[b].push('D');
      }
    }
    const enriched = standings.map((row) => ({
      ...row.toObject(),
      recentForm: (formMap[row.team?._id?.toString()] || []).slice(0, 5),
    }));
    res.json({ standings: enriched, completionRate });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset standings for a tournament (Admin only)
// @route   DELETE /api/standings/:tournamentId
export const resetStandings = async (req, res, next) => {
  try {
    await Standings.deleteMany({ tournament: req.params.tournamentId });
    res.json({ message: 'Standings reset successfully' });
  } catch (error) {
    next(error);
  }
};
