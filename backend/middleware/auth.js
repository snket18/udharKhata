import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

// ============================================================================
// TODO (Sanket): Write `authMiddleware(req, res, next)`
// ============================================================================
// 1. Read `const authHeader = req.headers.authorization;`
// 2. If `!authHeader` -> return `res.status(401).json({ msg: "No token provided" });`
// 3. Extract token: `const token = authHeader.split(" ")[1];`
// 4. Inside `try { ... } catch (err) { ... }`:
//      - `const decoded = jwt.verify(token, JWT_SECRET);`
//      - `req.user = decoded;`
//      - `next();`
//    In `catch`:
//      - return `res.status(401).json({ msg: "Invalid token" });`
// ============================================================================

export function authMiddleware(req, res, next) {
  // Write your code here:
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      msg: "No token provided"
    });
  } else {

    const token = authHeader.split(" ")[1]; // token extracted

   try {
      const decodedToken = jwt.verify(token, JWT_SECRET);
      req.user = decodedToken;
      next();
      } catch (err) {
        return res.status(401).json({ msg: "Invalid token" });
    }
  }
}
