"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, AlertTriangle, User, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

interface AdminHeaderProps {
  title?: string;
  subtitle?: string;
}

export default function AdminHeader({ title, subtitle }: AdminHeaderProps) {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<{
    email: string;
    name: string;
    mustChangePassword: boolean;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.admin) {
          setAdminUser(data.admin);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="bg-[#07111F]/80 backdrop-blur-md border-b border-[#1E3553] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-40 no-print">
      <div>
        {title && <h1 className="text-xl font-extrabold text-white">{title}</h1>}
        {subtitle && <p className="text-xs text-[#A7B4C5] mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {adminUser?.mustChangePassword && (
          <Link
            href="/admin/settings"
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/25 transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Changer mot de passe initial</span>
          </Link>
        )}

        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#0D1B2A] border border-[#1E3553] text-xs">
          <div className="w-6 h-6 rounded-lg bg-[#007BFF]/20 text-[#00A3FF] flex items-center justify-center font-bold">
            <User className="w-3.5 h-3.5" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-white font-semibold leading-none">
              {adminUser?.name || "Administrateur"}
            </div>
            <div className="text-[10px] text-[#A7B4C5] leading-none mt-1">
              {adminUser?.email || "ofppt@ofppt.ma"}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Se déconnecter"
          className="p-2 rounded-xl bg-[#0D1B2A] border border-[#1E3553] text-[#A7B4C5] hover:text-red-400 hover:border-red-500/30 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
