"use client";

import Select from 'react-select';
import { FaSave, FaSyncAlt, FaArrowLeft } from "react-icons/fa";
import { useState, useEffect } from 'react';

export default function SuperviseurForm({ onSubmit, onCancel, initialData = null, mode = 'create' }) {
  const [personnels, setPersonnels] = useState([]);
  const [flash, setFlash] = useState(null);
  const [form, setForm] = useState({
    review_id: '',
    personnel_id: '',
    type: '',
  });

  // Charger les personnels pour le select
  useEffect(() => {
    fetch('/api/personnel/read')
      .then(res => res.json())
      .then(data => {
        const personnelsArray = Array.isArray(data)
          ? data
          : Array.isArray(data.personnels)
            ? data.personnels
            : [];
        const options = personnelsArray.map(p => ({
          value: p.id,
          label: `${p.nom} ${p.prenoms || ''}`,
        }));
        setPersonnels(options);
      })
      .catch(err => console.error("Erreur de récupération des personnels :", err));
  }, []);

  // Pré-remplissage du formulaire en mode édition
  useEffect(() => {
    if (initialData) {
      setForm({
        review_id: initialData.review_id,
        personnel_id: initialData.personnel_id,
        type: initialData.type,
        id: initialData.id,
      });
    }
  }, [initialData]);

  const handleSelectChange = (selectedOption) => {
    setForm(prev => ({ ...prev, personnel_id: selectedOption?.value || null }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = mode === 'edit' ? '/api/superviseur/update' : '/api/superviseur/create';
      const method = mode === 'edit' ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          review_id: parseInt(form.review_id),
          personnel_id: parseInt(form.personnel_id),
        }),
      });

      if (!res.ok) throw new Error(await res.text());

      setFlash({ type: "success", message: `Superviseur ${mode === 'edit' ? 'modifié' : 'créé'} avec succès !` });
      setTimeout(() => setFlash(null), 3000);

      if (onSubmit) onSubmit();
      if (mode === 'create') setForm({ review_id: '', personnel_id: '', type: '' });
    } catch (err) {
      setFlash({ type: "error", message: "Erreur : " + err.message });
      setTimeout(() => setFlash(null), 4000);
    }
  };

  return (
    <div className="relative mt-6 mb-6">
      {/* Flash message */}
      {flash && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg text-white transition-all duration-300
          ${flash.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {flash.message}
        </div>
      )}

      <form className="p-6 space-y-4 bg-white shadow-md rounded-lg max-w-3xl mx-auto" onSubmit={handleSubmit}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold">{mode === 'EDITER' ? 'MODIFICATION' : 'CREATION'}</h2>
          {onCancel && (
            <button type="button" onClick={onCancel} className="flex items-center gap-2 bg-gray-300 text-gray-800 px-3 py-1 rounded hover:bg-gray-400 transition">
              <FaArrowLeft /> Retour
            </button>
          )}
        </div>

        <input
          type="number"
          name="review_id"
          placeholder="Review ID"
          value={form.review_id}
          onChange={handleChange}
          required
          className="w-full border p-2 rounded"
        />

        <Select
          options={personnels}
          onChange={handleSelectChange}
          value={personnels.find(p => p.value === form.personnel_id) || null}
          placeholder="Sélectionner un Personnel"
        />

        <input
          type="text"
          name="type"
          placeholder="Type de supervision"
          value={form.type}
          onChange={handleChange}
          required
          className="w-full border p-2 rounded"
        />

        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          {mode === 'edit' ? <FaSyncAlt /> : <FaSave />}
          {mode === 'edit' ? "Mettre à jour" : "Enregistrer"}
        </button>
      </form>
    </div>
  );
}
