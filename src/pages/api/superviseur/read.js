import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const superviseurs = await prisma.superviseur.findMany({
      include: {
        personnel: true, // pour inclure les infos de l'employé lié
      }
    });
    res.status(200).json(superviseurs);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}


