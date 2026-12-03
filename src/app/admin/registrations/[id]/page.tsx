"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { motion, AnimatePresence } from "motion/react";
import AdminHeader from "@/components/admin/AdminHeader";
import {
  ArrowLeft,
  User,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Trash2,
  Printer,
  Loader2,
  X,
} from "lucide-react";
import { SCALE_IN_MODAL, BUTTON_PRESS_MOTION } from "@/lib/motion-tokens";

interface ParticipantDetail {
  id: string;
  ticketNumber: string;
  fullName: string;
  email: string;
  stagiaireClass: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function ParticipantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();

  const [participant, setParticipant] = useState<ParticipantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrUrl, setQrUrl] = useState<string>("");

  // Edit and Delete states
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<ParticipantDetail>>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchParticipant = () => {
    setLoading(true);
    fetch(`/api/admin/participants/${resolvedParams.id}`)
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/admin/login";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.participant) {
          setParticipant(data.participant);
          setEditForm(data.participant);
          QRCode.toDataURL(data.participant.ticketNumber, {
            width: 220,
            margin: 1,
            color: { dark: "#07111F", light: "#FFFFFF" },
          }).then(setQrUrl);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchParticipant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedParams.id]);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!participant) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/participants/${participant.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setParticipant((prev) => (prev ? { ...prev, status: newStatus } : prev));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participant) return;
    setActionLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch(`/api/admin/participants/${participant.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Erreur de mise à jour.");
        setActionLoading(false);
        return;
      }
      setParticipant(data.participant);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setErrorMessage("Erreur réseau.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!participant) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/participants/${participant.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/admin/registrations");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#00A3FF] animate-spin" />
          <span className="text-xs text-[#9AB0C7]">Chargement de la fiche stagiaire...</span>
        </div>
      </div>
    );
  }

  if (!participant) {
    return (
      <div className="p-8 text-center text-white">
        <h2 className="text-lg font-bold">Stagiaire introuvable</h2>
        <Link
          href="/admin/registrations"
          className="inline-flex items-center gap-2 mt-4 text-xs text-[#00A3FF] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à la liste des inscriptions</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <AdminHeader
        title={`Fiche : ${participant.fullName}`}
        subtitle={`Billet ${participant.ticketNumber}`}
      />

      <div className="p-6 sm:p-8 space-y-6 max-w-5xl mx-auto w-full">
        {/* Navigation & Actions Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <Link
            href="/admin/registrations"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#9AB0C7] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour aux participants</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {participant.status !== "ATTENDED" && (
              <motion.button
                {...BUTTON_PRESS_MOTION}
                disabled={actionLoading}
                onClick={() => handleStatusUpdate("ATTENDED")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Marquer comme Présent</span>
              </motion.button>
            )}

            {participant.status !== "CONFIRMED" && (
              <motion.button
                {...BUTTON_PRESS_MOTION}
                disabled={actionLoading}
                onClick={() => handleStatusUpdate("CONFIRMED")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmer l&apos;inscription</span>
              </motion.button>
            )}

            <motion.button
              {...BUTTON_PRESS_MOTION}
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#152D4A] border border-[#1C3350] text-white text-xs font-semibold transition-all"
            >
              <Edit2 className="w-4 h-4 text-[#00A3FF]" />
              <span>Modifier</span>
            </motion.button>

            <motion.button
              {...BUTTON_PRESS_MOTION}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#152D4A] border border-[#1C3350] text-white text-xs font-semibold transition-all"
            >
              <Printer className="w-4 h-4 text-[#00A3FF]" />
              <span>Imprimer le Pass</span>
            </motion.button>

            <motion.button
              {...BUTTON_PRESS_MOTION}
              onClick={() => setDeleteDialogOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-semibold transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Supprimer</span>
            </motion.button>
          </div>
        </div>

        {/* MAIN PROFILE CARD */}
        <div className="board-card p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#1C3350]">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#007BFF] to-[#00A3FF] flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-[#007BFF]/25 shrink-0">
                {participant.fullName.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    {participant.fullName}
                  </h2>
                  <span
                    className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                      participant.status === "CONFIRMED"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : participant.status === "ATTENDED"
                        ? "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                        : participant.status === "PENDING"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        : "bg-red-500/20 text-red-300 border border-red-500/40"
                    }`}
                  >
                    {participant.status === "CONFIRMED"
                      ? "Confirmé"
                      : participant.status === "ATTENDED"
                      ? "Présent (Émargé)"
                      : participant.status === "PENDING"
                      ? "En attente"
                      : "Annulé"}
                  </span>
                </div>

                <div className="text-xs text-[#00A3FF] font-mono mt-1">
                  Billet : {participant.ticketNumber}
                </div>
                <div className="text-xs text-[#9AB0C7] mt-1">
                  Inscrit le {new Date(participant.createdAt).toLocaleString("fr-FR")}
                </div>
              </div>
            </div>

            {/* QR Code preview */}
            <div className="p-3 bg-white rounded-2xl border-2 border-[#007BFF] shadow-lg shrink-0 flex flex-col items-center">
              {qrUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrUrl} alt="QR Code" className="w-28 h-28 object-contain" />
              ) : null}
              <span className="text-[10px] font-mono font-bold text-black mt-1">
                {participant.ticketNumber}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 text-xs">
            <div className="p-4 rounded-2xl bg-[#07111F] border border-[#1C3350] space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-2">
                <User className="w-4 h-4 text-[#00A3FF]" />
                <span>Informations du Stagiaire</span>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="text-[#9AB0C7] block">Nom complet :</span>
                  <span className="text-white font-medium text-xs sm:text-sm">{participant.fullName}</span>
                </div>
                <div>
                  <span className="text-[#9AB0C7] block">Adresse E-mail :</span>
                  <span className="text-white font-medium text-xs sm:text-sm">{participant.email}</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#07111F] border border-[#1C3350] space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#00A3FF]" />
                <span>Affectation Pédagogique</span>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="text-[#9AB0C7] block">Classe du stagiaire :</span>
                  <span className="text-[#00A3FF] font-bold text-sm sm:text-base">
                    {participant.stagiaireClass}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PRINTABLE BADGE */}
        <div className="print-card hidden print-only p-8 border-2 border-black rounded-2xl mt-8">
          <div className="flex justify-between items-center border-b pb-4 mb-4">
            <div>
              <h2 className="text-xl font-bold">OFPPT • PASS CONFÉRENCE</h2>
              <p className="text-xs">L&apos;Entrepreneuriat des Jeunes • Vendredi 4 Novembre à 09h00</p>
            </div>
            <div className="text-right font-mono font-bold">{participant.ticketNumber}</div>
          </div>
          <div className="flex justify-between items-center py-4">
            <div>
              <p className="text-2xl font-bold">{participant.fullName}</p>
              <p className="text-sm">{participant.email}</p>
              <p className="text-sm font-semibold mt-1">Classe : {participant.stagiaireClass}</p>
            </div>
            {qrUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrUrl} alt="QR Code Pass" className="w-32 h-32" />
            )}
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div {...SCALE_IN_MODAL} className="board-card p-6 sm:p-8 max-w-lg w-full shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-[#1C3350] mb-4">
                <h3 className="text-base font-bold text-white">Modifier la fiche</h3>
                <button onClick={() => setIsEditing(false)} className="p-1 text-[#9AB0C7] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Nom complet</label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName || ""}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Adresse E-mail</label>
                  <input
                    type="email"
                    required
                    value={editForm.email || ""}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#9AB0C7] font-semibold mb-1">Classe</label>
                    <input
                      type="text"
                      required
                      value={editForm.stagiaireClass || ""}
                      onChange={(e) => setEditForm({ ...editForm, stagiaireClass: e.target.value })}
                      className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] uppercase focus:border-[#007BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#9AB0C7] font-semibold mb-1">Statut</label>
                    <select
                      value={editForm.status || "CONFIRMED"}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="w-full bg-[#07111F] text-white px-3 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                    >
                      <option value="CONFIRMED">Confirmé</option>
                      <option value="ATTENDED">Présent</option>
                      <option value="PENDING">En attente</option>
                      <option value="CANCELLED">Annulé</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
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
                    {actionLoading ? "Enregistrement..." : "Enregistrer"}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRM DIALOG */}
      <AnimatePresence>
        {deleteDialogOpen && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div {...SCALE_IN_MODAL} className="board-card border-red-500/40 p-6 sm:p-8 max-w-md w-full shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <h3 className="text-base font-bold text-white mb-2">Confirmer la suppression</h3>
              <p className="text-xs text-[#9AB0C7] leading-relaxed mb-6">
                Êtes-vous certain de vouloir supprimer cette inscription ({participant.fullName}) ?
              </p>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteDialogOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#07111F] text-xs text-[#9AB0C7] hover:text-white"
                >
                  Annuler
                </button>
                <motion.button
                  {...BUTTON_PRESS_MOTION}
                  type="button"
                  disabled={actionLoading}
                  onClick={handleDelete}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 disabled:opacity-50"
                >
                  {actionLoading ? "Suppression..." : "Supprimer définitivement"}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
