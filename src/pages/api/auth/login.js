import prisma from '../../../lib/prisma';
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "ma_clef_secrete"; // À mettre dans .env

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    // Création du token JWT
    const token = jwt.sign(
      { id: user.user_id,username: user.username, email: user.email, role: user.role },
      SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      token,
      id: user.user_id,
      email: user.email,
      username: user.username,
      role: user.role,
    });
  } catch (err) {
    console.error("Erreur login:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}
