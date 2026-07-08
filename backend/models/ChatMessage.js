import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament' },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    messageType: {
      type: String,
      enum: ['direct', 'tournament_board', 'team_room'],
      default: 'direct',
    },
    content: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
export default ChatMessage;
