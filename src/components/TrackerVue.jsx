"use client";
import { useEffect, useState } from "react";

export default function TrackerVue({ trackerId }) {
  const [trackerData, setTrackerData] = useState(null);

  useEffect(() => {
    if (!trackerId) return;

    fetch(`/api/trackerlog/vue?id=${trackerId}`)
      .then((res) => res.json())
      .then((data) => setTrackerData(data))
      .catch((err) => console.error(err));
  }, [trackerId]);

  if (!trackerData) return <p className="text-center">Chargement...</p>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* 🧾 Détails du tracker */}
      <div className="bg-transparent shadow rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4">📋 Détails du Tracker</h2>
        <p><strong>Nom du tracker :</strong> {trackerData.nom || "—"}</p>
        <p><strong>Description :</strong> {trackerData.description || "Aucune description"}</p>
        <p>
          <strong>Personnel concerné :</strong>{" "}
          {trackerData.personnel ? `${trackerData.personnel.nom} ${trackerData.personnel.prenoms}` : "—"}
        </p>
        {/* ✅ Liste des reviewers */}
        <div className="mt-2">
          <strong>Reviewer(s) :</strong>{" "}
          {trackerData.reviewers && trackerData.reviewers.length > 0 ? (
            <ul className="list-disc list-inside text-gray-700">
              {trackerData.reviewers.map((rev) => (
                <li key={rev.id}>
                  {rev.personnel
                    ? `${rev.personnel.nom} ${rev.personnel.prenoms}`
                    : "—"}
                </li>
              ))}
            </ul>
          ) : (
            <span>—</span>
          )}
        </div>
        <p>
          <strong>Date de création :</strong>{" "}
          {trackerData.date ? new Date(trackerData.date).toLocaleDateString() : "—"}
        </p>
      </div>

      {/* 📚 Liste des logs du tracker */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-700">🗂️ Logs associés</h2>

        {trackerData.trackerlogs && trackerData.trackerlogs.length > 0 ? (
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border text-left">Date</th>
                <th className="p-2 border text-left">Log</th>
                <th className="p-2 border text-left">Commentaire</th>
                <th className="p-2 border text-left">Statut</th>
                <th className="p-2 border text-left">Résultat</th>
              </tr>
            </thead>
            <tbody>
              {trackerData.trackerlogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="p-2 border">
                    {log.added_date ? new Date(log.added_date).toLocaleDateString() : "—"}
                  </td>
                  <td className="p-2 border">{log.log}</td>
                  <td className="p-2 border">{log.comment || "—"}</td>
                  <td className="p-2 border">{log.status}</td>
                  <td className="p-2 border">
                    {log.achievement === "positive"
                      ? "✅ Positif"
                      : log.achievement === "negative"
                      ? "❌ Négatif"
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">Aucun log pour ce tracker.</p>
        )}
      </div>
    </div>
  );
}
