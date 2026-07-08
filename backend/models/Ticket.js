import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['General', 'VIP', 'VVIP', 'Student Pass'],
      default: 'General',
    },
    price: { type: Number, default: 0 },
    qrCode: { type: String, required: true },
    passNumber: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['Issued', 'CheckedIn', 'Cancelled'],
      default: 'Issued',
    },
    checkedInAt: { type: Date },
  },
  { timestamps: true }
);

const Ticket = mongoose.model('Ticket', ticketSchema);
export default Ticket;
