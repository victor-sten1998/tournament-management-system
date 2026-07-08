import mongoose from 'mongoose';

const prizePayoutSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Cancelled'], default: 'Pending' },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

const PrizePayout = mongoose.model('PrizePayout', prizePayoutSchema);
export default PrizePayout;
