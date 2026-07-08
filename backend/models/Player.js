import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    photo: { type: String, default: '' },
    age: { type: Number, default: 0 },
    nationality: { type: String, default: '' },
    position: { type: String, required: true },
    role: { type: String, default: '' }, // e.g. Batsman, Bowler, etc.
    jerseyNumber: { type: Number, required: true },
    injuryStatus: {
      type: String,
      enum: ['Fit', 'Injured', 'Suspended', 'Unknown'],
      default: 'Fit',
    },
    isCaptain: { type: Boolean, default: false },
    ratingScore: { type: Number, default: 7.0 },
    awards: [{ title: String, date: Date }],
    bio: { type: String, default: '' },
    heightCm: { type: Number, default: 0 },
    weightKg: { type: Number, default: 0 },
    fitnessScore: { type: Number, default: 75 },
    skillRating: { type: Number, default: 70 },
    mvpAwards: { type: Number, default: 0 },
    transferHistory: [
      {
        fromTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        toTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        transferDate: { type: Date, default: Date.now },
        transferFee: { type: Number, default: 0 },
      },
    ],
    stats: {
      goals: { type: Number, default: 0 },
      assists: { type: Number, default: 0 },
      matchesPlayed: { type: Number, default: 0 },
      cards: { type: Number, default: 0 },
      fouls: { type: Number, default: 0 },
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      points: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

const Player = mongoose.model('Player', playerSchema);
export default Player;
