import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    mediaType: { type: String, enum: ['Photo', 'Video', 'Poster', 'SocialCard'], required: true },
    url: { type: String, required: true },
    featured: { type: Boolean, default: false },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);
export default MediaAsset;
