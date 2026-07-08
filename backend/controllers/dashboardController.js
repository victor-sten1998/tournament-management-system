import Tournament from '../models/Tournament.js';
import Team from '../models/Team.js';
import Player from '../models/Player.js';
import Match from '../models/Match.js';
import User from '../models/User.js';
import { normalizeRole } from '../utils/authHelpers.js';

export const getDashboardStats = async (req, res) => {
  try {
    const role = normalizeRole(req.user.role);
    const userId = req.user._id;

    let stats = {};
    let liveMatches = [];
    let pendingApprovals = [];
    let recentMatches = [];

    if (role === 'Super Admin' || role === 'Organizer' || role === 'Referee') {
      const tournamentFilter = role === 'Super Admin' ? {} : { manager: userId };

      const [
        totalTournaments,
        activeTournaments,
        totalTeams,
        totalPlayers,
        totalUsers,
        matchesCompleted,
        upcomingMatches,
        liveMatchDocs,
        pendingTeams,
        completedMatches,
      ] = await Promise.all([
        Tournament.countDocuments(tournamentFilter),
        Tournament.countDocuments({ ...tournamentFilter, status: { $in: ['Active', 'Ongoing', 'Open'] } }),
        Team.countDocuments(role === 'Super Admin' ? {} : { tournament: { $in: await Tournament.find(tournamentFilter).distinct('_id') } }),
        Player.countDocuments(),
        User.countDocuments(),
        Match.countDocuments({ status: 'Completed' }),
        Match.countDocuments({ status: 'Scheduled' }),
        Match.find({ status: 'Ongoing' }).populate('teamA teamB', 'name logo color').populate('tournament', 'name sport').limit(5),
        Team.find({ status: 'Pending' }).populate('tournament', 'name sport').populate('manager', 'name email').limit(10),
        Match.find({ status: 'Completed' }).populate('teamA teamB', 'name logo').populate('tournament', 'name sport').sort({ updatedAt: -1 }).limit(5),
      ]);

      // Revenue from entry fees
      const tournamentsWithFees = await Tournament.find(tournamentFilter).select('entryFee');
      const tournamentIds = tournamentsWithFees.map(t => t._id);
      const feeMap = Object.fromEntries(tournamentsWithFees.map(t => [t._id.toString(), t.entryFee]));
      const approvedTeams = await Team.find({ tournament: { $in: tournamentIds }, status: 'Approved' }).select('tournament');
      const revenue = approvedTeams.reduce((sum, team) => sum + (feeMap[team.tournament.toString()] || 0), 0);

      stats = { totalTournaments, activeTournaments, totalTeams, totalPlayers, totalUsers, matchesCompleted, upcomingMatches, revenue };
      liveMatches = liveMatchDocs;
      pendingApprovals = pendingTeams;
      recentMatches = completedMatches;
    } else {
      // User / Team Manager
      const userTeams = await Team.find({ manager: userId }).select('_id tournament');
      const teamIds = userTeams.map(t => t._id);
      const tournamentIds = [...new Set(userTeams.map(t => t.tournament?.toString()))];

      const [myTeams, myPlayers, upcoming, completed, live] = await Promise.all([
        Team.countDocuments({ manager: userId }),
        Player.countDocuments({ team: { $in: teamIds } }),
        Match.countDocuments({ $or: [{ teamA: { $in: teamIds } }, { teamB: { $in: teamIds } }], status: 'Scheduled' }),
        Match.countDocuments({ $or: [{ teamA: { $in: teamIds } }, { teamB: { $in: teamIds } }], status: 'Completed' }),
        Match.find({ $or: [{ teamA: { $in: teamIds } }, { teamB: { $in: teamIds } }], status: 'Ongoing' })
          .populate('teamA teamB', 'name logo color').populate('tournament', 'name sport').limit(3),
      ]);

      stats = { totalTeams: myTeams, totalPlayers: myPlayers, upcomingMatches: upcoming, matchesCompleted: completed, totalTournaments: tournamentIds.length };
      liveMatches = live;
      recentMatches = await Match.find({ $or: [{ teamA: { $in: teamIds } }, { teamB: { $in: teamIds } }], status: 'Completed' })
        .populate('teamA teamB', 'name logo').populate('tournament', 'name sport').sort({ updatedAt: -1 }).limit(5);
    }

    // Sport distribution chart
    const sportDistribution = await Tournament.aggregate([
      { $group: { _id: '$sport', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } }
    ]);

    // Monthly tournament registrations (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyData = await Tournament.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const registrationTrend = monthlyData.map(m => ({
      month: months[m._id.month - 1],
      tournaments: m.count,
    }));

    // Revenue by tournament (top 5)
    const topTournaments = await Tournament.find({}).select('name entryFee').limit(5);
    const revenueData = await Promise.all(
      topTournaments.map(async (t) => {
        const approved = await Team.countDocuments({ tournament: t._id, status: 'Approved' });
        return { name: t.name.substring(0, 20), revenue: approved * (t.entryFee || 0) };
      })
    );

    res.json({
      kpis: stats,
      liveMatches,
      pendingApprovals,
      recentMatches,
      charts: {
        sportDistribution,
        registrationTrend,
        revenueData,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server Error Fetching Stats', error: error.message });
  }
};
