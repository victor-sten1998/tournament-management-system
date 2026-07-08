import mongoose from 'mongoose';

const tournamentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, unique: true },
    sport: {
      type: String,
      required: true,
      enum: ['Cricket', 'Football', 'Basketball', 'Volleyball', 'Esports', 'Tennis', 'Soccer', 'Other'],
    },
    format: {
      type: String,
      enum: ['League', 'Knockout', 'Round Robin', 'Group Stage + Knockout', 'Double Elimination', 'Hybrid'],
      required: true,
    },
    venue: { type: String, required: true },
    venues: [{ type: String }],
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    registrationDeadline: { type: Date },
    rules: { type: String, default: '' },
    entryFee: { type: Number, default: 0 },
    prizePool: { type: Number, default: 0 },
    maxTeams: { type: Number, required: true },
    banner: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Draft', 'Open', 'Full', 'Active', 'Ongoing', 'Completed', 'Cancelled'],
      default: 'Draft',
    },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    description: { type: String, default: '' },
    isApproved: { type: Boolean, default: false },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    visibility: {
      type: String,
      enum: ['Public', 'Private', 'InviteOnly'],
      default: 'Public',
    },
    inviteCode: { type: String, default: '' },
    inviteLink: { type: String, default: '' },
    qrJoinCode: { type: String, default: '' },
    allowWaitlist: { type: Boolean, default: true },
    waitlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
    archivedAt: { type: Date },
    clonedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament' },
    bracketSeeds: [
      {
        team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        seed: { type: Number },
        group: { type: String, default: '' },
      },
    ],
    conflictRules: {
      avoidSameVenueOverlap: { type: Boolean, default: true },
      minMatchGapMinutes: { type: Number, default: 90 },
    },
  },
  { timestamps: true }
);

// Auto-generate slug before save
tournamentSchema.pre('save', async function () {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
});

const Tournament = mongoose.model('Tournament', tournamentSchema);
export default Tournament;
