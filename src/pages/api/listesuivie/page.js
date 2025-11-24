// /api/listesuivie/page.js
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  const { email } = req.query;

  if (!email) return res.status(400).json({ error: "Email requis" });

  try {
    // Récupérer l'utilisateur connecté
    const user = await prisma.user.findUnique({
      where: { email },
      include: { personnel: true },
    });

    if (!user || !user.personnel) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    const personnelId = user.personnel.id;

    // Récupérer les trackers où l'utilisateur est reviewer
    const trackers = await prisma.tracker.findMany({
      where: {
        reviewers: {
          some: { personnel_id: personnelId },
        },
      },
      include: {
        personnel: true,        // pour afficher le personnel concerné
        reviewers: {
          include: { personnel: true } // pour afficher les reviewers
        },
        trackerlogs: true,      // si tu veux afficher le nombre de logs
      },
      orderBy: { date: 'desc' },
    });

    res.json(trackers);
  } catch (error) {
    console.error("Erreur récupération suivis :", error);
    res.status(500).json({ error: "Erreur interne du serveur" });
  }
}
