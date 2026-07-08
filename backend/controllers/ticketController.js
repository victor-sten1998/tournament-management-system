import Ticket from '../models/Ticket.js';
import Tournament from '../models/Tournament.js';

const randomCode = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

export const createTicket = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.body.tournament);
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }
    const passNumber = randomCode('PASS');
    const qrCode = randomCode('QR');
    const ticket = await Ticket.create({
      tournament: req.body.tournament,
      match: req.body.match || undefined,
      user: req.user._id,
      category: req.body.category || 'General',
      price: req.body.price || 0,
      passNumber,
      qrCode,
    });
    res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
};

export const getMyTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ user: req.user._id })
      .populate('tournament', 'name sport venue')
      .populate('match', 'startTime venue')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    next(error);
  }
};

export const checkInTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findOne({ qrCode: req.body.qrCode }).populate('user', 'name email');
    if (!ticket) {
      res.status(404);
      throw new Error('Ticket not found');
    }
    ticket.status = 'CheckedIn';
    ticket.checkedInAt = new Date();
    await ticket.save();
    res.json(ticket);
  } catch (error) {
    next(error);
  }
};

export const getTicketAnalytics = async (req, res, next) => {
  try {
    const [issued, checkedIn] = await Promise.all([
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'CheckedIn' }),
    ]);
    const byCategory = await Ticket.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, revenue: { $sum: '$price' } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ issued, checkedIn, attendanceRate: issued ? (checkedIn / issued) * 100 : 0, byCategory });
  } catch (error) {
    next(error);
  }
};
