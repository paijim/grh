import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const ratings = await prisma.reviewerRating.findMany({
      include: {
        review: {
          include: {
            jobtitle: {
              include: {
                affectations: {
                  include: {
                    direction: true,
                    service: true
                  }
                }
              }
            },
            reviewer: true
          }
        },
        superviseur: {
          include: {
            personnel: true
          }
        },
      },
    });

    const formatted = ratings.map(r => ({
      id: r.id,
      rating: Number(r.rating),
      comment: r.comment || "-",
      direction: r.review?.jobtitle?.affectations?.[0]?.direction?.nom || "-",
      service: r.review?.jobtitle?.affectations?.[0]?.service?.nom || "-",
      superviseur: r.superviseur?.personnel
        ? `${r.superviseur.personnel.nom} ${r.superviseur.personnel.prenoms}`
        : "-"
    }));

    // ✅ bien à l'intérieur de la fonction
    return res.status(200).json(formatted);
  } catch (error) {
    console.error("Erreur API reviewerRating/read:", error);
    return res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}
