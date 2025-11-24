import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const {
    id,
    review_start,
    review_end,
    duedate,
    completed_date,
    activated_date,
    final_comment,
    final_rate,
    reviewer_id,
    jobtitle_id
  } = req.body;

  if (
    !id ||
    !review_start ||
    !review_end ||
    !duedate ||
    !completed_date ||
    !activated_date ||
    !final_comment ||
    final_rate === undefined ||
    !reviewer_id ||
    !jobtitle_id
  ) {
    return res.status(400).json({ message: 'Champs requis manquants' });
  }

  try {
    const updatedReview = await prisma.review.update({
      where: { id: parseInt(id) },
      data: {
        review_start: new Date(review_start),
        review_end: new Date(review_end),
        duedate: new Date(duedate),
        completed_date: new Date(completed_date),
        activated_date: new Date(activated_date),
        final_comment,
        final_rate,
        reviewer_id,
        jobtitle_id
      }
    });

    res.status(200).json(updatedReview);
  } catch (error) {
    console.error('Erreur lors de la mise à jour :', error);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}
