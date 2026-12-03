"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Layers,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const navItems = [
    {
      label: "Vue d'ensemble",
      href: "/admin",
      icon: LayoutDashboard,
      active: pathname === "/admin",
    },
    {
      label: "Gestion des Inscriptions",
      href: "/admin/registrations",
      icon: Users,
      active: pathname.startsWith("/admin/registrations"),
    },
    {
      label: "Paramètres & Sécurité",
      href: "/admin/settings",
      icon: Settings,
      active: pathname === "/admin/settings",
    },
  ];

  return (
    <aside className="w-64 bg-[#0A1626] border-r border-[#1E3553] flex flex-col justify-between shrink-0 h-screen sticky top-0 no-print">
      <div>
        {/* Top Branding */}
        <div className="p-6 border-b border-[#1E3553]">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#007BFF] to-[#00A3FF] flex items-center justify-center text-white font-black text-sm shadow-md shadow-[#007BFF]/30">
              OFP
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-base tracking-tight">OFPPT</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#007BFF]/20 text-[#00A3FF] font-semibold border border-[#007BFF]/30">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-[#A7B4C5] truncate">
                Portail Conférence
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1.5">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#A7B4C5]">
            Administration
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  item.active
                    ? "bg-[#007BFF] text-white shadow-md shadow-[#007BFF]/30"
                    : "text-[#A7B4C5] hover:text-white hover:bg-[#0D1B2A]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="p-4 border-t border-[#1E3553] space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-[#A7B4C5] hover:text-white hover:bg-[#0D1B2A] transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-[#00A3FF]" />
            <span>Formulaire d&apos;inscription</span>
          </span>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all text-left"
        >
          <LogOut className="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
