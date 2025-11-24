import prisma from "../../../lib/prisma";

export default async function handler(req, res) {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({ error: "Email requis" });
  }

  try {
    // Trouver l'utilisateur connecté
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    // Récupérer les évaluations où l'utilisateur est soit le personnel, soit superviseur
    const evaluations = await prisma.review.findMany({
      where: {
        OR: [
          { reviewer_id: user.personnelId },
          { superviseurs: { some: { personnel_id: user.personnelId } } },
        ],
      },
      include: {
        reviewer: true,
        jobtitle: true,
        superviseurs: { include: { personnel: true } },
      },
      orderBy: { review_start: "desc" },
    });


    res.json(evaluations);
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({ error: "Erreur interne du serveur" });
  }
}
