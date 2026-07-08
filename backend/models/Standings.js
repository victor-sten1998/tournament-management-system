import mongoose from 'mongoose';

const standingsSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
    },
    played: {
      type: Number,
      default: 0,
    },
    won: {
      type: Number,
      default: 0,
    },
    drawn: {
      type: Number,
      default: 0,
    },
    lost: {
      type: Number,
      default: 0,
    },
    goalsFor: {
      type: Number,
      default: 0,
    },
    goalsAgainst: {
      type: Number,
      default: 0,
    },
    goalDifference: {
      type: Number,
      default: 0,
    },
    points: {
      type: Number,
      default: 0,
    },
    nrr: {
      type: Number,
      default: 0, 
    },
    form: [{ type: String, enum: ['W', 'D', 'L', 'N'] }],
    streak: { type: Number, default: 0 },
    topScorerGoals: { type: Number, default: 0 },
    topAssistCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

const Standings = mongoose.model('Standings', standingsSchema);
export default Standings;
