import MediaAsset from '../models/MediaAsset.js';

export const uploadMedia = async (req, res, next) => {
  try {
    const media = await MediaAsset.create({
      tournament: req.body.tournament,
      match: req.body.match || undefined,
      uploadedBy: req.user._id,
      title: req.body.title,
      description: req.body.description || '',
      mediaType: req.body.mediaType || 'Photo',
      url: req.body.url,
      featured: req.body.featured || false,
      tags: req.body.tags || [],
    });
    res.status(201).json(media);
  } catch (error) {
    next(error);
  }
};

export const getMediaCenter = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.tournament) query.tournament = req.query.tournament;
    if (req.query.mediaType) query.mediaType = req.query.mediaType;
    const media = await MediaAsset.find(query)
      .populate('uploadedBy', 'name role')
      .sort({ featured: -1, createdAt: -1 });
    res.json(media);
  } catch (error) {
    next(error);
  }
};

export const createSocialCard = async (req, res, next) => {
  try {
    const card = await MediaAsset.create({
      tournament: req.body.tournament,
      uploadedBy: req.user._id,
      title: req.body.title || 'Social Highlight',
      description: req.body.description || 'Auto-generated social card',
      mediaType: 'SocialCard',
      url: req.body.url || `https://example.com/social-card/${Date.now()}`,
      featured: true,
      tags: ['social', 'poster'],
    });
    res.status(201).json(card);
  } catch (error) {
    next(error);
  }
};
