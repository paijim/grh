import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'ID requis' });
  }

  try {
    const deletedReview = await prisma.review.delete({
      where: { id: parseInt(id) },
    });

    res.status(200).json({ message: 'Review supprimé définitivement', deletedReview });
  } catch (error) {
    console.error('Erreur lors de la suppression de review :', error);
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
