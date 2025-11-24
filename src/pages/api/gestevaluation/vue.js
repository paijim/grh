import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const { id } = req.query; // récupère le paramètre 'id'

  if (!id) {
    return res.status(400).json({ error: "id manquant" });
  }

  try {
    const reviewId = parseInt(id); // ID de la review à récupérer

    const data = await prisma.review.findUnique({
      where: { id: reviewId },
      select: {
        review_start: true,
        review_end: true,
        duedate: true,
        completed_date: true,
        activated_date: true,
        final_comment: true,
        final_rate: true,
        reviewer: {
          select: {
            nom: true,        // nom du personnel évalué
            prenoms: true
          }
        },
        ReviewerRatings: {
          select: {
            rating: true, 
            comment:true,     // note
            kpi: {
              select: {
                titre: true,   // titre du KPI
                min_rating: true,
                max_rating: true
              }
            },
            superviseur: {
              select: {
                personnel: {
                  select: { nom: true } // nom du superviseur
                }
              }
            }
          }
        }
      }
    });

    // ✅ envoie les données au frontend
    return res.status(200).json(data);

  } catch (error) {
    console.error('Erreur lors de la lecture des évaluations :', error);
    return res.status(500).json({ message: 'Erreur serveur', error });
  }
}
