"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import AdminHeader from "@/components/admin/AdminHeader";
import {
  Users,
  Clock,
  TrendingUp,
  Download,
  Printer,
  ChevronRight,
  GraduationCap,
  Eye,
  Loader2,
  PieChart as PieIcon,
  BarChart3,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { FADE_IN_UP, SPRING_SMOOTH, BUTTON_PRESS_MOTION, CARD_HOVER_MOTION } from "@/lib/motion-tokens";

interface OverviewData {
  stats: {
    total: number;
    today: number;
    thisWeek: number;
    confirmed: number;
    pending: number;
    maxCapacity: number;
    occupancyRate: number;
    isRegistrationOpen: boolean;
  };
  charts: {
    byClass: { name: string; count: number }[];
    byStatus: { name: string; count: number }[];
  };
  recent: {
    id: string;
    ticketNumber: string;
    fullName: string;
    email: string;
    stagiaireClass: string;
    status: string;
    createdAt: string;
  }[];
}

const COLORS = ["#007BFF", "#00A3FF", "#38BDF8", "#818CF8", "#C084FC", "#34D399"];

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/admin/login";
          return null;
        }
        return res.json();
      })
      .then((resData) => {
        if (resData) setData(resData);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCsv = () => {
    window.location.href = "/api/admin/participants/export";
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#00A3FF] animate-spin" />
          <span className="text-xs text-[#9AB0C7]">Chargement du tableau de bord...</span>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <>
      <AdminHeader
        title="Vue d'ensemble"
        subtitle="Statistiques en temps réel et suivi des inscriptions"
      />

      <div className="p-6 sm:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Top Actions Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <h2 className="text-title-3 text-white">Indicateurs Clés de l&apos;Événement</h2>
            <p className="text-caption-meta text-[#9AB0C7]">
              Conférence L&apos;Entrepreneuriat des Jeunes • OFPPT
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <motion.button
              {...BUTTON_PRESS_MOTION}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#152D4A] border border-[#1C3350] hover:border-[#007BFF] text-white text-xs font-semibold shadow transition-all"
            >
              <Download className="w-4 h-4 text-[#00A3FF]" />
              <span>Exporter CSV</span>
            </motion.button>

            <motion.button
              {...BUTTON_PRESS_MOTION}
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#152D4A] border border-[#1C3350] hover:border-[#007BFF] text-white text-xs font-semibold shadow transition-all"
            >
              <Printer className="w-4 h-4 text-[#00A3FF]" />
              <span>Imprimer</span>
            </motion.button>

            <motion.div {...BUTTON_PRESS_MOTION}>
              <Link
                href="/admin/registrations"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00A3FF] text-white text-xs font-bold shadow-md shadow-[#007BFF]/25 transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Gérer les inscriptions</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* 4 STATS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Total Participants */}
          <motion.div {...FADE_IN_UP} {...CARD_HOVER_MOTION} className="board-card p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#9AB0C7] uppercase tracking-wider">
                Total Inscrits
              </span>
              <div className="w-9 h-9 rounded-xl bg-[#007BFF]/20 text-[#00A3FF] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-white mt-3 tabular-nums">
              {data.stats.total}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#9AB0C7] mt-2">
              <span className="text-emerald-400 font-semibold">{data.stats.confirmed} confirmés</span>
              <span>•</span>
              <span className="text-amber-400 font-semibold">{data.stats.pending} en attente</span>
            </div>
          </motion.div>

          {/* Registrations Today */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_SMOOTH, delay: 0.08 }}
            {...CARD_HOVER_MOTION}
            className="board-card p-5 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#9AB0C7] uppercase tracking-wider">
                Inscriptions Aujourd&apos;hui
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-white mt-3 tabular-nums">
              {data.stats.today}
            </div>
            <p className="text-xs text-[#9AB0C7] mt-2">
              Dernières 24 heures
            </p>
          </motion.div>

          {/* Registrations This Week */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_SMOOTH, delay: 0.16 }}
            {...CARD_HOVER_MOTION}
            className="board-card p-5 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#9AB0C7] uppercase tracking-wider">
                Cette Semaine
              </span>
              <div className="w-9 h-9 rounded-xl bg-[#00A3FF]/20 text-[#00A3FF] flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-white mt-3 tabular-nums">
              {data.stats.thisWeek}
            </div>
            <p className="text-xs text-[#9AB0C7] mt-2">
              Depuis lundi
            </p>
          </motion.div>

          {/* Occupancy Rate */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_SMOOTH, delay: 0.24 }}
            {...CARD_HOVER_MOTION}
            className="board-card p-5 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#9AB0C7] uppercase tracking-wider">
                Taux de Remplissage
              </span>
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-white mt-3 tabular-nums">
              {data.stats.occupancyRate}%
            </div>
            <div className="w-full bg-[#07111F] rounded-full h-2 mt-3 overflow-hidden border border-[#1C3350]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, data.stats.occupancyRate)}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="bg-gradient-to-r from-[#007BFF] to-[#00A3FF] h-2 rounded-full"
              />
            </div>
            <div className="flex justify-between text-[11px] text-[#9AB0C7] mt-1.5">
              <span>{data.stats.total} inscrits</span>
              <span>Capacité : {data.stats.maxCapacity}</span>
            </div>
          </motion.div>
        </div>

        {/* CHARTS ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Participants by Class */}
          <div className="lg:col-span-2 board-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#00A3FF]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Stagiaires par Classe
                </h3>
              </div>
              <span className="text-xs text-[#9AB0C7]">Top classes</span>
            </div>

            <div className="h-[280px] w-full">
              {data.charts.byClass.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.charts.byClass.slice(0, 8)}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                  >
                    <XAxis type="number" stroke="#9AB0C7" fontSize={11} allowDecimals={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke="#9AB0C7"
                      fontSize={11}
                      width={130}
                      tickFormatter={(val) => (val.length > 18 ? `${val.substring(0, 18)}...` : val)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#07111F",
                        borderColor: "#1C3350",
                        borderRadius: "12px",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#007BFF" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#9AB0C7]">
                  Aucune donnée disponible.
                </div>
              )}
            </div>
          </div>

          {/* Chart 2: Participants by Status */}
          <div className="board-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-[#00A3FF]" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    Répartition par Statut
                  </h3>
                </div>
              </div>

              <div className="h-[200px] w-full">
                {data.charts.byStatus.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.byStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="count"
                      >
                        {data.charts.byStatus.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#07111F",
                          borderColor: "#1C3350",
                          borderRadius: "12px",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-[#9AB0C7]">
                    Aucune donnée disponible.
                  </div>
                )}
              </div>
            </div>

            {/* Custom Legend */}
            <div className="space-y-2 pt-2 border-t border-[#1C3350]">
              {data.charts.byStatus.map((st, idx) => (
                <div key={st.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-[#9AB0C7]">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <span className="truncate max-w-[150px]">{st.name}</span>
                  </span>
                  <span className="font-bold text-white tabular-nums">{st.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RECENT REGISTRATIONS FEED */}
        <div className="board-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-white">Dernières Inscriptions Enregistrées</h3>
              <p className="text-xs text-[#9AB0C7]">Stagiaires récents inscrits à l&apos;événement</p>
            </div>
            <Link
              href="/admin/registrations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A3FF] hover:underline"
            >
              <span>Voir tout</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#07111F] text-[#9AB0C7] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4 rounded-l-lg">Stagiaire</th>
                  <th className="py-3 px-4">Adresse E-mail</th>
                  <th className="py-3 px-4">Classe</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right rounded-r-lg">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C3350]">
                {data.recent.map((p) => (
                  <tr key={p.id} className="hover:bg-[#07111F]/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{p.fullName}</div>
                      <div className="text-[10px] text-[#9AB0C7] font-mono">{p.ticketNumber}</div>
                    </td>
                    <td className="py-3.5 px-4 text-white">{p.email}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#07111F] border border-[#1C3350] text-[11px] font-bold text-[#00A3FF]">
                        {p.stagiaireClass}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === "CONFIRMED"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : p.status === "ATTENDED"
                            ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                            : p.status === "PENDING"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                        }`}
                      >
                        {p.status === "CONFIRMED"
                          ? "Confirmé"
                          : p.status === "ATTENDED"
                          ? "Présent"
                          : p.status === "PENDING"
                          ? "En attente"
                          : p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#9AB0C7]">
                      {new Date(p.createdAt).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/registrations/${p.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#07111F] hover:bg-[#1C3350] text-[#00A3FF] text-[11px] font-semibold border border-[#1C3350] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Détails</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
