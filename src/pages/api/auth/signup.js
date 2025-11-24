import prisma from '../../../lib/prisma';
import bcrypt from "bcrypt";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  try {
    const { email, username, password, role } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({ error: "Champs requis manquants" });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({ error: "Utilisateur déjà existant" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        email,
        username,
        password_hash: hashed,
        role: role || "user",
      },
    });

    res.status(201).json({
      id: newUser.user_id,
      email: newUser.email,
      username: newUser.username,
    });
  } catch (err) {
    console.error("Erreur signup:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}
