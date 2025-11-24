"use client";
import { useState, useEffect } from "react";
import Select from "react-select";

export default function AssignTrackerAndReviewers() {
  const [personnels, setPersonnels] = useState([]);
  const [trackers, setTrackers] = useState([]);
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);
  const [trackerName, setTrackerName] = useState("");
  const [trackerDate, setTrackerDate] = useState("");
  const [selectedTracker, setSelectedTracker] = useState(null);
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [trackerCreated, setTrackerCreated] = useState(false);

  // 🔥 Flash message
  const [flashMessage, setFlashMessage] = useState("");
  const [flashType, setFlashType] = useState("success"); // success | error

  const showFlash = (msg, type = "success") => {
    setFlashMessage(msg);
    setFlashType(type);

    setTimeout(() => {
      setFlashMessage("");
    }, 3000);
  };

  useEffect(() => {
    fetch("/api/personnel/read")
      .then((res) => res.json())
      .then((data) => setPersonnels(data));
  }, []);

  useEffect(() => {
    fetch("/api/trackers/read")
      .then((res) => res.json())
      .then((data) => setTrackers(data))
      .catch((err) =>
        console.error("Erreur lors du chargement des trackers :", err)
      );
  }, []);

  const handleCreateTracker = async () => {
    if (!selectedPersonnel || !trackerName || !trackerDate)
      return showFlash("⚠️ Veuillez remplir tous les champs !", "error");

    const res = await fetch("/api/trackers/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: trackerName,
        date: trackerDate,
        personnel_id: selectedPersonnel,
      }),
    });

    const newTracker = await res.json();

    setTrackers((prev) => [...prev, newTracker]);
    setSelectedTracker(newTracker.id);
    setTrackerCreated(true);

    showFlash("Tracker créé avec succès !");
  };

  const handleAssignReviewers = async () => {
    if (!selectedTracker)
      return showFlash("⚠️ Veuillez choisir un tracker !", "error");

    await fetch("/api/reviewers/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tracker_id: selectedTracker,
        reviewers: selectedReviewers,
      }),
    });

    setSelectedReviewers([]);
    showFlash("Suiveurs enregistrés !");
  };

  return (
    <div className="flex justify-center py-10">

      {/* 🔥 FLASH MESSAGE */}
      {flashMessage && (
        <div
          className={`
            fixed top-20 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg text-white transition-all duration-300
            ${flashType === "success" ? "bg-green-600" : "bg-red-600"}
            animate-fade-in
          `}
        >
          {flashMessage}
        </div>
      )}

      <div className="w-full max-w-2xl space-y-8 bg-white p-6 rounded-2xl shadow-md border border-gray-200">
        
        {/* Étape 1 */}
        <div className="space-y-4">
          <h2 className="font-bold text-xl text-center text-gray-700">
            🗂️ Création du Tracker
          </h2>

          <Select
            options={personnels.map((p) => ({
              value: p.id,
              label: p.nom,
            }))}
            value={
              selectedPersonnel
                ? {
                    value: selectedPersonnel,
                    label: personnels.find((p) => p.id === selectedPersonnel)?.nom,
                  }
                : null
            }
            onChange={(option) =>
              setSelectedPersonnel(option ? option.value : null)
            }
            placeholder="-- Choisir un employé --"
            isClearable
            className="w-full"
          />

          <input
            type="text"
            placeholder="Nom du tracker"
            value={trackerName}
            onChange={(e) => setTrackerName(e.target.value)}
            className="input input-bordered w-full"
          />

          <input
            type="date"
            value={trackerDate}
            onChange={(e) => setTrackerDate(e.target.value)}
            className="input input-bordered w-full"
          />

          <button className="btn btn-primary w-full" onClick={handleCreateTracker}>
            Créer le Tracker
          </button>
        </div>

        {/* Étape 2 */}
        {trackerCreated && (
          <div className="space-y-4 border-t border-gray-200 pt-6 animate-fade-in">
            <h2 className="font-bold text-xl text-center text-gray-700">
              👥 Assignement des Suiveurs
            </h2>

            <select
              value={selectedTracker || ""}
              onChange={(e) => setSelectedTracker(parseInt(e.target.value))}
              className="select select-bordered w-full"
            >
              <option value="" disabled>
                -- Choisir un tracker --
              </option>
              {trackers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nom} ({personnels.find((p) => p.id === t.personnel_id)?.nom})
                </option>
              ))}
            </select>

            <Select
              isMulti
              options={personnels.map((p) => ({
                value: p.id,
                label: p.nom,
              }))}
              value={personnels
                .filter((p) => selectedReviewers.includes(p.id))
                .map((p) => ({ value: p.id, label: p.nom }))}
              onChange={(selectedOptions) =>
                setSelectedReviewers(selectedOptions.map((opt) => opt.value))
              }
              placeholder="Sélectionner le(s) suiveur(s)"
              className="w-full"
            />

            <button
              className="btn btn-success w-full"
              onClick={handleAssignReviewers}
            >
              Enregistrer les Suiveurs
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
