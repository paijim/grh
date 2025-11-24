import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      const { nom, date, personnel_id } = req.body;
      const tracker = await prisma.tracker.create({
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
