"use client";

import Select from "react-select";
import { FaSave, FaSyncAlt, FaArrowLeft } from "react-icons/fa";
import { useState, useEffect } from "react";

export default function KpiForm({ onSubmit, onCancel, initialData = null, mode = "create" }) {
  const [fichePostes, setFichePostes] = useState([]);
  const [flash, setFlash] = useState(null); 
  const [form, setForm] = useState({
    titre: "",
    min_rating: 1,
    max_rating: 5,
    default_kpi: 3.0,
    ficheposte_id: "",
  });

  useEffect(() => {
    fetch("/api/ficheposte/read")
      .then((res) => res.json())
      .then((data) => {
        setFichePostes(data.map(fp => ({ value: fp.id, label: fp.intitule })));
      });
  }, []);

  useEffect(() => {
    if (initialData) {
      setForm({
        titre: initialData.titre,
        min_rating: initialData.min_rating,
        max_rating: initialData.max_rating,
        default_kpi: initialData.default_kpi,
        ficheposte_id: initialData.ficheposte_id,
        id: initialData.id,
      });
    }
  }, [initialData]);

  const handleSelectChange = (selectedOption) => {
    setForm(prev => ({ ...prev, ficheposte_id: selectedOption?.value || null }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = mode === "edit" ? "/api/kpi/update" : "/api/kpi/create";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          min_rating: parseInt(form.min_rating),
          max_rating: parseInt(form.max_rating),
          default_kpi: parseFloat(form.default_kpi),
          ficheposte_id: parseInt(form.ficheposte_id),
        }),
      });

      if (!res.ok) throw new Error(await res.text());

      setFlash({ type: "success", message: `KPI ${mode === "edit" ? "modifié" : "créé"} avec succès !` });
      setTimeout(() => setFlash(null), 3000);

      if (onSubmit) onSubmit();

      if (mode === "create") {
        setForm({ titre: "", min_rating: 1, max_rating: 5, default_kpi: 3.0, ficheposte_id: "" });
      }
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
          <h2 className="text-xl font-bold">{mode === "EDITER" ? "MODIFICATION" : "CREATION"}</h2>
          {onCancel && (
            <button type="button" onClick={onCancel} className="flex items-center gap-2 bg-gray-300 text-gray-800 px-3 py-1 rounded hover:bg-gray-400 transition">
              <FaArrowLeft /> Retour
            </button>
          )}
        </div>

        <input
          type="text"
          name="titre"
          placeholder="Titre"
          value={form.titre}
          onChange={handleChange}
          required
          className="w-full border p-2 rounded"
        />

        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="number"
            name="min_rating"
            value={form.min_rating}
            onChange={handleChange}
            className="flex-1 border p-2 rounded"
            min={0}
          />
          <input
            type="number"
            name="max_rating"
            value={form.max_rating}
            onChange={handleChange}
            className="flex-1 border p-2 rounded"
            min={1}
          />
          <input
            type="number"
            name="default_kpi"
            value={form.default_kpi}
            onChange={handleChange}
            className="w-24 border p-2 rounded"
            step="0.1"
          />
        </div>

        <Select
          options={fichePostes}
          onChange={handleSelectChange}
          value={fichePostes.find(fp => fp.value === form.ficheposte_id) || null}
          placeholder="Sélectionner un Fiche Poste"
        />

        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          {mode === "edit" ? <FaSyncAlt /> : <FaSave />}
          {mode === "edit" ? "Mettre à jour" : "Enregistrer"}
        </button>
      </form>
    </div>
  );
}
