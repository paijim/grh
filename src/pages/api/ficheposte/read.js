
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const fiches = await prisma.ficheposte.findMany({
      select: { id: true, intitule: true },
    });
    res.status(200).json(fiches);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
}
