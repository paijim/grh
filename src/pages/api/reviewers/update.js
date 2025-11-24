import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === "PATCH") {
    try {
      const { id, tracker_id, personnel_id } = req.body;
      const reviewer = await prisma.reviewer.update({
        where: { id: parseInt(id) },
        data: { tracker_id, personnel_id }
      });
      res.json(reviewer);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
