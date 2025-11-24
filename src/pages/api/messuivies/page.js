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

    // Récupérer les trackers où l'utilisateur est suivi (personnel_id = personnel.id)
    const trackers = await prisma.tracker.findMany({
      where: { personnel_id: personnelId },
      include: {
        personnel: true,       // pour afficher le personnel concerné
        trackerlogs: true,     // pour afficher les logs si besoin
      },
      orderBy: { date: 'desc' },
    });

    res.json(trackers);
  } catch (error) {
    console.error("Erreur récupération Mes Suivis :", error);
    res.status(500).json({ error: "Erreur interne du serveur" });
  }
}
