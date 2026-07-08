import Tournament from '../models/Tournament.js';
import Team from '../models/Team.js';
import Player from '../models/Player.js';
import Match from '../models/Match.js';
import Standings from '../models/Standings.js';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import Payment from '../models/Payment.js';
import AuditLog from '../models/AuditLog.js';

// @desc   Get tournament report data (for PDF generation on frontend)
// @route  GET /api/reports/tournament/:id
export const getTournamentReport = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate('manager', 'name email')
      .populate('approvedBy', 'name')
      .lean();

    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }

    const teams = await Team.find({ tournament: req.params.id, status: 'Approved' })
      .populate('manager', 'name email')
      .lean();

    const matches = await Match.find({ tournament: req.params.id })
      .populate('teamA', 'name')
      .populate('teamB', 'name')
      .populate('winner', 'name')
      .lean();

    const standings = await Standings.find({ tournament: req.params.id })
      .populate('team', 'name color')
      .sort({ points: -1, goalDifference: -1 })
      .lean();

    const teamIds = teams.map(t => t._id);
    const topScorers = await Player.find({ team: { $in: teamIds } })
      .populate('team', 'name')
      .sort({ 'stats.goals': -1 })
      .limit(10)
      .lean();

    const stats = {
      totalTeams: teams.length,
      totalMatches: matches.length,
      completedMatches: matches.filter(m => m.status === 'Completed').length,
      scheduledMatches: matches.filter(m => m.status === 'Scheduled').length,
      totalGoals: matches.reduce((s, m) => s + (m.scoreA || 0) + (m.scoreB || 0), 0),
      revenue: teams.length * (tournament.entryFee || 0),
      champion: standings[0]?.team?.name || 'TBD',
    };

    res.json({
      tournament,
      teams,
      matches,
      standings,
      topScorers,
      stats,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get platform user analytics (Admin only)
// @route  GET /api/reports/users
export const getUserAnalyticsReport = async (req, res, next) => {
  try {
    const [users, tournaments, teams, matches, tickets, payments] = await Promise.all([
      User.find({}).select('-password').lean(),
      Tournament.find({}).lean(),
      Team.find({}).lean(),
      Match.find({}).lean(),
      Ticket.find({}).lean(),
      Payment.find({}).lean(),
    ]);

    const roleBreakdown = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    const bannedCount = users.filter(u => u.isBanned).length;
    const activeCount = users.filter(u => !u.isBanned).length;

    // Monthly signups last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const recentSignups = users.filter(u => new Date(u.createdAt) >= sixMonthsAgo);
    const monthlySignups = {};
    recentSignups.forEach(u => {
      const key = new Date(u.createdAt).toLocaleString('en-US', { month: 'short', year: '2-digit' });
      monthlySignups[key] = (monthlySignups[key] || 0) + 1;
    });

    res.json({
      totals: {
        users: users.length,
        activeUsers: activeCount,
        bannedUsers: bannedCount,
        tournaments: tournaments.length,
        teams: teams.length,
        matches: matches.length,
        completedMatches: matches.filter(m => m.status === 'Completed').length,
        ticketsIssued: tickets.length,
        checkedIn: tickets.filter((ticket) => ticket.status === 'CheckedIn').length,
        grossRevenue: payments.filter((payment) => payment.status === 'Completed').reduce((sum, payment) => sum + payment.amount, 0),
      },
      roleBreakdown,
      monthlySignups: Object.entries(monthlySignups).map(([month, count]) => ({ month, count })),
      recentUsers: users.slice(-10).reverse(),
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getAdvancedAnalytics = async (req, res, next) => {
  try {
    const [users, tournaments, matches, teams, payments, tickets] = await Promise.all([
      User.find({}).lean(),
      Tournament.find({}).lean(),
      Match.find({}).lean(),
      Team.find({}).lean(),
      Payment.find({}).lean(),
      Ticket.find({}).lean(),
    ]);
    const completedMatches = matches.filter((match) => match.status === 'Completed').length;
    const participationTrends = await Tournament.aggregate([
      { $group: { _id: '$sport', tournaments: { $sum: 1 }, avgPrizePool: { $avg: '$prizePool' } } },
      { $sort: { tournaments: -1 } },
    ]);
    const userGrowth = await User.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          users: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
    const revenueTrends = await Payment.aggregate([
      { $match: { status: 'Completed' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          amount: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
    const engagement = {
      ticketCheckinRate: tickets.length ? (tickets.filter((ticket) => ticket.status === 'CheckedIn').length / tickets.length) * 100 : 0,
      matchCompletionRate: matches.length ? (completedMatches / matches.length) * 100 : 0,
    };
    res.json({
      totals: { users: users.length, tournaments: tournaments.length, teams: teams.length, matches: matches.length, completedMatches },
      participationTrends,
      userGrowth,
      revenueTrends,
      engagement,
    });
  } catch (error) {
    next(error);
  }
};

export const exportStandingsCsv = async (req, res, next) => {
  try {
    const standings = await Standings.find({ tournament: req.params.id }).populate('team', 'name');
    const csv = ['Team,Played,Won,Drawn,Lost,GF,GA,GD,Points,NRR'];
    standings.forEach((row) => {
      csv.push(`${row.team?.name || 'Unknown'},${row.played},${row.won},${row.drawn},${row.lost},${row.goalsFor},${row.goalsAgainst},${row.goalDifference},${row.points},${row.nrr}`);
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=standings-${req.params.id}.csv`);
    res.send(csv.join('\n'));
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({}).populate('user', 'name role').sort({ createdAt: -1 }).limit(200);
    res.json(logs);
  } catch (error) {
    next(error);
  }
};
