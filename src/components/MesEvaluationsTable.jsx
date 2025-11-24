"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import EvaluationVue from "./EvaluationVue";

export default function Mesevaluation() {
  const [status, setStatus]  = useState("");
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewEval, setViewEval] = useState(null);
  const [user,setUser]=useState(null);

    // Récupération utilisateur connecté


  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setStatus(""); // utilisateur connecté
        } else {
          setStatus("unauthenticated");
        }
      } catch (err) {
        console.error(err);
        setStatus("unauthenticated");
      } finally {
        setLoading(false);
      }
    };

    
    fetchUser();
  }, []); // <-- s'exécute une seule fois au montage

  // Récupération des évaluations une fois que user est défini
  useEffect(() => {
    if (!user) return;

    const fetchEvaluations = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/mesevaluation/page?email=${user.email}`);
        const data = await res.json();
        setEvaluations(data);
      } catch (err) {
        console.error("Erreur fetch :", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluations();
  }, [user]); // <-- ne s'exécute que lorsque user change

 
  if (loading) return <p>Chargement...</p>;
  if (status === "unauthenticated") return <p>Veuillez vous connecter pour voir vos évaluations.</p>;
console.log(evaluations);
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Mes Évaluations</h1>

      {evaluations.length === 0 ? (
        <p className="text-center text-gray-500">Aucune évaluation trouvée pour votre compte.</p>
      ) : (
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full border">
            <thead className="bg-gray-200 text-gray-700">
              <tr>
                <th className="px-4 py-3 border">Personnel</th>
                <th className="px-4 py-3 border">Poste</th>
                <th className="px-4 py-3 border">Début</th>
                <th className="px-4 py-3 border">Fin</th>
                <th className="px-4 py-3 border">Note</th>
                <th className="px-4 py-3 border text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map((item) => (
                <tr key={item.id} className="text-gray-700 hover:bg-gray-50">
                  <td className="px-4 py-3 border">{item.reviewer?.nom} {item.reviewer?.prenoms}</td>
                  <td className="px-4 py-3 border">{item.jobtitle?.intitule}</td>
                  <td className="px-4 py-3 border">{new Date(item.review_start).toLocaleDateString()}</td>
                  <td className="px-4 py-3 border">{new Date(item.review_end).toLocaleDateString()}</td>
                  <td className="px-4 py-3 border">{item.final_rate}</td>
                  <td className="px-4 py-3 border text-center">
                    <button
                      onClick={() => setViewEval(item.id)}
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

      {/* Modal */}
      {viewEval && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-10 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full p-6 relative">
            <button
              onClick={() => setViewEval(null)}
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-900"
            >
              ✖
            </button>
            <EvaluationVue reviewId={viewEval} />
          </div>
        </div>
      )}
    </div>
  );
}

