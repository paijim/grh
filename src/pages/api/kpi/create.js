import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { titre, min_rating, max_rating, default_kpi, ficheposte_id } = req.body;

  if (!titre || !min_rating || !max_rating || !default_kpi || !ficheposte_id) {
    return res.status(400).json({ message: 'Champs requis manquants' });
  }

  try {
    const kpi = await prisma.kpi.create({
      data: {
        titre,
        min_rating,
        max_rating,
        default_kpi,
        ficheposte_id
      },
    });
    res.status(201).json(kpi);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
