"use client";
import { useState, useEffect } from 'react';
import GestevaluationForm from './GestevaluationForm';
import EvaluationVue from './EvaluationVue';
import RatingForm from "./RatingForm";
import { Trash2, PenSquare, PlusCircle, Star, Eye, XCircle, CheckCircle } from "lucide-react";

export default function GestevaluationCards() {
  const [evaluations, setEvaluations] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedEval, setSelectedEval] = useState(null);
  const [ratingEval, setRatingEval] = useState(null);
  const [viewEval, setViewEval] = useState(null);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = () => {
    fetch('/api/gestevaluation/read')
      .then(res => res.json())
      .then(data => setEvaluations(data));
  };

  const handleEditClick = (evaluation) => {
    setSelectedEval(evaluation);
    setIsCreating(false);
    setIsEditing(true);
  };

  const handleDeleteClick = async (id) => {
    if (confirm("Es-tu sûr de vouloir supprimer cette évaluation ?")) {
      try {
        const res = await fetch('/api/gestevaluation/delete', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id }),
        });
        if (res.ok) {
          fetchEvaluations();
          setFlash({ type: 'success', message: 'Évaluation supprimée !' });
          setTimeout(() => setFlash(null), 3000);
        }
      } catch (error) {
        console.error('Erreur réseau :', error);
        setFlash({ type: 'error', message: 'Erreur réseau lors de la suppression.' });
        setTimeout(() => setFlash(null), 3000);
      }
    }
  };

  const handleAjoutClick = () => {
    setIsCreating(true);
    setIsEditing(false);
    setSelectedEval(null);
  };

  const handleFormSubmit = () => {
    setIsCreating(false);
    setIsEditing(false);
    setSelectedEval(null);
    fetchEvaluations();
  };

  const handleRateClick = (evaluation) => {
    setRatingEval(evaluation);
    setIsCreating(false);
    setIsEditing(false);
    setSelectedEval(null);
  };

  const handleCloseRating = () => setRatingEval(null);

  const handleRatingSubmit = () => {
    setRatingEval(null);
    fetchEvaluations();
  };

  return (
    <div className="p-4 flex flex-col items-center relative">

      {/* Flash Message */}
      {flash && (
        <div className="fixed inset-0 z-50 flex justify-center items-center pointer-events-none">
          <div
            className={`flex items-center gap-3 px-6 py-4 rounded-lg shadow-lg text-white pointer-events-auto transition-all duration-500
              ${flash.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}
          >
            {flash.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
            <span>{flash.message}</span>
          </div>
        </div>
      )}

      {/* Forms */}
      {isEditing && <GestevaluationForm initialData={selectedEval} onSubmit={handleFormSubmit} mode="edit" />}
      {isCreating && <GestevaluationForm onSubmit={handleFormSubmit} mode="create" />}
      {ratingEval && <RatingForm evaluation={ratingEval} onClose={handleCloseRating} onSubmit={handleRatingSubmit} />}

      {/* Header */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">LISTE DES EVALUATIONS</h2>
        <button
          onClick={handleAjoutClick}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
        >
          <PlusCircle size={20} /> Ajouter
        </button>
      </div>

      {/* Cartes */}
      <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {evaluations.length > 0 ? evaluations.map(e => (
          <div key={e.id} className="bg-white rounded-xl shadow-md p-4 flex flex-col justify-between hover:shadow-lg transition">
            <div className="mb-3">
              <p className="text-gray-700"><span className="font-semibold">Reviewer:</span> {e.reviewer?.nom} {e.reviewer?.prenom}</p>
              <p className="text-gray-700"><span className="font-semibold">Poste:</span> {e.jobtitle?.intitule}</p>
              <p className="text-gray-700"><span className="font-semibold">Début:</span> {new Date(e.review_start).toLocaleDateString()}</p>
              <p className="text-gray-700"><span className="font-semibold">Fin:</span> {new Date(e.review_end).toLocaleDateString()}</p>
              <p className="text-gray-700"><span className="font-semibold">Note:</span> {e.final_rate}</p>
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <button onClick={() => handleEditClick(e)} className="p-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition">
                <PenSquare size={16} />
              </button>
              <button onClick={() => handleDeleteClick(e.id)} className="p-2 bg-red-400 text-white rounded-lg hover:bg-red-500 transition">
                <Trash2 size={16} />
              </button>
              <button onClick={() => handleRateClick(e)} className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition">
                <Star size={16} />
              </button>
              <button onClick={() => setViewEval(e.id)} className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition">
                <Eye size={16} />
              </button>
            </div>
          </div>
        )) : (
          <p className="col-span-full text-center text-gray-500 py-6">Aucune évaluation disponible</p>
        )}
      </div>

      {/* Vue détail */}
      {viewEval && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-10 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-6xl w-full p-6 relative">
            <button onClick={() => setViewEval(null)} className="absolute top-2 right-2 text-gray-600 hover:text-gray-900">✖</button>
            <EvaluationVue reviewId={viewEval} />
          </div>
        </div>
      )}

    </div>
  );
}
