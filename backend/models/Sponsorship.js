import mongoose from 'mongoose';

const sponsorshipSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    sponsorName: { type: String, required: true },
    amount: { type: Number, required: true },
    packageType: { type: String, enum: ['Title', 'Co-Sponsor', 'Associate', 'Partner'], default: 'Partner' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

const Sponsorship = mongoose.model('Sponsorship', sponsorshipSchema);
export default Sponsorship;
