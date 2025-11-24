import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  const { email } = req.query;

  if (!email) return res.status(400).json({ error: 'Email requis' });

  try {
    // Récupération de l'utilisateur connecté
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.personnelId)
      return res.status(404).json({ error: 'Utilisateur ou personnel introuvable' });

    // Récupération des évaluations où il est le personnel évalué
    const evaluations = await prisma.review.findMany({
      where: { reviewer_id: user.personnelId }, // <-- camelCase correct
      include: {
        reviewer: true,
        jobtitle: true,
        superviseurs: { include: { personnel: true } },
      },
      orderBy: { review_start: 'desc' },
    });

    res.json(evaluations);
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
}
