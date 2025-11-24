import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === "PATCH") {
    try {
      const { id, nom, date, personnel_id } = req.body;
      const tracker = await prisma.tracker.update({
        where: { id: parseInt(id) },
        data: { nom, date: new Date(date), personnel_id }
      });
      res.json(tracker);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
