"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import AdminHeader from "@/components/admin/AdminHeader";
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  Sliders,
  Save,
} from "lucide-react";
import { BUTTON_PRESS_MOTION, FADE_IN_UP } from "@/lib/motion-tokens";

function SettingsContent() {
  const searchParams = useSearchParams();
  const notice = searchParams.get("notice");

  const [adminUser, setAdminUser] = useState<{
    id: string;
    email: string;
    name: string;
    mustChangePassword: boolean;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [pwdError, setPwdError] = useState<string | null>(null);

  const [eventSettings, setEventSettings] = useState({
    title: "L'ENTREPRENEURIAT DES JEUNES",
    subtitle: "Innover • Entreprendre • Réussir",
    eventDate: "Vendredi 4 Novembre",
    eventTime: "09h00",
    location: "Salle de Conférence – OFPPT",
    maxCapacity: 250,
    isRegistrationOpen: true,
  });
  const [evtLoading, setEvtLoading] = useState(false);
  const [evtSuccess, setEvtSuccess] = useState<string | null>(null);
  const [evtError, setEvtError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.admin) setAdminUser(data.admin);
      })
      .catch((err) => console.error(err));

    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.setting) {
          setEventSettings({
            title: data.setting.title,
            subtitle: data.setting.subtitle,
            eventDate: data.setting.eventDate,
            eventTime: data.setting.eventTime,
            location: data.setting.location,
            maxCapacity: data.setting.maxCapacity,
            isRegistrationOpen: data.setting.isRegistrationOpen,
          });
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);
    setPwdLoading(true);

    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPwdError(data.error || "Erreur lors du changement de mot de passe.");
        setPwdLoading(false);
        return;
      }

      setPwdSuccess("Votre mot de passe a été mis à jour avec succès.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      if (adminUser) {
        setAdminUser({ ...adminUser, mustChangePassword: false });
      }
    } catch (err) {
      console.error(err);
      setPwdError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setPwdLoading(false);
    }
  };

  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvtError(null);
    setEvtSuccess(null);
    setEvtLoading(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventSettings),
      });

      const data = await res.json();
      if (!res.ok) {
        setEvtError(data.error || "Erreur lors de la mise à jour des paramètres.");
        setEvtLoading(false);
        return;
      }

      setEvtSuccess("Paramètres de l'événement enregistrés avec succès.");
    } catch (err) {
      console.error(err);
      setEvtError("Erreur réseau.");
    } finally {
      setEvtLoading(false);
    }
  };

  return (
    <>
      <AdminHeader
        title="Paramètres & Sécurité"
        subtitle="Configuration de la conférence et gestion des accès administrateur"
      />

      <div className="p-6 sm:p-8 space-y-8 max-w-5xl mx-auto w-full">
        {/* Urgent Initial Password Warning Banner */}
        {(adminUser?.mustChangePassword || notice === "initial_password") && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 rounded-2xl bg-amber-500/15 border-2 border-amber-500/50 flex items-start gap-4 text-amber-200 shadow-xl"
          >
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-100">
                Action de Sécurité Requise : Changement du mot de passe initial
              </h3>
              <p className="text-xs text-amber-200/90 mt-1 leading-relaxed">
                Vous utilisez actuellement le mot de passe initial par défaut (<strong>ofppt@2026</strong>).
                Conformément aux règles de sécurité de l&apos;OFPPT, veuillez définir un nouveau mot de passe robuste avant de continuer.
              </p>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* SECTION 1: CHANGE PASSWORD */}
          <motion.div {...FADE_IN_UP} className="board-card p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#1C3350] mb-6">
                <div className="w-9 h-9 rounded-xl bg-[#007BFF]/20 text-[#00A3FF] flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Sécurité du Compte</h2>
                  <p className="text-xs text-[#9AB0C7]">Modifier le mot de passe de l&apos;organisateur</p>
                </div>
              </div>

              <AnimatePresence>
                {pwdSuccess && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-5 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>{pwdSuccess}</span>
                  </motion.div>
                )}

                {pwdError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-5 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                    <span>{pwdError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">
                    Mot de passe actuel <span className="text-[#00A3FF]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#9AB0C7] absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full bg-[#07111F] text-white pl-9 pr-4 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">
                    Nouveau mot de passe <span className="text-[#00A3FF]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#9AB0C7] absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="password"
                      required
                      placeholder="Min. 8 car., 1 majuscule, 1 chiffre"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-[#07111F] text-white pl-9 pr-4 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">
                    Confirmer le nouveau mot de passe <span className="text-[#00A3FF]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#9AB0C7] absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="password"
                      required
                      placeholder="Confirmer à l'identique"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-[#07111F] text-white pl-9 pr-4 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <motion.button
                    {...BUTTON_PRESS_MOTION}
                    type="submit"
                    disabled={pwdLoading}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00A3FF] text-white font-bold shadow-md shadow-[#007BFF]/25 disabled:opacity-50 transition-all"
                  >
                    {pwdLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mise à jour du mot de passe...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Mettre à jour le mot de passe</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1C3350] text-[11px] text-[#9AB0C7]">
              Compte : <strong className="text-white">{adminUser?.email || "ofppt@ofppt.ma"}</strong>
            </div>
          </motion.div>

          {/* SECTION 2: EVENT CONFIGURATION */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="board-card p-6 sm:p-8 shadow-xl"
          >
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#1C3350] mb-6">
              <div className="w-9 h-9 rounded-xl bg-[#00A3FF]/20 text-[#00A3FF] flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Paramètres de la Conférence</h2>
                <p className="text-xs text-[#9AB0C7]">Gérer la capacité et les informations publiques</p>
              </div>
            </div>

            <AnimatePresence>
              {evtSuccess && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{evtSuccess}</span>
                </motion.div>
              )}

              {evtError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{evtError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleEventSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#9AB0C7] font-semibold mb-1">Titre de l&apos;événement</label>
                <input
                  type="text"
                  required
                  value={eventSettings.title}
                  onChange={(e) => setEventSettings({ ...eventSettings, title: e.target.value })}
                  className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#9AB0C7] font-semibold mb-1">Sous-titre / Slogan</label>
                <input
                  type="text"
                  required
                  value={eventSettings.subtitle}
                  onChange={(e) => setEventSettings({ ...eventSettings, subtitle: e.target.value })}
                  className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Date affichée</label>
                  <input
                    type="text"
                    required
                    value={eventSettings.eventDate}
                    onChange={(e) => setEventSettings({ ...eventSettings, eventDate: e.target.value })}
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">Heure de début</label>
                  <input
                    type="text"
                    required
                    value={eventSettings.eventTime}
                    onChange={(e) => setEventSettings({ ...eventSettings, eventTime: e.target.value })}
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#9AB0C7] font-semibold mb-1">Lieu de la conférence</label>
                <input
                  type="text"
                  required
                  value={eventSettings.location}
                  onChange={(e) => setEventSettings({ ...eventSettings, location: e.target.value })}
                  className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">
                    Capacité maximale (places)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={eventSettings.maxCapacity}
                    onChange={(e) =>
                      setEventSettings({ ...eventSettings, maxCapacity: parseInt(e.target.value, 10) || 1 })
                    }
                    className="w-full bg-[#07111F] text-white px-3.5 py-2.5 rounded-xl border border-[#1C3350] focus:border-[#007BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#9AB0C7] font-semibold mb-1">
                    État des Inscriptions
                  </label>
                  <select
                    value={eventSettings.isRegistrationOpen ? "OPEN" : "CLOSED"}
                    onChange={(e) =>
                      setEventSettings({
                        ...eventSettings,
                        isRegistrationOpen: e.target.value === "OPEN",
                      })
                    }
                    className={`w-full text-white px-3 py-2.5 rounded-xl border font-bold focus:outline-none ${
                      eventSettings.isRegistrationOpen
                        ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                        : "bg-red-950/60 border-red-500/40 text-red-300"
                    }`}
                  >
                    <option value="OPEN" className="bg-[#07111F] text-emerald-400">
                      Ouvertes au public
                    </option>
                    <option value="CLOSED" className="bg-[#07111F] text-red-400">
                      Clôturées (Fermées)
                    </option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <motion.button
                  {...BUTTON_PRESS_MOTION}
                  type="submit"
                  disabled={evtLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#007BFF] hover:bg-[#0069d9] text-white font-bold shadow-md shadow-[#007BFF]/25 disabled:opacity-50 transition-all"
                >
                  {evtLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Enregistrement des paramètres...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Enregistrer les paramètres de l&apos;événement</span>
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[#9AB0C7]">
          Chargement des paramètres...
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
