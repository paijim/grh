import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id } = req.query;
  if (!id) return res.status(400).json({ error: "id manquant" });

  try {
    const trackerId = parseInt(id);

    const data = await prisma.tracker.findUnique({
      where: { id: trackerId },
      select: {
        id: true,
        nom: true,
        date: true, // ✅ au lieu de createdAt
        personnel: {
          select: {
            nom: true,
            prenoms: true,
          },
        },
        // 🔹 Ajout des reviewers liés
        reviewers: {
          select: {
            id: true,
            personnel: {
              select: {
                nom: true,
                prenoms: true,
              },
            },
          },
        },
        trackerlogs: {
          select: {
            id: true,
            log: true,
            comment: true,
            status: true,
            achievement: true,
            added_date: true,
            modified_date: true,
          },
          orderBy: { added_date: 'desc' },
        },
      },
    });

    if (!data) return res.status(404).json({ error: "Tracker non trouvé" });

    return res.status(200).json(data);
  } catch (error) {
    console.error("Erreur lors de la récupération du tracker :", error);
    return res.status(500).json({ message: "Erreur serveur", error });
  }
}
