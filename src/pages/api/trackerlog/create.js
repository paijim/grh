import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { log, comment, status, achievement, tracker_id } = req.body;

  if (!log || !status || !tracker_id) {
    return res.status(400).json({ message: 'Champs requis manquants' });
  }

  try {
    const trackerLog = await prisma.trackerlog.create({
      data: {
        log,
        comment,
        status,
        achievement,
        tracker_id
      },
    });
    res.status(201).json(trackerLog);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
