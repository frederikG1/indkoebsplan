import express from "express";
import cors from "cors";
import "dotenv/config";
import plansRouter from "./routes/plansRouter.ts";
import categoriesRouter from "./routes/categoriesRouter.ts";
import listItemsRouter from "./routes/listItemsRouter.ts";

const app = express();

app.use(express.json());

app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.use(plansRouter);
app.use(categoriesRouter);
app.use(listItemsRouter);

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
