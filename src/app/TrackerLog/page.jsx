"use client";

import { useState } from "react";
import AssignReviewer from '@/components/AssignReviewer';
import TrackerLogTable from "@/components/TrackerLogTable";

export default function TrackerLogPage() {
  const [step, setStep] = useState(1);

  const handleNext = () => setStep(step + 1);
  const handlePrev = () => setStep(step - 1);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center">GESTION DE SUIVI</h1>

      {step === 1 && (
        <div>
          <AssignReviewer />
          <div className="flex justify-end mt-4">
            <button className="btn btn-primary" onClick={handleNext}>
              Étape suivante ➜
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <TrackerLogTable />
          <div className="flex justify-between mt-4">
            <button className="btn btn-secondary" onClick={handlePrev}>
              ⬅ Étape précédente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
