import type { Request, Response, NextFunction } from "express";

// Stopper forespørgslen med 401, hvis man ikke er logget ind. Ellers fortsætter den til route-handleren.
export function isLoggedIn(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).send({ errorMessage: "Ikke logget ind" });
  }
  next();
}
