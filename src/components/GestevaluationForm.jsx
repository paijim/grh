"use client";

import { useState, useEffect } from "react";
import Select from "react-select";
import { FaSave, FaSyncAlt } from "react-icons/fa";

export default function GestevaluationForm({ onSubmit, initialData = null, mode = "create" }) {
  const [personnelOptions, setPersonnelOptions] = useState([]);
  const [fichePostes, setFichePostes] = useState([]);

  // Formulaire
  const [form, setForm] = useState({
    id: null,
    reviewer_id: "",
    personnnel_id: "",
    review_start: "",
    review_end: "",
    duedate: "",
    completed_date: "",
    activated_date: "",
    final_comment: "",
    final_rate: "",
    jobtitle_id: "",
  });

  // États de contrôle d'affichage
  const [reviewerSelected, setReviewerSelected] = useState(false);
  const [personnelSelected, setPersonnelSelected] = useState(false);

  // Chargement des options personnel & ficheposte
  useEffect(() => {
    fetch("/api/personnel/read")
      .then((res) => res.json())
      .then((data) => {
        setPersonnelOptions(
          data.map((p) => ({
            value: p.id,
            label: `${p.nom} ${p.prenom || ""}`.trim(),
          }))
        );
      });

    fetch("/api/ficheposte/read")
      .then((res) => res.json())
      .then((data) => {
        setFichePostes(
          data.map((fp) => ({
            value: fp.id,
            label: fp.intitule,
          }))
        );
      });
  }, []);

  // Initialisation en mode edit
  useEffect(() => {
    if (initialData) {
      setForm({
        id: initialData.id || null,
        reviewer_id: initialData.reviewer_id || "",
        personnnel_id: initialData.personnnel_id || "",
        review_start: initialData.review_start || "",
        review_end: initialData.review_end || "",
        duedate: initialData.duedate || "",
        completed_date: initialData.completed_date || "",
        activated_date: initialData.activated_date || "",
        final_comment: initialData.final_comment || "",
        final_rate: initialData.final_rate || "",
        jobtitle_id: initialData.jobtitle_id || "",
      });
      setReviewerSelected(!!initialData.reviewer_id);
      setPersonnelSelected(!!initialData.personnnel_id);
    }
  }, [initialData]);

  // Filtrer personnel pour exclure superviseur sélectionné
  const filteredPersonnelOptions = personnelOptions.filter(
    (p) => p.value !== form.reviewer_id
  );

  // Gestion changement inputs texte/date/number
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Gestion changement selects
const handleSelectChange = (selectedOption, action) => {
  const val = selectedOption?.value || "";

  if (action.name === "reviewer_id") {
    setReviewerSelected(!!val);
    setForm((prev) => ({
      ...prev,
      reviewer_id: val,
      personnnel_id: "", // reset personnel si superviseur change
    }));
    setPersonnelSelected(false);
  } else if (action.name === "personnnel_id") {
    setPersonnelSelected(!!val);
    setForm((prev) => ({
      ...prev,
      personnnel_id: val,
    }));
  } else if (action.name === "jobtitle_id") {
    setForm((prev) => ({
      ...prev,
      jobtitle_id: val,
    }));
  }
};


  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // 1. Création ou update de l'évaluation
      const urlEval = mode === "edit" ? "/api/gestevaluation/update" : "/api/gestevaluation/create";
      const methodEval = mode === "edit" ? "PUT" : "POST";

      const resEval = await fetch(urlEval, {
        method: methodEval,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          review_start: form.review_start,
          review_end: form.review_end,
          duedate: form.duedate,
          completed_date: form.completed_date ? form.completed_date : null,
          activated_date: form.activated_date,
          final_comment: form.final_comment?.trim() ? form.final_comment.trim() : null,
          final_rate: form.final_rate ? parseInt(form.final_rate) : null, 
          reviewer_id: parseInt(form.reviewer_id),
          jobtitle_id: parseInt(form.jobtitle_id),
        }),
      });

      if (!resEval.ok) throw new Error(await resEval.text());
      const dataEval = await resEval.json();

      // 2. Récupérer l'id de l'évaluation créée / mise à jour
      const reviewId = dataEval.id;

      // 3. Création ou mise à jour du superviseur lié à cette évaluation
      if (form.personnnel_id) {
        const resSup = await fetch("/api/superviseur/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            review_id: reviewId,
            personnel_id: parseInt(form.personnnel_id),
            type: "superviseur", // adapte selon ta logique
          }),
        });

        if (!resSup.ok) throw new Error(await resSup.text());
      }

      alert(`Évaluation ${mode === "edit" ? "modifiée" : "créée"} avec succès !`);

      setForm((prev) => ({ ...prev, id: reviewId }));

      if (onSubmit) onSubmit();
    } catch (err) {
      alert("Erreur : " + err.message);
    }
  };

  const labels =["date debut", "date fin", "date d'evaluation", "date completion", "date d'activation"]

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4 bg-white rounded shadow-md max-w-3xl mx-auto">
      <h2 className="text-xl font-bold">{mode === "edit" ? "Modifier" : "Créer"} une évaluation</h2>

      {/* Select Superviseur */}
      <Select
        name="reviewer_id"
        options={personnelOptions}
        value={personnelOptions.find((p) => p.value === form.reviewer_id) || null}
        onChange={handleSelectChange}
        placeholder="Sélectionner le personnel"
        className="mb-4"
      />

      {/* Select Personnel supervisé (filtré) */}
      {reviewerSelected && (
        <Select
          name="personnnel_id"
          options={filteredPersonnelOptions}
          value={filteredPersonnelOptions.find((p) => p.value === form.personnnel_id) || null}
          onChange={handleSelectChange}
          placeholder="Sélectionner le supervisur"
          className="mb-4"
        />
      )}

      {/* Affiche seulement si superviseur ET personnel sont sélectionnés */}
      {reviewerSelected && personnelSelected && (
        <>
          <div className="grid grid-cols-2 gap-4">
            {["review_start", "review_end", "duedate", "completed_date", "activated_date"].map((field,index) => (
              
              <div key={field} className="flex flex-col">
        <label htmlFor={field} className="mb-1 font-medium text-gray-700 capitalize">
         {labels[index]} 
        </label>
              <input
                key={field}
                type="date"
                name={field}
                value={form[field]?.slice(0, 10) || ""}
                onChange={handleChange}
                required={field !== "completed_date"}
                className="border p-2 rounded w-full"
                placeholder={field.replace(/_/g, " ")}
              />
              </div>
            ))}
          </div>

          <textarea
            name="final_comment"
            placeholder="Commentaire final"
            value={form.final_comment}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            rows={3}
          />

          <input
            type="number"
            name="final_rate"
            placeholder="Note finale"
            value={form.final_rate}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            min={0}
            max={10}
        
          />

          <Select
            name="jobtitle_id"
            options={fichePostes}
            value={fichePostes.find((fp) => fp.value === form.jobtitle_id) || null}
            onChange={handleSelectChange}
            placeholder="Sélectionner un poste"
          />

          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mt-4"
          >
            {mode === "edit" ? <FaSyncAlt /> : <FaSave />}
            {mode === "edit" ? " Modifier" : " Enregistrer"}
          </button>
        </>
      )}
    </form>
  );
}
