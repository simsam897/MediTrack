import express from "express";

import dotenv from "dotenv";
import patientRouter from "./src/routes/patient.route.js";
import visitRouter from "./src/routes/visit.route.js";
import dashboardRouter from "./src/routes/dashboardStats.route.js";
import analyticsRouter from "./src/routes/analytics.route.js";
import cors from "cors";

const app = express();
dotenv.config();
app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use("/api/patient", patientRouter);
app.use("/api/visits", visitRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/analytics", analyticsRouter);
export default app;
