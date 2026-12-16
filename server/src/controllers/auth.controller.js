import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { signupSchema } from '../validators/auth.validator.js';
// We will create `../lib/prisma.js` right after we finish the signup controller!

// ============================================================================
// POST /api/auth/signup
// ============================================================================
export async function signup(req, res) {
  try {
    // ------------------------------------------------------------------------
    // TODO (Sanket) — STEP 1: Validate `req.body` using `signupSchema`
    // ------------------------------------------------------------------------
    // Call `const result = signupSchema.safeParse(req.body);`
    // Why `safeParse` instead of `parse`?
    //   - `parse()` throws an exception on bad input.
    //   - `safeParse()` returns `{ success: true, data }` OR `{ success: false, error }`
    //     so you can handle validation errors cleanly with `400 Bad Request`!
    //
    // If `!result.success`:
    //   return `res.status(400).json({ error: result.error.issues[0].message });`
    //
    // Otherwise destructure the cleaned values:
    //   `const { name, pin } = result.data;`
    //
    // Write Step 1 below:
    const result = signupSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({ error: result.error.issues[0].message });
    }

    const { name, pin } = result.data;



    // ------------------------------------------------------------------------
    // TODO (Sanket) — STEP 2: Check if a ShopUser with this `name` already exists
    // ------------------------------------------------------------------------
    // Use: `const existingUser = await prisma.shopUser.findUnique({ where: { name } });`
    // If `existingUser` exists:
    //   return `res.status(409).json({ error: 'User already exists' });`
    //
    // Write Step 2 below:

    const existingUser = await prisma.shopUser.findUnique({ where: { name } });
    if (existingUser) {
        return res.status(409).json({ error: 'User already exists' });
    }




    // (Steps 3-6 will go right below here once you finish Steps 1 & 2!)
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
