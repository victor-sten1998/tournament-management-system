import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
    type: {
      type: String,
      enum: ['Winner', 'RunnerUp', 'MVP', 'Participation', 'Coach', 'Referee'],
      required: true,
    },
    verificationCode: { type: String, required: true, unique: true },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    pdfUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

const Certificate = mongoose.model('Certificate', certificateSchema);
export default Certificate;
