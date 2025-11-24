import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      const { tracker_id, reviewers } = req.body; // reviewers = array de personnel_id
      const created = [];
      for (let personnel_id of reviewers) {
        const r = await prisma.reviewer.create({
          data: { tracker_id, personnel_id }
        });
        created.push(r);
      }
      res.json(created);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
