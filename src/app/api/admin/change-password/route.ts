import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession, verifyPassword, hashPassword, signAdminToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { ChangePasswordSchema } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Session non autorisée." }, { status: 401 });
    }

    const body = await req.json();
    const parse = ChangePasswordSchema.safeParse(body);
    if (!parse.success) {
      const errorMsg = parse.error.issues[0]?.message || "Données invalides.";
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }

    const { currentPassword, newPassword } = parse.data;

    // Fetch admin user
    const admin = await prisma.adminUser.findUnique({
      where: { id: session.id },
    });

    if (!admin) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    // Verify current password
    const isCurrentValid = await verifyPassword(currentPassword, admin.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: "Le mot de passe actuel saisi est incorrect." },
        { status: 400 }
      );
    }

    // Hash and update new password
    const newHash = await hashPassword(newPassword);
    const updatedAdmin = await prisma.adminUser.update({
      where: { id: admin.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
      },
    });

    // Re-issue fresh token without mustChangePassword flag
    const newToken = signAdminToken({
      id: updatedAdmin.id,
      email: updatedAdmin.email,
      name: updatedAdmin.name,
      mustChangePassword: false,
    });

    const response = NextResponse.json({
      success: true,
      message: "Mot de passe modifié avec succès.",
      admin: {
        id: updatedAdmin.id,
        email: updatedAdmin.email,
        name: updatedAdmin.name,
        mustChangePassword: false,
      },
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: newToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json({ error: "Erreur lors de la modification du mot de passe." }, { status: 500 });
  }
}
