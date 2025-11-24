import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id, titre, min_rating, max_rating, default_kpi, ficheposte_id } = req.body;

  if (!id) return res.status(400).json({ message: 'ID requis' });

  try {
    const updated = await prisma.kpi.update({
      where: { id: parseInt(id) },
      data: {
        titre,
        min_rating,
        max_rating,
        default_kpi,
        ficheposte_id
      }
    });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
