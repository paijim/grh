import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const {
    reviewer_id,
    jobtitle_id,
    review_start,
    review_end,
    activated_date,
    duedate,
    completed_date,
    final_comment,
    final_rate
  } = req.body;

  // Vérification des champs requis
  if (!reviewer_id || !jobtitle_id || !review_start || !review_end || final_rate === undefined) {
    return res.status(400).json({ message: 'Champs requis manquants' });
  }

  try {
    const review = await prisma.review.create({
      data: {
        reviewer_id,
        jobtitle_id,
        review_start: new Date(review_start),
        review_end: new Date(review_end),
        activated_date: new Date(activated_date),
        duedate: new Date(duedate),
        completed_date: completed_date ? new Date(completed_date) : null, // ✅ nul si vide
        final_comment: final_comment?.trim() ? final_comment.trim() : null, // ✅ nul si vide
        final_rate: final_rate ?? null, // ✅ nul si non défini

      },
    });

    res.status(201).json(review);
  } catch (error) {
    console.error('Erreur création review:', error);
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
