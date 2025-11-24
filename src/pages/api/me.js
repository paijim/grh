import prisma from '../../lib/prisma';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'ma_clef_secrete';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée' });

  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: 'Non connecté' });

  try {
    const decoded = jwt.verify(token, SECRET);
    
    // Récupérer l'utilisateur et son personnel
    const user = await prisma.user.findUnique({
      where: { user_id: decoded.id },
      include: { personnel: true }, // ← inclut le personnel lié
    });

    return res.status(200).json({ user });
  } catch (err) {
    console.error('Erreur JWT :', err.message);
    return res.status(401).json({ error: 'Token invalide' });
  }
}
