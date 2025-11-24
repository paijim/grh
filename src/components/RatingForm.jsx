
'use client'

import { useState, useEffect } from "react";

export default function RatingForm({ evaluation, onClose, onSubmit }) {
  const [kpis, setKpis] = useState([]);
  const [ratings, setRatings] = useState({}); // { kpiId: { value, comment } }
  const [finalComment, setFinalComment] = useState("");

  useEffect(() => {
    async function fetchKpis() {
      try {
        const res = await fetch("/api/kpi/read");
        const allKpis = await res.json();

        const ficheposteId = evaluation?.review?.ficheposte?.id || evaluation?.jobtitle?.id;
        if (!ficheposteId) {
          alert("Poste non défini dans l'évaluation");
          onClose();
          return;
        }

        const kpisOfPost = allKpis.filter(kpi => kpi.ficheposte_id === ficheposteId);

        if (kpisOfPost.length === 0) {
          alert("Aucun KPI trouvé pour ce poste. Veuillez en ajouter avant de noter.");
          onClose();
          return;
        }

        setKpis(kpisOfPost);

        // Initialiser toutes les notes et commentaires
        const initRatings = {};
        kpisOfPost.forEach(kpi => {
          initRatings[kpi.id] = { value: 0, comment: "" };
        });
        setRatings(initRatings);

      } catch (error) {
        console.error(error);
        alert("Erreur lors de la récupération des KPIs");
        onClose();
      }
    }

    fetchKpis();
  }, [evaluation, onClose]);

  const handleChangeRating = (kpiId, value) => {
    setRatings(prev => ({
      ...prev,
      [kpiId]: { ...prev[kpiId], value: parseFloat(value) || 0 }
    }));
  };

  const handleChangeComment = (kpiId, comment) => {
    setRatings(prev => ({
      ...prev,
      [kpiId]: { ...prev[kpiId], comment }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Récupérer le reviewer_id pour cette évaluation
    const resReviewers = await fetch("/api/superviseur/read");
    const reviewers = await resReviewers.json();
    const filteredReviewers = reviewers.filter(r => r.review_id === evaluation.id);
    const reviewer_id = filteredReviewers.length > 0 ? filteredReviewers[0].id : null;

    // Transformer ratings en tableau d'objets pour la DB
  
    const ratingsArray = Object.entries(ratings).map(([kpi_id, data]) => ({
      review_id: evaluation.id,
      reviewer_id,
      kpi_id: parseInt(kpi_id),
      rating: data.value,
      comment: data.comment || null,
    }));


   const sum = ratingsArray.reduce((acc, item) => acc + item.rating, 0);
  const moy = ratingsArray.length > 0 ? sum / ratingsArray.length : 0;

    
    try {
      const res = await fetch("/api/reviewerRating/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ratingsArray),
      });

      if (!res.ok) {
      alert("Erreur lors de l’enregistrement des notes");
      return;
    }

    // 2. Mettre à jour la table review avec la moyenne + commentaire final
    const resReview = await fetch("/api/gestevaluation/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: evaluation.id,
        review_start: evaluation.review_start,
        review_end: evaluation.review_end,
        duedate: evaluation.duedate,
        completed_date: new Date().toISOString(),
        activated_date: evaluation.activated_date,
        final_comment: finalComment,
        final_rate: moy,
        reviewer_id: evaluation.reviewer_id,
        jobtitle_id: evaluation.jobtitle_id,
      }),
    });

    if (!resReview.ok) {
      alert("Erreur lors de la mise à jour du review");
      return;
    }

    onSubmit?.();
    onClose();

    } catch (error) {
      console.error(error);
      alert("Erreur réseau");
    }


  };

  if (kpis.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 shadow-lg relative max-h-[80vh] overflow-y-auto">
        <h3 className="text-xl font-semibold mb-4">
          Évaluer {evaluation?.reviewer?.nom} - Poste : {evaluation?.review?.ficheposte?.intitule}
        </h3>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {kpis.map(kpi => (
            <div key={kpi.id} className="flex flex-col">
              <label className="font-medium mb-1">{kpi.titre}</label>
              <input
                type="number"
                min={kpi.min_rating ?? 0}
                max={kpi.max_rating ?? 10}
                step="0.1"
                value={ratings[kpi.id]?.value ?? ""}
                onChange={e => handleChangeRating(kpi.id, e.target.value)}
                className="border rounded p-2"
                required
              />
              <textarea
                placeholder="Commentaire (optionnel)"
                value={ratings[kpi.id]?.comment || ""}
                onChange={e => handleChangeComment(kpi.id, e.target.value)}
                className="border rounded p-2 mt-1"
              />

              
            </div>
          ))}
             <textarea
                placeholder="Commentaire Final (optionnel)"
                value={finalComment}
                onChange={(e) => setFinalComment(e.target.value)}
                className="border rounded p-2 mt-1"
              />

          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={onClose} className="btn btn-ghost">Annuler</button>
            <button type="submit" className="btn btn-primary">Enregistrer</button>
          </div>
        </form>

        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-600 hover:text-gray-900"
          aria-label="Fermer la modale"
        >
          &#x2715;
        </button>
      </div>
    </div>
  );
}
