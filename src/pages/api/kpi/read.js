import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const kpis = await prisma.kpi.findMany({
      where: {
        deleted_at: null, // ne retourne pas les supprimés logiquement
      },
      include: {
        ficheposte: true, // inclut les données liées si tu veux
      }
    });
    res.status(200).json(kpis);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}



