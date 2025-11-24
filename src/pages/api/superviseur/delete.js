
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id } = req.body;

  if (!id) return res.status(400).json({ message: 'ID requis' });

  try {
    const deleted = await prisma.superviseur.delete({
      where: { id: parseInt(id) },
    });

    res.status(200).json({ message: 'Superviseur supprimé définitivement', deleted });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}

