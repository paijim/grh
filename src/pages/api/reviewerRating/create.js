import prisma from '../../../lib/prisma';
// src/pages/api/reviewerRating/create.js

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  try {
    const data = req.body;

    // Vérifier que data est un tableau ou un objet unique
    if (!data || (Array.isArray(data) && data.length === 0)) {
      return res.status(400).json({ error: "Le body doit être un tableau non vide ou un objet" });
    }

    let result;
    if (Array.isArray(data)) {
      if (data.length === 1) {
        // Un seul élément, utiliser create
        result = await prisma.reviewerRating.create({
          data: data[0],
        });
      } else {
        // Plusieurs éléments, utiliser createMany
        result = await prisma.reviewerRating.createMany({
          data,
        });
      }
    } else {
      // data est un objet unique
      result = await prisma.reviewerRating.create({
        data,
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error("Erreur lors de la création des ratings :", error);
    return res.status(500).json({ error: "Erreur serveur" });
  }
}
