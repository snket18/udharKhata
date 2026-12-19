# UdharKhata — My Personal Mistakes & Revision Cheat Sheet

A living log of the exact mistakes I made while building UdharKhata, why they happened, and how to avoid them next time.

---

## 1. Missing `async` / `await` on Database & `bcrypt` Calls
- **Mistake:** Calling `prisma.user.findFirst(...)` or `prisma.user.create(...)` without `await` (or forgetting `async` on the route handler).
- **Why it breaks:** Without `await`, you get a **Promise object** (which is always truthy!), so `if (!existingUser)` never runs.
- **Rule:**
  ```js
  app.post("/signup", async (req, res) => {
    const existingUser = await prisma.user.findFirst({ where: { username } });
  });
  ```

---

## 2. Prisma: `where` vs `data`
- **Mistake:** Nesting `data` inside `where` (`where: { data: username }`) or passing fields directly without `where:` / `data:`.
- **Rule (3-line cheat sheet):**
  - **Find** (`findFirst`, `findUnique`, `findMany`) → **`where` only**
  - **Create** (`create`) → **`data` only**
  - **Update** (`update`) → **both `where` and `data`**

---

## 3. Prisma `schema.prisma` Syntax
- **Mistakes:**
  - `id Int @unique` instead of `id Int @id @default(autoincrement())`
  - `phone String @unique?` instead of `phone String? @unique`
  - `decimal` / `@db.decimal(10, 2)` (lowercase) instead of `Decimal` / `@db.Decimal(10, 2)`
- **Rule:**
  - Every model needs `@id`.
  - Optional `?` always goes right after the **type** (`String?`).
  - Prisma types are **Capitalized** (`Int`, `String`, `Decimal`, `Boolean`, `DateTime`).

---

## 4. JavaScript Block Scope (`const`) & Execution Order
- **Mistakes:**
  - Declaring `const token = ...` inside `if (!existingUser) { ... }` and trying to use `token` outside the `}`.
  - Calling `jwt.sign({ id: newUser.id })` *before* `const newUser = await prisma.user.create(...)`.
  - Forgetting `const` (`newUser = ...` throws `ReferenceError` in ESM strict mode).
- **Rule:** Use **early returns** so your happy path stays flat in one scope:
  ```js
  if (existingUser) {
    return res.status(409).json({ msg: "User already exists" });
  }
  const newUser = await prisma.user.create({ ... });
  const token = jwt.sign({ id: newUser.id, username: newUser.username }, JWT_SECRET);
  return res.status(201).json({ msg: "Signed up", token });
  ```

---

## 5. Express `res.json()`, Status Codes, and `next()`
- **Mistakes:**
  - Passing 2 arguments: `res.status(200).json({ msg: "..." }, token)` → `token` is ignored!
  - Forgetting `.status(400)` or `.status(401)` on error responses (defaults to `200 OK`!).
  - Calling `res.status(401).json(...)` *after* `next()` in middleware → crashes with *"Cannot set headers after they are sent"*.
- **Rule:**
  - Always put everything inside **one** object: `res.status(201).json({ msg: "...", token })`.
  - Status codes: `200` OK, `201` Created, `400` Bad Input, `401` Unauthorized / Wrong Password, `409` Already Exists, `500` Server Error.
  - After `next()`, stop — never send a response.

---

## 6. JWT, `bcrypt`, and `.env`
- **Mistakes:**
  - `import JWT_SECRET from ".env"` → `.env` is not a JS module! Always use `const JWT_SECRET = process.env.JWT_SECRET;`.
  - `jwt.verify({ token }, JWT_SECRET)` → pass the `token` **string**, not an object: `jwt.verify(token, JWT_SECRET)`.
  - Forgetting `try / catch` around `jwt.verify(...)` (invalid/expired tokens throw an error!).
  - Spelling `req.headers.authorisation` with an `s` → HTTP headers use **`req.headers.authorization`** (with a **`z`**).
  - Querying `where: { username, password }` after hashing passwords → find by `{ username }` only, then verify with `await bcrypt.compare(password, user.password)`.

---

## 7. Zod & Regex
- **Mistakes:**
  - Using commas instead of dot-chaining: `z.string().trim().min(2).max(50)`.
  - Calling `signupSchema.safeParse.body` instead of `signupSchema.safeParse(req.body)`.
  - Missing `^` and `$` in regex: `/^\d{4}$/` matches *exactly* 4 digits; `/\d{4}/` matches `"abc1234xyz"`.
  - Storing PINs as numbers (drops leading zeros like `"0123"` → `123`). Always use `String`.

---

## 8. Node / Prisma / Git Workflow
- **Restart Node after edits:** Plain `node backend/index.js` doesn't reload on save (restart with `Ctrl + C` or use `node --watch`).
- **Regenerate Prisma Client:** Run `npx prisma generate` whenever you change `schema.prisma` or switch `DATABASE_URL` protocol.
- **Never commit `node_modules/` or `.env`:** Always keep them in `.gitignore`.
