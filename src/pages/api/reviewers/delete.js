import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method === "DELETE") {
    try {
      const { id } = req.body;
      await prisma.reviewer.delete({ where: { id: parseInt(id) } });
      res.json({ message: "Reviewer supprimé !" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
