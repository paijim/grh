import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const evaluations = await prisma.review.findMany({
      include: {
        reviewer: {
          select: {
            id: true,
            nom: true,
            prenoms: true,
          },
        },
        jobtitle: {
          select: {
            id: true,
            intitule: true,
          },
        },
      },
    });

    res.status(200).json(evaluations);
  } catch (error) {
    console.error('Erreur lors de la lecture des évaluations :', error);
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
