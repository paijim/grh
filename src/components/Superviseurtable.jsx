"use client";
import { useState, useEffect } from "react";
import SuperviseurForm from "./SuperviseurForm";
import { Trash2, PenSquare, PlusCircle, CheckCircle, XCircle } from "lucide-react";

export default function SuperviseurCards() {
  const [superviseurs, setSuperviseurs] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedSuperviseur, setSelectedSuperviseur] = useState(null);
  const [flash, setFlash] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchSuperviseurs();
  }, []);

  const fetchSuperviseurs = () => {
    fetch("/api/superviseur/read")
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data.superviseurs) ? data.superviseurs : [];
        setSuperviseurs(list);
      })
      .catch(() => setSuperviseurs([]));
  };

  const handleEditClick = (sup) => {
    setSelectedSuperviseur(sup);
    setIsCreating(false);
    setIsEditing(true);
  };

  const handleAjoutClick = () => {
    setIsCreating(true);
    setIsEditing(false);
    setSelectedSuperviseur(null);
  };

  const handleFormSubmit = (mode) => {
    setIsEditing(false);
    setIsCreating(false);
    setSelectedSuperviseur(null);
    fetchSuperviseurs();
    setFlash({ type: 'success', message: `Superviseur ${mode === 'edit' ? 'modifié' : 'créé'} avec succès !` });
    setTimeout(() => setFlash(null), 3000);
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await fetch("/api/superviseur/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });
      if (res.ok) {
        fetchSuperviseurs();
        setFlash({ type: "success", message: "Superviseur supprimé avec succès !" });
      } else {
        setFlash({ type: "error", message: "Erreur lors de la suppression." });
      }
    } catch (error) {
      setFlash({ type: "error", message: "Erreur réseau : " + error.message });
    } finally {
      setShowConfirm(false);
      setDeleteId(null);
      setTimeout(() => setFlash(null), 3000);
    }
  };

  const cancelDelete = () => {
    setShowConfirm(false);
    setDeleteId(null);
  };

  return (
    <div className="p-6 flex flex-col items-center relative">

      {/* Flash message */}
      {flash && (
        <div className="fixed inset-0 z-50 flex justify-center items-center pointer-events-none">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-lg shadow-lg text-white pointer-events-auto transition-all duration-500 ${flash.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
            {flash.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
            <span>{flash.message}</span>
          </div>
        </div>
      )}

      {/* Confirmation suppression */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-80 text-center">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">⚠️ Confirmation</h3>
            <p className="text-gray-600 mb-6">Voulez-vous vraiment supprimer ce superviseur ?</p>
            <div className="flex justify-center gap-3">
              <button onClick={confirmDelete} className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition">Oui, supprimer</button>
              <button onClick={cancelDelete} className="px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 transition">Annuler</button>
            </div>
          </div>
        </div>
      )}

      {/* Formulaires */}
      {isEditing && <SuperviseurForm initialData={selectedSuperviseur} onSubmit={() => handleFormSubmit('edit')} mode="edit" />}
      {isCreating && <SuperviseurForm onSubmit={() => handleFormSubmit('create')} mode="create" />}

      {/* Header + Ajouter */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">LISTE DES SUPERVISEURS</h2>
        <button onClick={handleAjoutClick} className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition">
          <PlusCircle size={20} /> Ajouter
        </button>
      </div>

      {/* Cartes */}
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {superviseurs.length > 0 ? superviseurs.map((sup) => (
          <div key={sup.id} className="bg-white rounded-xl shadow-md p-4 flex flex-col justify-between hover:shadow-lg transition">
            <div className="mb-3">
              <p className="text-gray-700"><span className="font-semibold">ID:</span> {sup.id}</p>
              <p className="text-gray-700"><span className="font-semibold">Personnel:</span> {sup.personnel?.nom || "—"}</p>
              <p className="text-gray-700"><span className="font-semibold">Review ID:</span> {sup.review_id}</p>
              <p className="text-gray-700"><span className="font-semibold">Type:</span> {sup.type}</p>
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <button onClick={() => handleEditClick(sup)} className="p-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition">
                <PenSquare size={16} />
              </button>
              <button onClick={() => handleDeleteClick(sup.id)} className="p-2 bg-red-400 text-white rounded-lg hover:bg-red-500 transition">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        )) : (
          <p className="col-span-full text-center text-gray-500 py-6">Aucun superviseur disponible</p>
        )}
      </div>
    </div>
  );
}
