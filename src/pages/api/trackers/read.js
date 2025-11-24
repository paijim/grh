import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const trackers = await prisma.tracker.findMany({
        include: { personnel: true, reviewers: true, trackerlogs: true }
      });
      res.json(trackers);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
