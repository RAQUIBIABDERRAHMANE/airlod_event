"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Mail, Lock, Loader2, AlertCircle, ArrowLeft, KeyRound } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Identifiants invalides.");
        setLoading(false);
        return;
      }

      // Check if admin must change initial password
      if (data.admin?.mustChangePassword) {
        router.push("/admin/settings?notice=initial_password");
      } else {
        router.push("/admin");
      }
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Impossible de contacter le serveur d'authentification.");
      setLoading(false);
    }
  };

  const handleFillInitialCredentials = () => {
    setEmail("ofppt@ofppt.ma");
    setPassword("ofppt@2026");
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#007BFF]/15 blur-[140px] rounded-full pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#A7B4C5] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour au formulaire d&apos;inscription</span>
          </Link>
        </div>

        {/* Branding */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#007BFF] to-[#00A3FF] flex items-center justify-center mx-auto shadow-xl shadow-[#007BFF]/30 mb-4">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Espace Organisateur OFPPT
          </h2>
          <p className="mt-1 text-xs text-[#A7B4C5]">
            Connexion au tableau de bord d&apos;administration de la conférence
          </p>
        </div>

        {/* Card */}
        <div className="mt-8 bg-[#0D1B2A] border border-[#1E3553] rounded-3xl p-6 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A7B4C5] mb-1.5">
                Adresse E-mail administrateur
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A7B4C5] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ofppt@ofppt.ma"
                  className="w-full bg-[#07111F] text-white pl-10 pr-4 py-3 rounded-xl border border-[#1E3553] focus:border-[#007BFF] text-sm focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A7B4C5] mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A7B4C5] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#07111F] text-white pl-10 pr-4 py-3 rounded-xl border border-[#1E3553] focus:border-[#007BFF] text-sm focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-[#007BFF] to-[#00A3FF] hover:from-[#0069d9] hover:to-[#0090e0] rounded-xl shadow-lg shadow-[#007BFF]/25 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <span>Se connecter</span>
              )}
            </button>
          </form>

          {/* Quick Helper for Organizers / Testing initial credentials */}
          <div className="mt-6 pt-5 border-t border-[#1E3553] text-center">
            <button
              type="button"
              onClick={handleFillInitialCredentials}
              className="inline-flex items-center gap-1.5 text-[11px] text-[#A7B4C5] hover:text-[#00A3FF] transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#00A3FF]" />
              <span>Utiliser les identifiants initiaux (ofppt@ofppt.ma)</span>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-[11px] text-[#A7B4C5]">
          Accès sécurisé réservé au comité d&apos;organisation OFPPT
        </div>
      </div>
    </div>
  );
}
