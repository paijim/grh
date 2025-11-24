"use client";

import { useEffect, useState } from "react";
import TrackerVue from "./TrackerVue";
import { Eye } from "lucide-react";


export default function ListeSuivieTable() {
  const [trackers, setTrackers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [viewTracker, setViewTracker] = useState(null);

  // 🔹 Récupération de l'utilisateur connecté
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (data.user) setUser(data.user);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // 🔹 Récupération des trackers suivis
  useEffect(() => {
    if (!user) return;

    const fetchTrackers = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/listesuivie/page?email=${user.email}`);
        const data = await res.json();
        console.log("Trackers récupérés :", data);
        setTrackers(data);
      } catch (err) {
        console.error("Erreur fetch trackers :", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrackers();
  }, [user]);

  if (loading) return <p className="text-center mt-10">Chargement...</p>;
  if (!user) return <p className="text-center mt-10">Veuillez vous connecter pour voir vos suivis.</p>;

  return (
    <div className="p-6 min-h-screen bg-gray-100">
      <h1 className="text-2xl font-bold mb-6 text-center">Mes Suivis</h1>

      {trackers.length === 0 ? (
        <p className="text-center text-gray-500">Aucun suivi trouvé pour votre compte.</p>
      ) : (
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full border">
            <thead className="bg-gray-200 text-gray-700">
              <tr>
                <th className="px-4 py-3 border">Nom Tracker</th>
                <th className="px-4 py-3 border">Personnel concerné</th>
                <th className="px-4 py-3 border text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {trackers.map((tracker) => (
                <tr key={tracker.id} className="text-gray-700 hover:bg-gray-50">
                  <td className="px-4 py-3 border">{tracker.nom}</td>
                  <td className="px-4 py-3 border">
                    {tracker.personnel ? `${tracker.personnel.nom} ${tracker.personnel.prenoms}` : "—"}
                  </td>
                  <td className="px-4 py-3 border text-center">
                    <button
                      onClick={() => setViewTracker(tracker.id)}
                      className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal TrackerVue */}
      {viewTracker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-10 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-6xl w-full p-6 relative">
            <button
              onClick={() => setViewTracker(null)}
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-900"
            >
              ✖
            </button>
            <TrackerVue trackerId={viewTracker} />
          </div>
        </div>
      )}
    </div>
  );
}
