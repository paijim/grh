'use client';

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, TextRun } from "docx";
import { saveAs } from "file-saver";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from "recharts";
import { FaUsers, FaClipboardList, FaFileAlt, FaChartLine, FaList, FaStar } from "react-icons/fa";

export default function Dashboard() {
  const router = useRouter();
  const { status } = useSession();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalPoste: 0, totalPersonnel: 0 });
  const [trackers, setTrackers] = useState([]);
  const [suivis, setSuivis] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  // --- USER CONNECTÉ ---
  useEffect(() => {
    fetch("/api/me", { credentials: "include" })
      .then(res => res.json())
      .then(data => setUser(data.user));
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  // --- FETCH DATA ---
  useEffect(() => {
    fetchStats();
    fetchTrackers();
    fetchSuivis();
    fetchEvaluations();
  }, [user]);

  const fetchStats = async () => {
    try {
      const [posteRes, personnelRes] = await Promise.all([
        fetch("/api/ficheposte/read"),
        fetch("/api/personnel/read")
      ]);
      const posteData = await posteRes.json();
      const personnelData = await personnelRes.json();
      setStats({ totalPoste: posteData.length, totalPersonnel: personnelData.length });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrackers = async () => {
    if (!user?.email) return;
    try {
      const res = await fetch(`/api/listesuivie/page?email=${user.email}`);
      const data = await res.json();
      setTrackers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSuivis = async () => {
    if (!user?.email) return;
    try {
      const res = await fetch(`/api/messuivies/page?email=${user.email}`);
      const data = await res.json();
      setSuivis(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEvaluations = async () => {
    if (!user?.email) return;
    try {
      const res = await fetch(`/api/mesevaluation/page?email=${user.email}`);
      const data = await res.json();
      setEvaluations(data);
    } catch (err) {
      console.error(err);
    }
  };

  // --- EXPORT FONCTIONS GÉNÉRIQUES ---
  const exportData = (type, format) => {
    const data =
      type === "trackers" ? trackers :
      type === "suivis" ? suivis :
      evaluations;

    if (!data || data.length === 0) return;

    const headers = {
      trackers: ["Nom Tracker", "Personnel"],
      suivis: ["Nom Suivi", "Tracker"],
      evaluations: ["Employé", "Note", "Statut"]
    };

    if (format === "csv" || format === "excel") {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, type);
      XLSX.writeFile(wb, `${type}.${format === "csv" ? "csv" : "xlsx"}`);
    }

    if (format === "pdf") {
      const doc = new jsPDF();
      doc.text(type.toUpperCase(), 14, 15);
      autoTable(doc, {
        startY: 25,
        head: [headers[type]],
        body:
          type === "trackers"
            ? data.map(r => [r.nom || r.name, r.personnel?.nom || "—"])
            : type === "suivis"
            ? data.map(s => [s.nom, s.tracker?.nom || "—"])
            : data.map(e => [e.reviewer?.nom || "—", e.final_rate || "—", e.status || "—"]),
      });
      doc.save(`${type}.pdf`);
    }

    if (format === "word") {
      (async () => {
        const headerCells = headers[type].map(h =>
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })],
            width: { size: 33, type: WidthType.PERCENTAGE }
          })
        );

        const bodyRows = data.map(r =>
          new TableRow({
            children:
              type === "trackers"
                ? [r.nom || r.name, r.personnel?.nom || "—"]
                : type === "suivis"
                ? [r.nom, r.tracker?.nom || "—"]
                : [r.reviewer?.nom || "—", r.final_rate?.toString() || "—", r.status || "—"]
              .map(v => new TableCell({
                children: [new Paragraph(v)],
                width: { size: 33, type: WidthType.PERCENTAGE }
              })),
          })
        );

        const doc = new Document({
          sections: [{
            children: [
              new Paragraph({ children: [new TextRun({ text: type.toUpperCase(), bold: true, size: 28 })], spacing: { after: 300 } }),
              new Table({ rows: [new TableRow({ children: headerCells }), ...bodyRows] })
            ]
          }]
        });
        const blob = await Packer.toBlob(doc);
        saveAs(blob, `${type}.docx`);
      })();
    }
  };

  // --- EXPORT ÉVALUATIONS DÉTAILLÉES ---
  const exportEvaluationDetails = (format) => {
    if (!evaluations || evaluations.length === 0) return;

    const headers = ["Employé", "Suivi", "Tracker", "Note"];
    const data = evaluations.map(e => [
      e.reviewer?.nom || "Inconnu",
      e.suivi?.nom || "—",
      e.tracker?.nom || "—",
      e.final_rate !== null ? Number(e.final_rate) : "—"
    ]);

    // Excel / CSV
    if (format === "excel" || format === "csv") {
      const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Évaluations");
      XLSX.writeFile(wb, `Evaluations.${format === "csv" ? "csv" : "xlsx"}`);
    }

    // PDF
    if (format === "pdf") {
      const doc = new jsPDF();
      doc.text("Évaluations détaillées", 14, 15);
      autoTable(doc, { startY: 25, head: [headers], body: data });
      doc.save("Evaluations.pdf");
    }

    // Word
    if (format === "word") {
      (async () => {
        const headerCells = headers.map(h =>
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })],
            width: { size: 25, type: WidthType.PERCENTAGE }
          })
        );
        const bodyRows = data.map(row =>
          new TableRow({
            children: row.map(v =>
              new TableCell({
                children: [new Paragraph(String(v))],
                width: { size: 25, type: WidthType.PERCENTAGE }
              })
            )
          })
        );
        const doc = new Document({
          sections: [{
            children: [
              new Paragraph({ children: [new TextRun({ text: "Évaluations détaillées", bold: true, size: 28 })], spacing: { after: 300 } }),
              new Table({ rows: [new TableRow({ children: headerCells }), ...bodyRows] })
            ]
          }]
        });
        const blob = await Packer.toBlob(doc);
        saveAs(blob, "Evaluations.docx");
      })();
    }
  };

  // --- GRAPH DATA ---
  const trackersChartData = trackers.reduce((acc, t) => {
    const name = t.personnel?.nom || "Inconnu";
    const found = acc.find(a => a.name === name);
    if (found) found.trackers += 1;
    else acc.push({ name, trackers: 1 });
    return acc;
  }, []);

  const suivisChartData = suivis.reduce((acc, s) => {
    const name = s.nom;
    const found = acc.find(a => a.name === name);
    if (found) found.suivis += 1;
    else acc.push({ name, suivis: 1 });
    return acc;
  }, []);

  const evaluationsChartData = evaluations.reduce((acc, e) => {
    const name = e.reviewer?.nom || "Inconnu";
    const note = e.final_rate !== null ? Number(e.final_rate) : 0;
    const found = acc.find(a => a.name === name);
    if (found) found.notes.push(note);
    else acc.push({ name, notes: [note] });
    return acc;
  }, []).map(e => ({
    name: e.name,
    moyenne: e.notes.length ? e.notes.reduce((a,b) => a+b, 0) / e.notes.length : 0
  }));

  if (status === "loading" || loading) return <p className="p-4 text-gray-500">Chargement...</p>;
  if (error) return <p className="p-4 text-red-500">Erreur : {error}</p>;

  return (
    <div className={`${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"} p-6 min-h-screen transition-colors duration-500`}>
      
      {/* HEADER */}
      <header className={`flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 rounded-2xl shadow-lg p-5 ${darkMode ? "bg-gray-800" : "bg-white"}`}>
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl shadow-lg">
              {user?.personnel?.nom?.[0] || "👤"}
            </div>
            <span className="absolute bottom-0 right-0 bg-green-500 border-2 border-white w-3 h-3 rounded-full"></span>
          </div>
          <div>
            <p className="text-sm text-gray-500">Bienvenue 👋</p>
            <h1 className="font-bold text-xl sm:text-2xl text-indigo-600">
              {user?.personnel?.nom} {user?.personnel?.prenoms}
            </h1>
            <p className="text-sm text-gray-400">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`mt-4 sm:mt-0 px-4 py-2 rounded-xl font-semibold transition ${darkMode ? "bg-gray-700 text-white" : "bg-indigo-600 text-white"}`}>
          {darkMode ? "☀️ Mode clair" : "🌙 Mode sombre"}
        </button>
      </header>

      {/* MINI STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
        {[ 
          { title: "Fiches de Poste", value: stats.totalPoste, icon: <FaFileAlt className="text-3xl" />, color: "from-green-400 to-green-600" },
          { title: "Personnel", value: stats.totalPersonnel, icon: <FaUsers className="text-3xl" />, color: "from-blue-400 to-blue-600" },
          { title: "Trackers", value: trackers.length, icon: <FaClipboardList className="text-3xl" />, color: "from-purple-400 to-purple-600" },
          { title: "Suivis", value: suivis.length, icon: <FaChartLine className="text-3xl" />, color: "from-yellow-400 to-yellow-600" },
          { title: "Évaluations", value: evaluations.length, icon: <FaStar className="text-3xl" />, color: "from-pink-400 to-pink-600" }
        ].map((card, idx) => (
          <div key={idx} className={`bg-gradient-to-r ${card.color} text-white p-5 rounded-2xl shadow-lg flex items-center gap-4 hover:scale-105 transition`}>
            {card.icon}
            <div>
              <p className="font-semibold">{card.title}</p>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* GRAPHIQUES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <ChartCard title="Trackers par Personnel" data={trackersChartData} dataKey="trackers" color="#4ade80" darkMode={darkMode} onExport={(f) => exportData("trackers", f)} />
        <ChartCard title="Suivis par Tracker" data={suivisChartData} dataKey="suivis" color="#3b82f6" darkMode={darkMode} onExport={(f) => exportData("suivis", f)} />
        <ChartCard title="Moyenne des Évaluations" data={evaluationsChartData} dataKey="moyenne" color="#f472b6" darkMode={darkMode} onExport={(f) => exportData("evaluations", f)} />
      </div>

      {/* LISTES RÉCENTES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <ListCard title="Derniers Trackers" icon={<FaClipboardList />} items={trackers.map(t => ({ name: t.nom, sub: t.personnel?.nom }))} color="green" />
        <ListCard title="Derniers Suivis" icon={<FaList />} items={suivis.map(s => ({ name: s.nom, sub: s.tracker?.nom }))} color="blue" />
        <ListCard title="Dernières Évaluations" icon={<FaStar />} items={evaluations.map(e => ({
          name: e.reviewer?.nom || "Inconnu",
          sub: `Note : ${e.final_rate !== null ? Number(e.final_rate) : "—"}`
        }))} color="pink" />
      </div>

      {/* TABLEAU DÉTAILLÉ DES ÉVALUATIONS */}
      <div className="mt-6 p-6 rounded-2xl shadow-lg bg-white dark:bg-gray-800">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-lg text-pink-600 flex items-center gap-2"><FaStar /> Évaluations détaillées</h3>
          <div className="flex gap-2">
            {["csv", "excel", "pdf", "word"].map(f => (
              <button key={f} onClick={() => exportEvaluationDetails(f)} className="px-3 py-1 bg-pink-600 text-white rounded hover:bg-pink-700 text-sm">{f.toUpperCase()}</button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-pink-100 dark:bg-pink-700 text-gray-700 dark:text-gray-200">
              <tr>
                <th className="px-4 py-2 text-left">Employé</th>
                <th className="px-4 py-2 text-left">Suivi</th>
                <th className="px-4 py-2 text-left">Tracker</th>
                <th className="px-4 py-2 text-left">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {evaluations.map((e, idx) => (
                <tr key={idx} className="hover:bg-pink-50 dark:hover:bg-pink-900">
                  <td className="px-4 py-2">{e.reviewer?.nom || "Inconnu"}</td>
                  <td className="px-4 py-2">{e.suivi?.nom || "—"}</td>
                  <td className="px-4 py-2">{e.tracker?.nom || "—"}</td>
                  <td className="px-4 py-2">{e.final_rate !== null ? Number(e.final_rate) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

// --- COMPOSANTS RÉUTILISABLES ---
function ChartCard({ title, data, dataKey, color, darkMode, onExport }) {
  const isLine = dataKey !== "trackers";
  return (
    <div className={`p-6 rounded-2xl shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}>
      <h3 className="font-semibold mb-4 text-lg">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        {isLine ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke={darkMode ? "#eee" : "#333"} />
            <YAxis stroke={darkMode ? "#eee" : "#333"} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} dot={{ r: 5 }} />
          </LineChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke={darkMode ? "#eee" : "#333"} />
            <YAxis stroke={darkMode ? "#eee" : "#333"} />
            <Tooltip />
            <Legend />
            <Bar dataKey={dataKey} fill={color} radius={[5, 5, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
      <div className="flex gap-3 mt-4 flex-wrap">
        {["csv", "excel", "pdf", "word"].map(f => (
          <button key={f} onClick={() => onExport(f)} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">{f.toUpperCase()}</button>
        ))}
      </div>
    </div>
  );
}

function ListCard({ title, icon, items, color }) {
  return (
    <div className="p-6 rounded-2xl shadow-lg bg-white dark:bg-gray-800">
      <h3 className={`font-semibold mb-4 text-lg flex items-center gap-2 text-${color}-600`}>{icon} {title}</h3>
      <ul className="space-y-2 max-h-80 overflow-y-auto">
        {items.slice(0, 10).map((item, i) => (
          <li key={i} className={`p-3 rounded hover:bg-${color}-50 flex justify-between`}>
            <span>{item.name}</span>
            <span className="text-sm text-gray-500">{item.sub}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
