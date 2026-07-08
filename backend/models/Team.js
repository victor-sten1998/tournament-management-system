import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    captain: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
    logo: { type: String, default: '' },
    color: { type: String, default: '#06b6d4' },
    homeCity: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    stats: {
      played: { type: Number, default: 0 },
      wins: { type: Number, default: 0 },
      draws: { type: Number, default: 0 },
      losses: { type: Number, default: 0 },
    },
    disciplinaryRecords: [
      {
        player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
        infraction: String,
        date: Date,
        points: Number,
      },
    ],
    approvalNotes: { type: String, default: '' },
    isWaitlisted: { type: Boolean, default: false },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    inviteStatus: {
      type: String,
      enum: ['None', 'Invited', 'Accepted', 'Rejected'],
      default: 'None',
    },
    rankingPoints: { type: Number, default: 0 },
    transferRequests: [
      {
        player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
        fromTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        toTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        status: {
          type: String,
          enum: ['Pending', 'Approved', 'Rejected'],
          default: 'Pending',
        },
        requestedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Team = mongoose.model('Team', teamSchema);
export default Team;
