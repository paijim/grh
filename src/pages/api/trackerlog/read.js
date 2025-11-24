import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const trackerLogs = await prisma.trackerlog.findMany({
      include: { tracker: true },
      orderBy: { added_date: 'desc' }
    });
    res.status(200).json(trackerLogs);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
