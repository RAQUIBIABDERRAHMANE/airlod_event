"use client";

import { useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import QRCode from "qrcode";
import { motion, AnimatePresence } from "motion/react";
import OfpptLogo from "@/components/OfpptLogo";
import {
  User,
  Mail,
  GraduationCap,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  ArrowRight,
  Printer,
  RotateCcw,
  QrCode,
  Users,
} from "lucide-react";
import {
  FADE_IN_UP,
  BUTTON_PRESS_MOTION,
  SPRING_BOUNCE,
  SPRING_SMOOTH,
} from "@/lib/motion-tokens";

interface EventRegistrationFormProps {
  title: string;
  subtitle: string;
  eventDate: string;
  eventTime: string;
  location: string;
  registeredCount: number;
  maxCapacity: number;
  isRegistrationOpen: boolean;
}

interface RegisteredParticipant {
  id: string;
  ticketNumber: string;
  fullName: string;
  email: string;
  stagiaireClass: string;
  status: string;
  createdAt: string;
}

export default function EventRegistrationForm({
  title,
  subtitle,
  eventDate,
  eventTime,
  location,
  registeredCount,
  maxCapacity,
  isRegistrationOpen,
}: EventRegistrationFormProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    stagiaireClass: "",
  });

  const [count, setCount] = useState(registeredCount);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [confirmedParticipant, setConfirmedParticipant] =
    useState<RegisteredParticipant | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage(null);
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRegistrationOpen || loading) return;

    setErrorMessage(null);
    setFieldErrors({});
    setLoading(true);

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        stagiaireClass: formData.stagiaireClass.trim(),
      };

      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        setErrorMessage(
          data.error || "Une erreur est survenue lors de l'inscription."
        );
        setLoading(false);
        return;
      }

      setConfirmedParticipant(data.participant);
      setCount((c) => c + 1);

      try {
        confetti({
          particleCount: 85,
          spread: 75,
          origin: { y: 0.55 },
          colors: ["#007BFF", "#00A3FF", "#FFFFFF", "#38BDF8"],
        });
      } catch {
        // ignore confetti error
      }

      const qr = await QRCode.toDataURL(data.participant.ticketNumber, {
        width: 220,
        margin: 1,
        color: { dark: "#07111F", light: "#FFFFFF" },
      });
      setQrCodeUrl(qr);
    } catch (err) {
      console.error("Submission error:", err);
      setErrorMessage(
        "Impossible de contacter le serveur. Veuillez vérifier votre connexion."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setConfirmedParticipant(null);
    setQrCodeUrl("");
    setFormData({ fullName: "", email: "", stagiaireClass: "" });
    setErrorMessage(null);
    setFieldErrors({});
  };

  const remainingSpots = Math.max(0, maxCapacity - count);
  const canRegister = isRegistrationOpen && remainingSpots > 0;

  return (
    <div className="min-h-screen bg-[#040B18] text-white flex flex-col selection:bg-[#007BFF] selection:text-white relative overflow-hidden">
      {/* Ambient Radial Lighting */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-[#007BFF]/15 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[460px] h-[300px] bg-[#00A3FF]/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Minimal Header */}
      <header className="border-b border-white/10 bg-[#040B18]/85 backdrop-blur-md sticky top-0 z-40 no-print">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" onClick={handleReset} className="shrink-0">
            <OfpptLogo size="sm" />
          </Link>

          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#09182E] hover:bg-[#0D213F] border border-[#0088FF]/35 hover:border-[#00A3FF]/70 text-xs font-semibold text-white shadow-[0_0_16px_rgba(0,123,255,0.16)] transition-all"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#0099FF]" />
            <span>Espace Admin</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#9AB0C7]" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-14 relative z-10">
        <div className="w-full max-w-2xl space-y-6">
          {/* Event Banner Summary */}
          <motion.div
            {...FADE_IN_UP}
            className="board-card p-6 sm:p-7 text-center sm:text-left no-print"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#040B18] border border-[#00A3FF]/40 text-[11px] font-bold tracking-wider uppercase text-[#00A3FF] mb-2.5">
                  CONFÉRENCE OFPPT
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
                  {title}
                </h1>
                <p className="text-xs sm:text-sm text-[#9AB0C7] mt-1">
                  {subtitle}
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-center gap-2 shrink-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                    canRegister
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : "bg-red-500/15 text-red-300 border-red-500/30"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    {canRegister
                      ? `${count} / ${maxCapacity} inscrits`
                      : "Inscriptions clôturées"}
                  </span>
                </span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-2 text-xs text-[#CBD5E1]">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#0099FF]" />
                <strong className="text-white">{eventDate}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0099FF]" />
                <strong className="text-white">{eventTime}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#0099FF]" />
                <strong className="text-white">{location}</strong>
              </span>
            </div>
          </motion.div>

          {/* Form OR Confirmation Pass */}
          <AnimatePresence mode="wait">
            {!confirmedParticipant ? (
              <motion.div
                key="registration-form"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={SPRING_SMOOTH}
                className="board-panel p-6 sm:p-9 shadow-2xl"
              >
                <div className="mb-6">
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Formulaire d&apos;inscription
                  </h2>
                  <p className="text-xs text-[#9AB0C7] mt-1">
                    Remplissez vos informations de stagiaire pour réserver votre place.
                  </p>
                </div>

                <AnimatePresence>
                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-300 text-xs sm:text-sm"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
                      <div>{errorMessage}</div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {!canRegister ? (
                  <div className="p-6 rounded-2xl bg-[#040B18] border border-red-500/30 text-center space-y-2">
                    <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
                    <p className="text-sm font-bold text-white">
                      Les inscriptions sont actuellement fermées
                    </p>
                    <p className="text-xs text-[#9AB0C7]">
                      La capacité maximale est atteinte ou l&apos;événement a été clôturé par l&apos;administration.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* 1. Nom complet */}
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
                      >
                        Nom complet <span className="text-[#00A3FF]">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#9AB0C7] absolute left-3.5 top-3.5 pointer-events-none" />
                        <input
                          id="fullName"
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                          placeholder="Ex: Yassine Benali"
                          className={`w-full bg-[#040B18] text-white pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none transition-colors focus:ring-2 focus:ring-[#007BFF]/40 ${
                            fieldErrors.fullName
                              ? "border-red-500 focus:border-red-400"
                              : "border-[#1C3350] focus:border-[#007BFF]"
                          }`}
                        />
                      </div>
                      {fieldErrors.fullName && (
                        <p className="text-red-400 text-xs mt-1">
                          {fieldErrors.fullName[0]}
                        </p>
                      )}
                    </div>

                    {/* 2. Adresse e-mail */}
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
                      >
                        Adresse e-mail <span className="text-[#00A3FF]">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#9AB0C7] absolute left-3.5 top-3.5 pointer-events-none" />
                        <input
                          id="email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          placeholder="Ex: yassine.benali@ofppt-edu.ma"
                          className={`w-full bg-[#040B18] text-white pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none transition-colors focus:ring-2 focus:ring-[#007BFF]/40 ${
                            fieldErrors.email
                              ? "border-red-500 focus:border-red-400"
                              : "border-[#1C3350] focus:border-[#007BFF]"
                          }`}
                        />
                      </div>
                      {fieldErrors.email && (
                        <p className="text-red-400 text-xs mt-1">
                          {fieldErrors.email[0]}
                        </p>
                      )}
                    </div>

                    {/* 3. Classe du stagiaire */}
                    <div>
                      <label
                        htmlFor="stagiaireClass"
                        className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
                      >
                        Classe du stagiaire <span className="text-[#00A3FF]">*</span>
                      </label>
                      <div className="relative">
                        <GraduationCap className="w-4 h-4 text-[#9AB0C7] absolute left-3.5 top-3.5 pointer-events-none" />
                        <input
                          id="stagiaireClass"
                          type="text"
                          name="stagiaireClass"
                          value={formData.stagiaireClass}
                          onChange={handleChange}
                          required
                          placeholder="Ex: DEVOWFS201, DEV101, GE102"
                          className={`w-full bg-[#040B18] text-white pl-10 pr-4 py-3 rounded-xl border text-sm uppercase placeholder:normal-case focus:outline-none transition-colors focus:ring-2 focus:ring-[#007BFF]/40 ${
                            fieldErrors.stagiaireClass
                              ? "border-red-500 focus:border-red-400"
                              : "border-[#1C3350] focus:border-[#007BFF]"
                          }`}
                        />
                      </div>
                      {fieldErrors.stagiaireClass && (
                        <p className="text-red-400 text-xs mt-1">
                          {fieldErrors.stagiaireClass[0]}
                        </p>
                      )}
                    </div>

                    {/* Submit */}
                    <div className="pt-2">
                      <motion.button
                        {...BUTTON_PRESS_MOTION}
                        type="submit"
                        disabled={loading}
                        className="w-full inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl glow-cta-pill text-white text-sm sm:text-base font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Enregistrement en cours...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-5 h-5" />
                            <span>S&apos;inscrire à l&apos;événement</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="confirmation-pass"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={SPRING_SMOOTH}
                className="space-y-6"
              >
                {/* Confirmation Message */}
                <div className="board-panel p-6 sm:p-8 text-center border-[#00A3FF]/40 no-print">
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={SPRING_BOUNCE}
                    className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4"
                  >
                    <CheckCircle2 className="w-8 h-8" />
                  </motion.div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-3">
                    Votre inscription a été enregistrée avec succès !
                  </h2>

                  <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed max-w-lg mx-auto">
                    Nous vous attendons le{" "}
                    <strong className="text-[#00A3FF]">{eventDate}</strong> à{" "}
                    <strong className="text-[#00A3FF]">{eventTime}</strong> à la{" "}
                    <strong className="text-[#00A3FF]">{location}</strong>.
                    <br />
                    <span className="font-bold text-white mt-1 inline-block">
                      À bientôt !
                    </span>
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <motion.button
                      {...BUTTON_PRESS_MOTION}
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#040B18] hover:bg-[#152D4A] border border-[#1C3350] text-white text-xs font-semibold transition-all"
                    >
                      <Printer className="w-4 h-4 text-[#00A3FF]" />
                      <span>Imprimer mon Pass</span>
                    </motion.button>

                    <motion.button
                      {...BUTTON_PRESS_MOTION}
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00A3FF] text-white text-xs font-bold shadow-lg shadow-[#007BFF]/25 transition-all"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Nouvelle inscription</span>
                    </motion.button>
                  </div>
                </div>

                {/* Printable Pass Badge */}
                <div className="print-card bg-gradient-to-b from-[#0D1B2A] to-[#091524] border-2 border-[#007BFF]/50 rounded-3xl p-6 sm:p-7 shadow-2xl">
                  <div className="flex items-center justify-between pb-4 border-b border-[#1C3350] gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-[#00A3FF] tracking-wider uppercase block">
                        PASS CONFÉRENCE OFPPT
                      </span>
                      <span className="text-base font-extrabold text-white">
                        {title}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                        CONFIRMÉ
                      </span>
                      <div className="text-[11px] font-mono text-[#9AB0C7] mt-1">
                        {confirmedParticipant.ticketNumber}
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-5 items-center">
                    <div className="sm:col-span-2 space-y-3">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[#9AB0C7] font-semibold">
                          Stagiaire
                        </div>
                        <div className="text-lg sm:text-xl font-black text-white">
                          {confirmedParticipant.fullName}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#040B18] border border-[#1C3350]">
                          <div className="text-[10px] uppercase text-[#9AB0C7] font-semibold">
                            E-mail
                          </div>
                          <div className="text-white font-medium truncate mt-0.5">
                            {confirmedParticipant.email}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#040B18] border border-[#1C3350]">
                          <div className="text-[10px] uppercase text-[#9AB0C7] font-semibold">
                            Classe
                          </div>
                          <div className="text-[#00A3FF] font-bold mt-0.5">
                            {confirmedParticipant.stagiaireClass}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#040B18] border border-[#1C3350]">
                      {qrCodeUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={qrCodeUrl}
                          alt="QR Code Pass"
                          className="w-28 h-28 bg-white p-1.5 rounded-xl"
                        />
                      )}
                      <span className="text-[10px] text-[#9AB0C7] font-semibold flex items-center gap-1 mt-2">
                        <QrCode className="w-3 h-3 text-[#00A3FF]" />
                        QR Code d&apos;entrée
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-white/10 py-5 text-center text-[11px] text-[#7D93AC] no-print">
        © {new Date().getFullYear()} OFPPT • {title}
      </footer>
    </div>
  );
}
