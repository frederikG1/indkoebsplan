import express from "express";
import cors from "cors";
import "dotenv/config";
import plansRouter from "./routes/plansRouter.ts";
import categoriesRouter from "./routes/categoriesRouter.ts";
import listItemsRouter from "./routes/listItemsRouter.ts";
import authRouter from "./routes/authRouter.ts";
import session from "express-session";

const app = express();
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  throw new Error("SESSION_SECRET mangler i .env");
}

app.use(express.json());

app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, sameSite: "lax" },
  }),
);


// ------- ROUTES ----- 
app.use(authRouter);
app.use(plansRouter);
app.use(categoriesRouter);
app.use(listItemsRouter);

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
