import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method != 'DELETE') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'ID requis' });
  }

  try {
    await prisma.trackerlog.delete({
      where: { id: Number(id) },
    });
    res.status(200).json({ message: 'Tracker log supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
