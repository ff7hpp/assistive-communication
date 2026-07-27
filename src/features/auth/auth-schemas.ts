import { z } from "zod";

const displayName = z
  .string()
  .trim()
  .min(2, "يجب أن يتكون الاسم من حرفين على الأقل.")
  .max(80, "يجب ألا يزيد الاسم على 80 حرفاً.");

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "البريد الإلكتروني طويل جداً.")
  .email("أدخل بريداً إلكترونياً صحيحاً.");

const password = z
  .string()
  .min(8, "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.")
  .max(128, "كلمة المرور طويلة جداً.");

export const patientSetupSchema = z.object({
  displayName,
});

export const caregiverLoginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, "أدخل كلمة المرور.")
    .max(128, "كلمة المرور طويلة جداً."),
});

export const caregiverRegistrationSchema = z
  .object({
    displayName,
    email,
    password,
    passwordConfirmation: z.string().min(1, "أكد كلمة المرور."),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    message: "كلمتا المرور غير متطابقتين.",
    path: ["passwordConfirmation"],
  });

export type PatientSetupInput = z.infer<typeof patientSetupSchema>;
export type CaregiverLoginInput = z.infer<typeof caregiverLoginSchema>;
export type CaregiverRegistrationInput = z.infer<
  typeof caregiverRegistrationSchema
>;
