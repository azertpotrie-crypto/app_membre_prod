import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

export const MEMBER_TOKEN_AUDIENCE = "shm-membres";

export interface AuthenticatedRequest extends Express.Request {
  user_id: string;
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const authorization = req.header("authorization");
  const [scheme, token] = authorization?.split(" ") ?? [];
  const secret = process.env.JWT_SECRET;

  if (scheme !== "Bearer" || !token || !secret) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload !== "object" || !payload || typeof payload.user_id !== "string") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Un jeton émis par un autre portail (chefs) ne doit pas servir ici.
    // Les anciens jetons membres (sans audience) restent acceptés.
    if (payload.aud !== undefined && payload.aud !== MEMBER_TOKEN_AUDIENCE) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    (req as unknown as AuthenticatedRequest).user_id = payload.user_id;
    return next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
};
