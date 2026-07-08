import Payment from '../models/Payment.js';
import Expense from '../models/Expense.js';
import Sponsorship from '../models/Sponsorship.js';
import PrizePayout from '../models/PrizePayout.js';

const trx = () => `TRX-${Math.random().toString(36).slice(2, 12).toUpperCase()}`;

export const createEntryPayment = async (req, res, next) => {
  try {
    const payment = await Payment.create({
      user: req.user._id,
      team: req.body.team || undefined,
      tournament: req.body.tournament,
      amount: req.body.amount,
      status: req.body.status || 'Completed',
      paymentMethod: req.body.paymentMethod || 'Card',
      transactionId: trx(),
    });
    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
};

export const addSponsorship = async (req, res, next) => {
  try {
    const sponsor = await Sponsorship.create(req.body);
    res.status(201).json(sponsor);
  } catch (error) {
    next(error);
  }
};

export const addExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};

export const addPrizePayout = async (req, res, next) => {
  try {
    const payout = await PrizePayout.create(req.body);
    res.status(201).json(payout);
  } catch (error) {
    next(error);
  }
};

export const getFinanceDashboard = async (req, res, next) => {
  try {
    const tournament = req.query.tournament;
    const query = tournament ? { tournament } : {};
    const [payments, expenses, sponsors, payouts] = await Promise.all([
      Payment.find(query),
      Expense.find(query),
      Sponsorship.find(query),
      PrizePayout.find(query),
    ]);
    const revenue = payments.filter((p) => p.status === 'Completed').reduce((sum, p) => sum + p.amount, 0);
    const sponsorshipRevenue = sponsors.reduce((sum, s) => sum + s.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const payoutAmount = payouts.filter((p) => p.status !== 'Cancelled').reduce((sum, p) => sum + p.amount, 0);
    const pendingDues = payments.filter((p) => p.status === 'Pending').reduce((sum, p) => sum + p.amount, 0);
    res.json({
      revenue,
      sponsorshipRevenue,
      totalIncome: revenue + sponsorshipRevenue,
      totalExpense,
      payoutAmount,
      pendingDues,
      profit: revenue + sponsorshipRevenue - totalExpense - payoutAmount,
      entries: { payments, expenses, sponsors, payouts },
    });
  } catch (error) {
    next(error);
  }
};
