import { Router } from "express";
import bcrypt from "bcrypt";
import db from "../database/connection.ts";
import { isLoggedIn } from "../middleware/isLoggedIn.ts";

// Fortæller TypeScript, at sessionen kan indeholde userId.
declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

const router = Router();

// Opretter en bruger og logger ind med det samme.
router.post("/auth/signup", async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).send({ errorMessage: "username, email og password er påkrævet" });
  }
  if (password.length < 8) {
    return res.status(400).send({ errorMessage: "password skal være mindst 8 tegn" });
  }

  const existing = db
    .prepare("SELECT id FROM user WHERE email = ? OR username = ?")
    .get(email, username);
  if (existing) {
    return res.status(409).send({ errorMessage: "Brugernavn eller email er allerede i brug" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = db
    .prepare(
      `INSERT INTO user (username, email, password_hash) VALUES (?, ?, ?)
       RETURNING id, username, email`,
    )
    .get(username, email, passwordHash) as { id: number; username: string; email: string };

  req.session.userId = user.id;
  res.status(201).send(user);
});

// Logger ind med email og password.
router.post("/auth/login", async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).send({ errorMessage: "email og password er påkrævet" });
  }

  const user = db
    .prepare("SELECT id, username, email, password_hash AS passwordHash FROM user WHERE email = ?")
    .get(email) as { id: number; username: string; email: string; passwordHash: string } | undefined;

  // Samme besked uanset om emailen eller passwordet er forkert.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).send({ errorMessage: "Forkert email eller password" });
  }

  // Nyt session-id ved login, så et gammelt id ikke kan genbruges (session fixation).
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.userId = user.id;
    res.send({ id: user.id, username: user.username, email: user.email });
  });
});

// Logger ud: sessionen slettes på serveren, og cookien fjernes i browseren.
router.post("/auth/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("connect.sid");
    res.sendStatus(204);
  });
});

// Den indloggede bruger, så frontenden kan se, om man er logget ind.
router.get("/auth/me", isLoggedIn, (req, res) => {
  const user = db
    .prepare("SELECT id, username, email FROM user WHERE id = ?")
    .get(req.session.userId!); // isLoggedIn har sikret, at userId findes
  // En slettet bruger kan stadig have en gammel session.
  if (!user) {
    return res.status(401).send({ errorMessage: "Ikke logget ind" });
  }
  res.send(user);
});

export default router;
