"use client";
import { useState, useEffect } from "react";
import TrackerLogForm from "./TrackerLogForm";
import TrackerVue from "./TrackerVue";
import { Trash2, PenSquare, PlusCircle, CheckCircle, XCircle, Eye, Star } from "lucide-react";

export default function TrackerLogCards() {
  const [trackerLogs, setTrackerLogs] = useState([]);
  const [flash, setFlash] = useState(null);
  const [viewTracker, setViewTracker] = useState(null);
  const [showLogFormModal, setShowLogFormModal] = useState(false);
  const [selectedTrackerLog, setSelectedTrackerLog] = useState(null); // pour le form

  useEffect(() => {
    fetchTrackerLogs();
  }, []);

  const fetchTrackerLogs = () => {
    fetch("/api/trackerlog/read")
      .then((res) => res.json())
      .then((data) => setTrackerLogs(data));
  };

  const handleEditClick = (log) => {
    setSelectedTrackerLog(log);
    setShowLogFormModal(true);
  };

  const handleDeleteClick = async (id) => {
    if (!confirm("Es-tu sûr de vouloir supprimer ce Tracker Log ?")) return;

    try {
      const res = await fetch("/api/trackerlog/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        fetchTrackerLogs();
        setFlash({ type: "success", message: "Tracker Log supprimé !" });
        setTimeout(() => setFlash(null), 3000);
      }
    } catch (error) {
      console.error(error);
      setFlash({ type: "error", message: "Erreur réseau lors de la suppression." });
      setTimeout(() => setFlash(null), 3000);
    }
  };

  const handleAddLogClick = (log) => {
    // Ouvre la modal pour créer un nouveau log déjà lié au tracker
    setSelectedTrackerLog({
      tracker_id: log.tracker_id,
      tracker_name: log.tracker?.nom || `Tracker ${log.tracker_id}`,
    });
    setShowLogFormModal(true);
  };

  const handleNewClick = () => {
    setSelectedTrackerLog(null);
    setShowLogFormModal(true);
  };

  const handleFormSubmit = () => {
    setShowLogFormModal(false);
    setSelectedTrackerLog(null);
    fetchTrackerLogs();
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "terminé": return "bg-green-500 text-white";
      case "en cours": return "bg-blue-500 text-white";
      case "en attente": return "bg-yellow-400 text-black";
      case "annulé": return "bg-red-500 text-white";
      default: return "bg-gray-300 text-black";
    }
  };

  const getAchievementBadge = (achievement) => {
    switch (achievement?.toLowerCase()) {
      case "positive": return "bg-green-500 text-white";
      case "negative": return "bg-red-500 text-white";
      case "neutral": return "bg-gray-400 text-white";
      default: return "bg-gray-300 text-black";
    }
  };

  return (
    <div className="p-6 flex flex-col items-center relative">
      {/* Flash Message */}
      {flash && (
        <div className="fixed inset-0 z-50 flex justify-center items-center pointer-events-none">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-lg shadow-lg text-white pointer-events-auto transition-all duration-500
            ${flash.type === "success" ? "bg-green-500" : "bg-red-500"}`}>
            {flash.type === "success" ? <CheckCircle size={20} /> : <XCircle size={20} />}
            <span>{flash.message}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Liste des Tracker Logs</h2>
        <button
          onClick={handleNewClick}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
        >
          <PlusCircle size={20} /> Ajouter
        </button>
      </div>

      {/* Cartes */}
      <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {trackerLogs.length > 0 ? trackerLogs.map((log) => (
          <div key={log.id} className="bg-white rounded-xl shadow-md p-4 flex flex-col justify-between hover:shadow-lg transition">
            <div className="mb-3 space-y-1">
              <p className="text-gray-700"><span className="font-semibold">Log:</span> {log.log}</p>
              <p className="text-gray-700"><span className="font-semibold">Commentaire:</span> {log.comment || "-"}</p>
              <p className={`inline-block px-2 py-1 rounded-full text-sm ${getStatusBadge(log.status)}`}>{log.status}</p>
              <p className={`inline-block px-2 py-1 rounded-full text-sm ${getAchievementBadge(log.achievement)}`}>{log.achievement || "-"}</p>
              <p className="text-gray-700"><span className="font-semibold">Tracker:</span> {log.tracker?.nom || `Tracker ${log.tracker_id}`}</p>
              <p className="text-gray-700 text-sm"><span className="font-semibold">Ajouté le:</span> {new Date(log.added_date).toLocaleString()}</p>
              <p className="text-gray-700 text-sm"><span className="font-semibold">Modifié le:</span> {new Date(log.modified_date).toLocaleString()}</p>
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <button onClick={() => setViewTracker(log.tracker_id)} className="p-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition">
                <Eye size={16} />
              </button>
              {/* Bouton ⭐ ouvre la modal pour créer un log avec ce tracker déjà sélectionné */}
              <button onClick={() => handleAddLogClick(log)} className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition">
                <Star size={16} />
              </button>
              <button onClick={() => handleEditClick(log)} className="p-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition">
                <PenSquare size={16} />
              </button>
              <button onClick={() => handleDeleteClick(log.id)} className="p-2 bg-red-400 text-white rounded-lg hover:bg-red-500 transition">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        )) : (
          <p className="col-span-full text-center text-gray-500 py-6">Aucun Tracker Log disponible</p>
        )}
      </div>

      {/* Modal TrackerLogForm */}
      {showLogFormModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-10 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6 relative">
            <button onClick={() => setShowLogFormModal(false)} className="absolute top-2 right-2 text-gray-600 hover:text-gray-900">
              ✖
            </button>
            <TrackerLogForm
              initialData={selectedTrackerLog}
              onSubmit={handleFormSubmit}
              mode={selectedTrackerLog?.id ? "edit" : "create"}
            />
          </div>
        </div>
      )}

      {/* Modal View Tracker */}
      {viewTracker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-10 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-6xl w-full p-6 relative">
            <button onClick={() => setViewTracker(null)} className="absolute top-2 right-2 text-gray-600 hover:text-gray-900">
              ✖
            </button>
            <TrackerVue trackerId={viewTracker} />
          </div>
        </div>
      )}
    </div>
  );
}
