"use client";
import { useState, useEffect } from "react";

export default function TrackerLogForm({ initialData, onSubmit }) {
  // Sécuriser initialData pour éviter null/undefined
  const safeInitialData = initialData || {};

  const [trackers, setTrackers] = useState([]);
  const [selectedTracker, setSelectedTracker] = useState(
    safeInitialData.tracker_id ?? null
  );
  const [log, setLog] = useState(safeInitialData.log || "");
  const [comment, setComment] = useState(safeInitialData.comment || "");
  const [status, setStatus] = useState(safeInitialData.status || "en cours");
  const [achievement, setAchievement] = useState(
    safeInitialData.achievement || "positive"
  );

  // Charger tous les trackers disponibles
  useEffect(() => {
    fetch("/api/trackers/read")
      .then((res) => res.json())
      .then((data) => setTrackers(data))
      .catch((err) => console.error("Erreur fetch trackers :", err));
  }, []);

  // Mettre à jour les champs si initialData change
  useEffect(() => {
    const data = initialData || {};
    if (data.tracker_id !== undefined) setSelectedTracker(data.tracker_id);
    if (data.log !== undefined) setLog(data.log);
    if (data.comment !== undefined) setComment(data.comment);
    if (data.status !== undefined) setStatus(data.status);
    if (data.achievement !== undefined) setAchievement(data.achievement);
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedTracker || !log || !status) {
      return alert("Veuillez remplir les champs obligatoires !");
    }

    const payload = {
      tracker_id: parseInt(selectedTracker),
      log,
      status,
      achievement: achievement || null,
      comment: comment || null,
    };

    try {
      const res = await fetch("/api/trackerlog/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Erreur lors de l'enregistrement");

      // Reset formulaire
      setSelectedTracker(null);
      setLog("");
      setComment("");
      setStatus("en cours");
      setAchievement("positive");

      if (onSubmit) onSubmit(); // Callback pour rafraîchir la liste
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="flex justify-center py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl bg-white p-6 rounded-2xl shadow-md space-y-4 border border-gray-200"
      >
        <h2 className="text-xl font-bold text-center text-gray-700">
          📝 Ajouter un Tracker Log
        </h2>

        {/* Affichage du tracker si fourni dans initialData */}
        {safeInitialData.tracker_id ? (
          <p className="text-gray-700 font-semibold mb-2">
            Tracker: {safeInitialData?.tracker_name || `Tracker ${safeInitialData?.tracker_id}`}
          </p>
        ) : (
          <select
            value={selectedTracker ?? ""}
            onChange={(e) => setSelectedTracker(e.target.value)}
            className="select select-bordered w-full"
            required
          >
            <option value="">-- Choisir un tracker --</option>
            {trackers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nom} ({t.personnel?.nom || "Non assigné"})
              </option>
            ))}
          </select>
        )}

        <textarea
          value={log}
          onChange={(e) => setLog(e.target.value)}
          placeholder="Description de l'observation (obligatoire)"
          className="textarea textarea-bordered w-full"
          required
        />

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Commentaire (facultatif)"
          className="textarea textarea-bordered w-full"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="select select-bordered w-full"
          required
        >
          <option value="en cours">En cours</option>
          <option value="terminé">Terminé</option>
          <option value="à revoir">À revoir</option>
        </select>

        <select
          value={achievement}
          onChange={(e) => setAchievement(e.target.value)}
          className="select select-bordered w-full"
        >
          <option value="">Aucun</option>
          <option value="positive">Positif</option>
          <option value="negative">Négatif</option>
        </select>

        <button
          className="btn btn-success w-full"
          type="submit"
          disabled={!selectedTracker || !log || !status} // Désactive si obligatoire non rempli
        >
          Ajouter avis
        </button>
      </form>
    </div>
  );
}
