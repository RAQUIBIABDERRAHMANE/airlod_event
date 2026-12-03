import { z } from "zod";

export const RegistrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Le nom complet doit comporter au moins 3 caractères.")
    .max(80, "Le nom est trop long."),
  email: z
    .string()
    .trim()
    .email("Format d'adresse e-mail invalide.")
    .max(120, "L'e-mail est trop long."),
  stagiaireClass: z
    .string()
    .trim()
    .min(2, "Veuillez saisir votre classe (ex: DEV101, DEVOWFS201).")
    .max(60, "Le nom de la classe est trop long."),
});

export type RegistrationInput = z.infer<typeof RegistrationSchema>;

export const LoginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide."),
  password: z.string().min(6, "Mot de passe d'au moins 6 caractères."),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Mot de passe actuel requis."),
    newPassword: z
      .string()
      .min(8, "Le nouveau mot de passe doit comporter au moins 8 caractères.")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une lettre majuscule.")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre."),
    confirmPassword: z.string().min(1, "Confirmation du mot de passe requise."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Les nouveaux mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;

export const EventSettingSchema = z.object({
  title: z.string().min(3),
  subtitle: z.string().min(3),
  eventDate: z.string().min(3),
  eventTime: z.string().min(2),
  location: z.string().min(3),
  maxCapacity: z.number().int().min(1),
  isRegistrationOpen: z.boolean(),
});

export type EventSettingInput = z.infer<typeof EventSettingSchema>;
