import express from "express";
import cors from "cors";
import "dotenv/config";
import plansRouter from "./routes/plansRouter.ts";
import categoriesRouter from "./routes/categoriesRouter.ts";

const app = express();

app.use(express.json());

app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.use(plansRouter);
app.use(categoriesRouter);

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
