import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id } = req.body;

  if (!id) return res.status(400).json({ message: 'ID requis' });

  try {
    const deleted = await prisma.kpi.update({
      where: { id: parseInt(id) },
      data: {
        deleted_at: new Date()
      }
    });
    res.status(200).json({ message: 'KPI supprimé (logiquement)', deleted });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
}
