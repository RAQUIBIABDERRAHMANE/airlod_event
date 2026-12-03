import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyPassword, signAdminToken, AUTH_COOKIE_NAME, hashPassword } from "@/lib/auth";
import { LoginSchema } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parse = LoginSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ error: "Identifiants invalides." }, { status: 400 });
    }

    const { email, password } = parse.data;
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user exists
    let admin = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
    });

    // Auto-seed initial default admin if it doesn't exist yet and matches configured default
    const defaultEmail = (process.env.ADMIN_DEFAULT_EMAIL || "ofppt@ofppt.ma").toLowerCase();
    const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || "ofppt@2026";

    if (!admin && normalizedEmail === defaultEmail) {
      const hashed = await hashPassword(defaultPassword);
      admin = await prisma.adminUser.create({
        data: {
          email: defaultEmail,
          passwordHash: hashed,
          name: "Direction Générale OFPPT",
          mustChangePassword: true,
        },
      });
    }

    if (!admin) {
      return NextResponse.json(
        { error: "Identifiants incorrects. Veuillez vérifier l'adresse e-mail et le mot de passe." },
        { status: 401 }
      );
    }

    // Verify password hash
    const isValid = await verifyPassword(password, admin.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Identifiants incorrects. Veuillez vérifier l'adresse e-mail et le mot de passe." },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = signAdminToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      mustChangePassword: admin.mustChangePassword,
    });

    // Set secure HTTP-only cookie
    const response = NextResponse.json({
      success: true,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        mustChangePassword: admin.mustChangePassword,
      },
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" && req.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json({ error: "Erreur lors de la connexion." }, { status: 500 });
  }
}
