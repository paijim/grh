import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id, log, comment, status, achievement, tracker_id } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'ID requis' });
  }

  try {
    const updatedTrackerLog = await prisma.trackerlog.update({
      where: { id: Number(id) },
      data: {
        log,
        comment,
        status,
        achievement,
        tracker_id
      },
    });
    res.status(200).json(updatedTrackerLog);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
