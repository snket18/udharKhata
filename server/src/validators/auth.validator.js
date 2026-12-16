import { z } from 'zod';

// ============================================================================
// Step 1 of Signup Pipeline: Input Validation with Zod (JavaScript)
// ============================================================================
// TODO (Sanket):
// Define and export `signupSchema` using `z.object({ ... })`:
//   - `name`: string, trimmed (`.trim()`), minimum 2 characters, maximum 50 characters
//   - `pin`:  string matching regex `/^\d{4}$/` with a friendly error message
//             like "PIN must be exactly 4 digits"
//
// Hint: Why `.trim()` on `name`?
// If someone accidentally types " Baba " on a phone keyboard, `.trim()` cleans
// it to "Baba" BEFORE checking `.min(2)` and BEFORE saving to PostgreSQL.
// ============================================================================

// Write your `signupSchema` below:

export const signupSchema = z.object({
    name: z.string().trim().min(2).max(50),
    pin: z.string().regex(/^\d{4}$/, "PIN must be exactly 4 digits")
})