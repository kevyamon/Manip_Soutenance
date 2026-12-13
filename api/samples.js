import { connectToDatabase } from './_db.js';
import { Sample } from './_models.js';
import {
  setSecurityHeaders,
  parseJsonBody,
  sanitizeString,
  sanitizeSamplePayload,
} from './_validation.js';

export default async function handler(req, res) {
  setSecurityHeaders(res);

  try {
    await connectToDatabase();

    if (req.method === 'GET') {
      const samples = await Sample.find({})
        .sort({ createdAt: -1 })
        .limit(100)
        .select('-_id')
        .lean();
      return res.status(200).json({ ok: true, samples });
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      const body = parseJsonBody(req);
      if (body === null) {
        return res.status(400).json({ ok: false, error: 'Charge JSON invalide.' });
      }

      if (Array.isArray(body.samples)) {
        const cleaned = body.samples
          .map(sanitizeSamplePayload)
          .filter(Boolean);
        if (cleaned.length > 0) {
          const ops = cleaned.map((doc) => ({
            updateOne: {
              filter: { id: doc.id },
              update: { $set: doc },
              upsert: true,
            },
          }));
          await Sample.bulkWrite(ops);
        }
        return res.status(200).json({ ok: true, count: cleaned.length });
      }

      const sample = sanitizeSamplePayload(body.sample || body);
      if (!sample) {
        return res.status(400).json({
          ok: false,
          error: 'Données d’échantillon incomplètes (id, code, nom et commune requis).',
        });
      }

      const saved = await Sample.findOneAndUpdate(
        { id: sample.id },
        { $set: sample },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
        .select('-_id')
        .lean();

      return res.status(req.method === 'POST' ? 201 : 200).json({ ok: true, sample: saved });
    }

    if (req.method === 'DELETE') {
      const id = sanitizeString(req.query?.id, 80);
      if (!id) {
        return res.status(400).json({ ok: false, error: 'Identifiant d’échantillon requis.' });
      }
      await Sample.deleteOne({ id });
      return res.status(200).json({ ok: true, deletedId: id });
    }

    res.setHeader('Allow', 'GET, POST, PUT, DELETE');
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  } catch (err) {
    const status = err.statusCode || 500;
    const message =
      status === 503
        ? 'Base de données MongoDB non configurée (MONGODB_URI manquant).'
        : 'Erreur interne lors de la synchronisation des échantillons.';
    return res.status(status).json({ ok: false, error: message });
  }
}
