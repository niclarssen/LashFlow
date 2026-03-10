import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET || "devsecret";

export function issueToken(payload) {
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: "unauthorized" });
  try {
    const decoded = jwt.verify(token, secret);
    req.salonId = decoded.salonId;
    next();
  } catch {
    res.status(401).json({ error: "invalid_token" });
  }
}
