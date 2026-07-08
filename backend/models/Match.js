import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    teamA: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    teamB: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    scoreA: { type: Number, default: 0 },
    scoreB: { type: Number, default: 0 },
    // Extended sport-specific scores
    extendedScores: {
      // Cricket
      runsA: { type: Number, default: 0 },
      wicketsA: { type: Number, default: 0 },
      oversA: { type: Number, default: 0 },
      runsB: { type: Number, default: 0 },
      wicketsB: { type: Number, default: 0 },
      oversB: { type: Number, default: 0 },
      // Basketball quarters
      q1A: { type: Number, default: 0 },
      q2A: { type: Number, default: 0 },
      q3A: { type: Number, default: 0 },
      q4A: { type: Number, default: 0 },
      q1B: { type: Number, default: 0 },
      q2B: { type: Number, default: 0 },
      q3B: { type: Number, default: 0 },
      q4B: { type: Number, default: 0 },
      // Tennis sets
      setsA: { type: Number, default: 0 },
      setsB: { type: Number, default: 0 },
      // Cards (Football)
      yellowCardsA: { type: Number, default: 0 },
      redCardsA: { type: Number, default: 0 },
      yellowCardsB: { type: Number, default: 0 },
      redCardsB: { type: Number, default: 0 },
    },
    referee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['Scheduled', 'Ongoing', 'Paused', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    startTime: { type: Date, required: true },
    venue: { type: String, default: '' },
    round: { type: String, default: 'Round 1' },
    matchNumber: { type: Number, default: 1 },
    matchTime: {
      timerRunning: { type: Boolean, default: false },
      elapsedSeconds: { type: Number, default: 0 },
      lastStartedAt: { type: Date },
    },
    events: [
      {
        type: { type: String, enum: ['Goal', 'Card', 'Substitution', 'Commentary', 'Wicket', 'SixHit', 'FourHit', 'Pause', 'Resume', 'Foul', 'Injury', 'Timeout', 'Custom'] },
        team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
        time: Number,
        description: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    statistics: {
      foulsA: { type: Number, default: 0 },
      foulsB: { type: Number, default: 0 },
      injuriesA: { type: Number, default: 0 },
      injuriesB: { type: Number, default: 0 },
      substitutionsA: { type: Number, default: 0 },
      substitutionsB: { type: Number, default: 0 },
      strikeRateA: { type: Number, default: 0 },
      strikeRateB: { type: Number, default: 0 },
      economyA: { type: Number, default: 0 },
      economyB: { type: Number, default: 0 },
    },
    refereeNotes: { type: String, default: '' },
    media: [
      {
        url: { type: String, required: true },
        kind: { type: String, enum: ['image', 'video', 'highlight'], default: 'image' },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    rescheduleHistory: [
      {
        oldStartTime: Date,
        newStartTime: Date,
        reason: String,
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now },
      },
    ],
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    mvp: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
    summary: { type: String, default: '' },
  },
  { timestamps: true }
);

const Match = mongoose.model('Match', matchSchema);
export default Match;
