import { connectToDatabase } from './_db.js';
import { Settings } from './_models.js';
import { setSecurityHeaders, parseJsonBody, sanitizeGerms } from './_validation.js';

const SETTINGS_KEY = 'default';

export default async function handler(req, res) {
  setSecurityHeaders(res);

  try {
    await connectToDatabase();

    if (req.method === 'GET') {
      const doc = await Settings.findOne({ key: SETTINGS_KEY }).select('-_id').lean();
      return res.status(200).json({ ok: true, germs: doc?.germs || null });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const body = parseJsonBody(req);
      if (body === null) {
        return res.status(400).json({ ok: false, error: 'Charge JSON invalide.' });
      }

      const germs = sanitizeGerms(body.germs);
      if (!germs) {
        return res.status(400).json({ ok: false, error: 'Liste de critères invalide.' });
      }

      const saved = await Settings.findOneAndUpdate(
        { key: SETTINGS_KEY },
        {
          $set: {
            key: SETTINGS_KEY,
            germs,
            updatedAt: new Date().toISOString(),
          },
        },
        { upsert: true, new: true }
      )
        .select('-_id')
        .lean();

      return res.status(200).json({ ok: true, germs: saved.germs });
    }

    res.setHeader('Allow', 'GET, PUT, POST');
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  } catch (err) {
    const status = err.statusCode || 500;
    const message =
      status === 503
        ? 'Base de données MongoDB non configurée (MONGODB_URI manquant).'
        : 'Erreur interne lors de la synchronisation des paramètres.';
    return res.status(status).json({ ok: false, error: message });
  }
}
