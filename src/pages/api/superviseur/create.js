
import prisma from "../../../lib/prisma";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  const { review_id, personnel_id, type } = req.body;

  if (!review_id || !personnel_id || !type) {
    return res.status(400).json({ message: req.body });
    //return res.status(400).json({ message: "Champs requis manquants" });
  }

  try {
    const superviseur = await prisma.superviseur.create({
      data: {
        review_id,
        personnel_id,
        type,
      },
    });
    res.status(201).json(superviseur);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
