"use client";
import { useEffect, useState } from "react";

export default function ReviewDetail({ reviewId }) {
  const [reviewData, setReviewData] = useState(null);

  useEffect(() => {
    fetch(`/api/gestevaluation/vue?id=${reviewId}`)
      .then((res) => res.json())
      .then((data) => setReviewData(data))
      .catch((err) => console.error(err));
  }, [reviewId]);

  if (!reviewData) return <p>Chargement...</p>;

  // Supprimer les doublons des superviseurs
  const uniqueSuperviseurs = [
    ...new Set(
      reviewData.ReviewerRatings
        .map((r) => r.superviseur?.personnel.nom)
        .filter(Boolean)
    ),
  ];

  console.log(reviewData.ReviewerRatings);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Top section */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left: Review details */}
        <div className="flex-1 bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Détails de l'évaluation</h2>
          <p><strong>Début:</strong> {new Date(reviewData.review_start).toLocaleDateString()}</p>
          <p><strong>Fin:</strong> {new Date(reviewData.review_end).toLocaleDateString()}</p>
          <p><strong>Date d'évaluation:</strong> {new Date(reviewData.duedate).toLocaleDateString()}</p>
          <p><strong>Activée le:</strong> {new Date(reviewData.activated_date).toLocaleDateString()}</p>
          <p><strong>Terminée le:</strong> {new Date(reviewData.completed_date).toLocaleDateString()}</p>
          <p><strong>Commentaire:</strong> {reviewData.final_comment}</p>
          <p><strong>Note Finale:</strong> {reviewData.final_rate}</p>
        </div>

        {/* Right: Evaluation info */}
        <div className="w-full md:w-1/3 bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Informations Évaluation</h2>
          <p><strong>Personnel:</strong> {reviewData.reviewer.nom} {reviewData.reviewer.prenoms}</p>
          <p>
            <strong>Superviseurs:</strong>{" "}
            {uniqueSuperviseurs.join(", ") || "N/A"}
          </p>
          <p><strong>Status:</strong> {reviewData.completed_date ? "Completed" : "In Progress"}</p>
        </div>
      </div>

      {/* Bottom: Evaluation table */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4">Évaluation par KPI</h2>
        <table className="min-w-full border border-gray-200">
          <thead className="bg-gray-100">
            {/* Ligne des superviseurs */}
            <tr>
              <th className="p-2 border text-center" colSpan={3}>
                Superviseur: {uniqueSuperviseurs.join(", ") || "N/A"}
              </th>
            </tr>

            {/* Ligne des titres */}
            <tr>
              <th className="p-2 border">KPI</th>
              <th className="p-2 border">Note</th>
              <th className="p-2 border">Commentaire</th>
            </tr>
          </thead>
          <tbody>
            {reviewData.ReviewerRatings.map((rating, idx) => (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="p-2 border">{rating.kpi.titre}</td>
                <td className="p-2 border">{rating.rating}</td>
                <td className="p-2 border">{rating.comment ? rating.comment : "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
