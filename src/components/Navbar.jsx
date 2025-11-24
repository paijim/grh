'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaSignOutAlt } from "react-icons/fa";
import { useRouter } from "next/navigation";
import {
  FaCogs, FaClipboardList, FaUserTie, FaUsers,
  FaChartLine, FaUserShield, FaListUl, FaTasks, FaCheckCircle
} from "react-icons/fa";

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);

    // 🔹 Récupération du token et décodage si besoin
    const token = document.cookie
      .split('; ')
      .find(row => row.startsWith('token='))?.split('=')[1];

    if (token) {
      try {
        // Si tu utilises un JWT contenant le rôle :
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser(payload.user || payload); // adapte selon ta structure
      } catch (e) {
        console.error("Erreur décodage token :", e);
      }
    }
  }, []);

  if (!mounted || !user) return null;

  const handleLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    setUser(null);
    router.push("/login");
  };

  // ✅ Vérifier le rôle
  const isUserOnly = user.role === "user";
  const isAdminOrChef = ["admin", "chef", "directeur"].includes(user.role);

  return (
    <div className="navbar bg-gradient-to-r from-green-200 via-white to-green-100 text-gray-800 shadow-lg sticky top-0 z-50 px-6 py-3">
      {/* LOGO */}
      <div className="flex-1 flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-green-500 shadow-md hover:scale-105 transition">
            <Image src="/RM.png" alt="Logo" fill className="object-cover" />
          </div>
          <span className="text-2xl font-extrabold bg-gradient-to-r from-green-700 to-green-400 text-transparent bg-clip-text">
            ASSEMBLÉE NATIONALE
          </span>
        </Link>
      </div>

      {/* MENU */}
      <div className="flex-1 flex justify-center gap-4 items-center">
        {/* 🔸 Si c'est un simple user : afficher seulement ses menus personnels */}
        {isUserOnly && (
          <>
            <Dropdown
              title="ÉVALUATION"
              icon={<FaClipboardList className="mr-2 text-green-600" />}
              links={[
                { name: "Mes évaluations", href: "/Arevaluation", icon: <FaListUl className="text-green-500" /> },
              ]}
            />
            <Dropdown
              title="SUIVIS"
              icon={<FaUsers className="mr-2 text-green-600" />}
              links={[
                { name: "Mes suivis", href: "/Messuivis", icon: <FaUserTie className="text-green-500" /> },
              ]}
            />
          </>
        )}

        {/* 🔹 Si c’est un chef, directeur ou admin : afficher tout */}
        {isAdminOrChef && (
          <>
            <Dropdown
              title="CONFIGURATION"
              icon={<FaCogs className="mr-2 text-green-600" />}
              links={[
                { name: "Kpis", href: "/Kpi", icon: <FaChartLine className="text-green-500" /> },
                { name: "Superviseur", href: "/Superviseur", icon: <FaUserShield className="text-green-500" /> },
              ]}
            />

            <Dropdown
              title="ÉVALUATION"
              icon={<FaClipboardList className="mr-2 text-green-600" />}
              links={[
                { name: "Gestion évaluation", href: "/Gestevaluation", icon: <FaTasks className="text-green-500" /> },
                { name: "Liste évaluations", href: "/Mesevaluation", icon: <FaCheckCircle className="text-green-500" /> },
                { name: "Mes évaluations", href: "/Arevaluation", icon: <FaListUl className="text-green-500" /> },
              ]}
            />

            <Link
              href="/TrackerLog"
              className="flex items-center gap-2 px-3 py-2 text-black font-semibold rounded-lg hover:bg-green-200 hover:text-green-700 transition"
            >
              <FaUserTie className="text-green-600" /> SUIVIE
            </Link>

            <Dropdown
              title="DÉTAILS SUIVIS"
              icon={<FaUsers className="mr-2 text-green-600" />}
              links={[
                { name: "Liste des suivis", href: "/Listesuivis", icon: <FaClipboardList className="text-green-500" /> },
                { name: "Mes suivis", href: "/Messuivis", icon: <FaUserTie className="text-green-500" /> },
              ]}
            />
          </>
        )}
      </div>

      {/* AVATAR */}
      <div className="flex gap-2">
        <div className="dropdown dropdown-end">
          <div
            tabIndex={0}
            role="button"
            className="btn btn-ghost btn-circle avatar hover:ring-2 hover:ring-green-400 hover:ring-offset-2 transition"
          >
            <div className="w-10 rounded-full overflow-hidden">
              <Image
                alt="Avatar"
                src="/kelly.jpg"
                width={40}
                height={40}
                className="object-cover"
              />
            </div>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-white text-black rounded-lg z-50 mt-3 w-52 p-2 shadow-lg"
          >
            <li>
              <button
                onClick={handleLogout}
                className="w-full text-left hover:bg-green-100"
              >
                Déconnexion
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ✅ Dropdown avec icônes dans les sous-menus
function Dropdown({ title, links, icon }) {
  return (
    <div className="dropdown dropdown-end">
      <button className="flex items-center gap-1 px-3 py-2 text-black font-semibold rounded-lg hover:bg-green-200 hover:text-green-700 transition">
        {icon}
        {title}
      </button>
      <ul className="menu menu-sm dropdown-content bg-white text-black rounded-lg z-50 mt-3 w-56 p-2 shadow-lg border border-green-100">
        {links.map((link, idx) => (
          <li key={idx}>
            <Link
              href={link.href}
              onClick={() => document.activeElement?.blur()}
              className="flex items-center gap-2 hover:text-green-600"
            >
              {link.icon}
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
