import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const personnels = await prisma.personnel.findMany({
      select: {
        id: true,
        nom: true,
        prenoms: true,
        im: true,
      },
    });

    res.status(200).json(personnels);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
