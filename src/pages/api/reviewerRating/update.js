import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id, review_id, reviewer_id, kpi_id, rating } = req.body;

  if (!id || !review_id || !reviewer_id || !kpi_id || rating === undefined) {
    return res.status(400).json({ message: 'Champs manquants' });
  }

  try {
    const updated = await prisma.reviewerRating.update({
      where: { id: Number(id) },
      data: {
        review_id: Number(review_id),
        reviewer_id: Number(reviewer_id),
        kpi_id: Number(kpi_id),
        rating: Number(rating),
      },
    });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour', error });
  }
}
