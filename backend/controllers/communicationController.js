import ChatMessage from '../models/ChatMessage.js';
import Announcement from '../models/Announcement.js';
import Notification from '../models/Notification.js';

export const getChatMessages = async (req, res, next) => {
  try {
    const { recipient, tournament, team } = req.query;
    const query = {};
    if (recipient) {
      query.$or = [
        { sender: req.user._id, recipient },
        { sender: recipient, recipient: req.user._id },
      ];
    }
    if (tournament) query.tournament = tournament;
    if (team) query.team = team;
    const messages = await ChatMessage.find(query)
      .populate('sender', 'name role avatar')
      .populate('recipient', 'name role avatar')
      .sort({ createdAt: 1 })
      .limit(300);
    res.json(messages);
  } catch (error) {
    next(error);
  }
};

export const sendChatMessage = async (req, res, next) => {
  try {
    const payload = {
      sender: req.user._id,
      recipient: req.body.recipient || undefined,
      tournament: req.body.tournament || undefined,
      team: req.body.team || undefined,
      messageType: req.body.messageType || 'direct',
      content: req.body.content,
    };
    const message = await ChatMessage.create(payload);
    if (message.recipient) {
      await Notification.create({
        user: message.recipient,
        title: 'New message',
        message: `You received a message from ${req.user.name}`,
        type: 'general',
      });
    }
    const populated = await ChatMessage.findById(message._id)
      .populate('sender', 'name role avatar')
      .populate('recipient', 'name role avatar');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

export const getAnnouncements = async (req, res, next) => {
  try {
    const query = { isActive: true };
    if (req.query.tournament) query.tournament = req.query.tournament;
    const announcements = await Announcement.find(query)
      .populate('author', 'name role')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(announcements);
  } catch (error) {
    next(error);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.create({
      title: req.body.title,
      content: req.body.content,
      priority: req.body.priority || 'Normal',
      author: req.user._id,
      tournament: req.body.tournament || undefined,
    });
    const populated = await Announcement.findById(announcement._id).populate('author', 'name role');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};
