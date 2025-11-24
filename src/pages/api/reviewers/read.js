import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const reviewers = await prisma.reviewer.findMany({
        include: { tracker: true, personnel: true }
      });
      res.json(reviewers);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
