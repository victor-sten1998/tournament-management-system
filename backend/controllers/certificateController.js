import Certificate from '../models/Certificate.js';

const verificationCode = () => `CERT-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

export const issueCertificate = async (req, res, next) => {
  try {
    const cert = await Certificate.create({
      tournament: req.body.tournament,
      user: req.body.user,
      player: req.body.player || undefined,
      type: req.body.type,
      issuedBy: req.user._id,
      verificationCode: verificationCode(),
      metadata: {
        logo: req.body.logo || '',
        tournamentName: req.body.tournamentName || '',
        userName: req.body.userName || '',
        signatureLabel: req.body.signatureLabel || 'Organizer Signature',
        date: new Date().toISOString(),
      },
      pdfUrl: `/api/certificates/${req.body.user}/download`,
    });
    res.status(201).json(cert);
  } catch (error) {
    next(error);
  }
};

export const getMyCertificates = async (req, res, next) => {
  try {
    const certs = await Certificate.find({ user: req.user._id })
      .populate('tournament', 'name sport')
      .sort({ createdAt: -1 });
    res.json(certs);
  } catch (error) {
    next(error);
  }
};

export const verifyCertificate = async (req, res, next) => {
  try {
    const cert = await Certificate.findOne({ verificationCode: req.params.code })
      .populate('user', 'name email')
      .populate('tournament', 'name');
    if (!cert) {
      res.status(404);
      throw new Error('Certificate not found');
    }
    res.json(cert);
  } catch (error) {
    next(error);
  }
};
