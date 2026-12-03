"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import AdminHeader from "@/components/admin/AdminHeader";
import {
  Users,
  Search,
  Download,
  Printer,
  Plus,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { SCALE_IN_MODAL, BUTTON_PRESS_MOTION } from "@/lib/motion-tokens";

interface Participant {
  id: string;
  ticketNumber: string;
  fullName: string;
  email: string;
  stagiaireClass: string;
  status: string;
  createdAt: string;
}

export default function RegistrationsManagementPage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters and search state
  const [search, setSearch] = useState("");
  const [stagiaireClass, setStagiaireClass] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [sortBy] = useState("createdAt");
  const [sortOrder] = useState<"desc" | "asc">("desc");

  // Modals state
  const [editModalParticipant, setEditModalParticipant] = useState<Participant | null>(null);
  const [deleteModalParticipant, setDeleteModalParticipant] = useState<Participant | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Add form state
  const [addForm, setAddForm] = useState({
    fullName: "",
    email: "",
    stagiaireClass: "",
    status: "CONFIRMED",
  });

  const fetchParticipants = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (stagiaireClass !== "ALL") params.set("stagiaireClass", stagiaireClass);
    if (status !== "ALL") params.set("status", status);
    params.set("sortBy", sortBy);
    params.set("sortOrder", sortOrder);
    params.set("page", page.toString());
    params.set("limit", "15");

    fetch(`/api/admin/participants?${params.toString()}`)
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/admin/login";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) {
          setParticipants(data.participants || []);
          setClasses(data.classes || []);
          setTotal(data.total || 0);
          setTotalPages(data.totalPages || 1);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [search, stagiaireClass, status, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchParticipants();
  };

  const handleResetFilters = () => {
    setSearch("");
    setStagiaireClass("ALL");
    setStatus("ALL");
    setPage(1);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/participants/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setParticipants((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalParticipant) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/participants/${deleteModalParticipant.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteModalParticipant(null);
        fetchParticipants();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalParticipant) return;
    setActionLoading(true);
    setFormError(null);

    try {
      const res = await fetch(`/api/admin/participants/${editModalParticipant.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editModalParticipant),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Erreur de mise à jour.");
        setActionLoading(false);
        return;
      }
      setEditModalParticipant(null);
      fetchParticipants();
    } catch (err) {
      console.error(err);
      setFormError("Erreur réseau.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setFormError(null);

    try {
      const res = await fetch("/api/admin/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Erreur lors de l'ajout.");
        setActionLoading(false);
        return;
      }
      setAddModalOpen(false);
      setAddForm({
        fullName: "",
        email: "",
        stagiaireClass: "",
        status: "CONFIRMED",
      });
      fetchParticipants();
    } catch (err) {
      console.error(err);
      setFormError("Erreur réseau.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <AdminHeader
        title="Gestion des Inscriptions"
        subtitle="Consultez, filtrez, modifiez ou exportez la liste des stagiaires"
      />

      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <h2 className="text-title-3 text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#00A3FF]" />
              <span>Liste des Stagiaires ({total})</span>
            </h2>
            <p className="text-caption-meta text-[#9AB0C7]">
              Événement : L&apos;Entrepreneuriat des Jeunes • Salle de Conférence OFPPT
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              {...BUTTON_PRESS_MOTION}
              onClick={() => {
                setFormError(null);
                setAddModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00A3FF] text-white text-xs font-bold shadow-md shadow-[#007BFF]/25 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter un stagiaire</span>
            </motion.button>

            <motion.a
              {...BUTTON_PRESS_MOTION}
              href="/api/admin/participants/export"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#152D4A] border border-[#1C3350] text-white text-xs font-semibold shadow transition-all"
            >
              <Download className="w-4 h-4 text-[#00A3FF]" />
              <span>Exporter CSV</span>
            </motion.a>

            <motion.button
              {...BUTTON_PRESS_MOTION}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#152D4A] border border-[#1C3350] text-white text-xs font-semibold shadow transition-all"
            >
              <Printer className="w-4 h-4 text-[#00A3FF]" />
              <span>Imprimer la liste</span>
            </motion.button>
          </div>
        </div>

        {/* SEARCH AND FILTERS BAR */}
        <div className="board-card p-5 space-y-4 no-print">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#9AB0C7] absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Rechercher par nom, e-mail, classe ou réf billet..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#07111F] text-white pl-10 pr-4 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:ring-2 focus:ring-[#007BFF]/30 text-xs focus:outline-none"
              />
            </div>
            <motion.button
              {...BUTTON_PRESS_MOTION}
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs font-semibold transition-all shrink-0"
            >
              Rechercher
            </motion.button>
            <motion.button
              {...BUTTON_PRESS_MOTION}
              type="button"
              onClick={handleResetFilters}
              title="Réinitialiser les filtres"
              className="px-3 py-2.5 rounded-xl bg-[#07111F] hover:bg-[#152D4A] border border-[#1C3350] text-[#9AB0C7] hover:text-white text-xs transition-colors shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </motion.button>
          </form>

          {/* Filters row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#1C3350]">
            <div>
              <label className="block text-[11px] font-semibold text-[#9AB0C7] mb-1">
                Classe du stagiaire
              </label>
              <select
                value={stagiaireClass}
                onChange={(e) => {
                  setStagiaireClass(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-[#07111F] text-white px-3 py-2 rounded-xl border border-[#1C3350] text-xs focus:outline-none focus:border-[#007BFF]"
              >
                <option value="ALL">Toutes les classes</option>
                {classes.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9AB0C7] mb-1">
                Statut
              </label>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-[#07111F] text-white px-3 py-2 rounded-xl border border-[#1C3350] text-xs focus:outline-none focus:border-[#007BFF]"
              >
                <option value="ALL">Tous les statuts</option>
                <option value="CONFIRMED">Confirmé</option>
                <option value="PENDING">En attente</option>
                <option value="ATTENDED">Présent (Émargé)</option>
                <option value="CANCELLED">Annulé</option>
              </select>
            </div>
          </div>
        </div>

        {/* PRINT BANNER */}
        <div className="hidden print-only mb-6">
          <div className="text-center pb-4 border-b-2 border-black">
            <h1 className="text-2xl font-bold text-black uppercase">
              OFPPT • Feuille d&apos;Émargement Officielle
            </h1>
            <p className="text-sm text-gray-700">
              Conférence : L&apos;Entrepreneuriat des Jeunes • Vendredi 4 Novembre à 09h00 • Salle de Conférence
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Liste extraite le {new Date().toLocaleString("fr-FR")} — Total : {total} participants
            </p>
          </div>
        </div>

        {/* DATA TABLE */}
        <div className="board-card overflow-hidden">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 text-[#00A3FF] animate-spin" />
              <span className="text-xs text-[#9AB0C7]">Chargement des participants...</span>
            </div>
          ) : participants.length === 0 ? (
            <div className="py-16 text-center text-[#9AB0C7]">
              <Users className="w-12 h-12 mx-auto text-[#1C3350] mb-3" />
              <p className="text-sm font-semibold text-white">Aucun stagiaire trouvé</p>
              <p className="text-xs mt-1">Essayez de modifier vos critères de recherche ou filtres.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#07111F] text-[#9AB0C7] uppercase tracking-wider text-[10px] border-b border-[#1C3350]">
                  <tr>
                    <th className="py-3.5 px-4">Réf &amp; Nom complet</th>
                    <th className="py-3.5 px-4">Adresse E-mail</th>
                    <th className="py-3.5 px-4">Classe</th>
                    <th className="py-3.5 px-4">Statut</th>
                    <th className="py-3.5 px-4">Date d&apos;inscription</th>
                    <th className="py-3.5 px-4 text-right no-print">Actions</th>
                    <th className="py-3.5 px-4 hidden print-only">Signature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C3350]">
                  {participants.map((p) => (
                    <tr key={p.id} className="hover:bg-[#07111F]/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-xs sm:text-sm">{p.fullName}</div>
                        <div className="text-[10px] text-[#00A3FF] font-mono mt-0.5">
                          {p.ticketNumber}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-white">{p.email}</td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-[#07111F] border border-[#1C3350] text-[11px] font-bold text-[#00A3FF]">
                          {p.stagiaireClass}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={p.status}
                          onChange={(e) => handleStatusChange(p.id, e.target.value)}
                          className={`text-[10px] font-bold rounded-lg px-2.5 py-1 border cursor-pointer focus:outline-none transition-colors ${
                            p.status === "CONFIRMED"
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                              : p.status === "ATTENDED"
                              ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                              : p.status === "PENDING"
                              ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                              : "bg-red-500/20 text-red-300 border-red-500/40"
                          }`}
                        >
                          <option value="CONFIRMED" className="bg-[#07111F] text-white">
                            Confirmé
                          </option>
                          <option value="ATTENDED" className="bg-[#07111F] text-white">
                            Présent
                          </option>
                          <option value="PENDING" className="bg-[#07111F] text-white">
                            En attente
                          </option>
                          <option value="CANCELLED" className="bg-[#07111F] text-white">
                            Annulé
                          </option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 text-[#9AB0C7] whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>

                      <td className="py-3.5 px-4 text-right no-print">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/registrations/${p.id}`}
                            className="p-1.5 rounded-lg bg-[#07111F] hover:bg-[#1C3350] text-[#9AB0C7] hover:text-[#00A3FF] transition-colors"
                            title="Voir les détails complets"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => {
                              setFormError(null);
                              setEditModalParticipant(p);
                            }}
                            className="p-1.5 rounded-lg bg-[#07111F] hover:bg-[#1C3350] text-[#9AB0C7] hover:text-white transition-colors"
                            title="Modifier"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setDeleteModalParticipant(p)}
                            className="p-1.5 rounded-lg bg-[#07111F] hover:bg-red-500/20 text-[#9AB0C7] hover:text-red-400 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 hidden print-only border-b border-gray-300">
                        <div className="w-24 h-6 border-b border-gray-400" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination bar */}
          <div className="p-4 bg-[#07111F] border-t border-[#1C3350] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9AB0C7] no-print">
            <div>
              Affichage de {participants.length > 0 ? (page - 1) * 15 + 1 : 0} à{" "}
              {Math.min(page * 15, total)} sur {total} stagiaires
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-[#0D1B2A] border border-[#1C3350] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#1C3350] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-3 py-1 rounded-lg bg-[#0D1B2A] border border-[#1C3350] font-semibold text-white">
                Page {page} / {totalPages || 1}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg bg-[#0D1B2A] border border-[#1C3350] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#1C3350] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {editModalParticipant && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div {...SCALE_IN_MODAL} className="board-card p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
              <div className="flex items-center justify-between pb-4 border-b border-[#1C3350] mb-4">
                <h3 className="text-base font-bold text-white">Modifier le stagiaire</h3>
                <button
                  onClick={() => setEditModalParticipant(null)}
                  className="p-1 rounded-lg text-[#9AB0C7] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
                  {formError}
                </div>
              )}

              <form onSubmit={handleEditSave} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Nom complet</label>
                  <input
                    type="text"
                    required
                    value={editModalParticipant.fullName}
                    onChange={(e) =>
                      setEditModalParticipant({ ...editModalParticipant, fullName: e.target.value })
                    }
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Adresse E-mail</label>
                  <input
                    type="email"
                    required
                    value={editModalParticipant.email}
                    onChange={(e) =>
                      setEditModalParticipant({ ...editModalParticipant, email: e.target.value })
                    }
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9AB0C7] font-semibold mb-1">Classe</label>
                    <input
                      type="text"
                      required
                      value={editModalParticipant.stagiaireClass}
                      onChange={(e) =>
                        setEditModalParticipant({
                          ...editModalParticipant,
                          stagiaireClass: e.target.value,
                        })
                      }
                      className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] uppercase focus:border-[#007BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#9AB0C7] font-semibold mb-1">Statut</label>
                    <select
                      value={editModalParticipant.status}
                      onChange={(e) =>
                        setEditModalParticipant({ ...editModalParticipant, status: e.target.value })
                      }
                      className="w-full bg-[#07111F] text-white px-3 py-2.5 rounded-xl border border-[#1C3350] focus:outline-none focus:border-[#007BFF]"
                    >
                      <option value="CONFIRMED">Confirmé</option>
                      <option value="ATTENDED">Présent</option>
                      <option value="PENDING">En attente</option>
                      <option value="CANCELLED">Annulé</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditModalParticipant(null)}
                    className="px-4 py-2 rounded-xl bg-[#07111F] text-[#9AB0C7] hover:text-white"
                  >
                    Annuler
                  </button>
                  <motion.button
                    {...BUTTON_PRESS_MOTION}
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-xl bg-[#007BFF] hover:bg-[#0069d9] text-white font-bold disabled:opacity-50"
                  >
                    {actionLoading ? "Enregistrement..." : "Enregistrer les modifications"}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION DIALOG */}
      <AnimatePresence>
        {deleteModalParticipant && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div {...SCALE_IN_MODAL} className="board-card border-red-500/40 p-6 sm:p-8 max-w-md w-full shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <h3 className="text-base font-bold text-white mb-2">Confirmer la suppression</h3>

              <p className="text-xs text-[#9AB0C7] leading-relaxed mb-6">
                Êtes-vous sûr de vouloir supprimer définitivement l&apos;inscription de{" "}
                <strong className="text-white">{deleteModalParticipant.fullName}</strong> (Billet{" "}
                <span className="font-mono text-[#00A3FF]">{deleteModalParticipant.ticketNumber}</span>) ?
                Cette action est irréversible.
              </p>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteModalParticipant(null)}
                  className="px-4 py-2 rounded-xl bg-[#07111F] text-xs text-[#9AB0C7] hover:text-white"
                >
                  Annuler
                </button>
                <motion.button
                  {...BUTTON_PRESS_MOTION}
                  type="button"
                  disabled={actionLoading}
                  onClick={handleDeleteConfirm}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 disabled:opacity-50"
                >
                  {actionLoading ? "Suppression..." : "Supprimer définitivement"}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD PARTICIPANT MODAL */}
      <AnimatePresence>
        {addModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div {...SCALE_IN_MODAL} className="board-card p-6 sm:p-8 max-w-lg w-full shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-[#1C3350] mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#00A3FF]" />
                  <span>Ajouter un stagiaire manuellement</span>
                </h3>
                <button
                  onClick={() => setAddModalOpen(false)}
                  className="p-1 rounded-lg text-[#9AB0C7] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
                  {formError}
                </div>
              )}

              <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Nom complet *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Tariq Mansour"
                    value={addForm.fullName}
                    onChange={(e) => setAddForm({ ...addForm, fullName: e.target.value })}
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Adresse E-mail *</label>
                  <input
                    type="email"
                    required
                    placeholder="tariq@ofppt-edu.ma"
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9AB0C7] font-semibold mb-1">Classe *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: DEVOWFS201"
                      value={addForm.stagiaireClass}
                      onChange={(e) => setAddForm({ ...addForm, stagiaireClass: e.target.value })}
                      className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] uppercase placeholder:normal-case focus:border-[#007BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#9AB0C7] font-semibold mb-1">Statut Initial</label>
                    <select
                      value={addForm.status}
                      onChange={(e) => setAddForm({ ...addForm, status: e.target.value })}
                      className="w-full bg-[#07111F] text-white px-3 py-2.5 rounded-xl border border-[#1C3350] focus:outline-none focus:border-[#007BFF]"
                    >
                      <option value="CONFIRMED">Confirmé</option>
                      <option value="ATTENDED">Présent (Émargé)</option>
                      <option value="PENDING">En attente</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#07111F] text-[#9AB0C7] hover:text-white"
                  >
                    Annuler
                  </button>
                  <motion.button
                    {...BUTTON_PRESS_MOTION}
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00A3FF] text-white font-bold disabled:opacity-50"
                  >
                    {actionLoading ? "Création..." : "Ajouter le stagiaire"}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
