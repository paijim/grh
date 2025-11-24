import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  try {
    const affectations = await prisma.affectation.findMany({
      include: {
        personnel: true,
        poste: true,
        direction: true,
        service: true, // service peut être null
      },
    });
    res.status(200).json(affectations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}
