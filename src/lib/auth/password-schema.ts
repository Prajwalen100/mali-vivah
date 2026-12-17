import { z } from 'zod'

/**
 * The one place the password rules live.
 *
 * Registration ([register-schema]) and the reset / set-password screen must
 * agree, otherwise a member can be handed a password at reset time that the
 * sign-up form would have refused. Same codes as the register schema, so the
 * forms can reuse the translated messages.
 */
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 100

export const passwordField = z
  .string()
  .min(PASSWORD_MIN, 'short-password')
  .max(PASSWORD_MAX, 'long-password')
  .regex(/[0-9]/, 'no-digit')

export const newPasswordSchema = z
  .object({
    password: passwordField,
    confirm: z.string().min(1, 'confirm-required'),
  })
  .refine((data) => data.password === data.confirm, {
    path: ['confirm'],
    message: 'mismatch',
  })

export type NewPasswordInput = z.infer<typeof newPasswordSchema>
