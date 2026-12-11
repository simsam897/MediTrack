import express from "express";

import {
  getYearlyAnalytics,
  getMonthlyAnalytics,
  downloadMonthlyPDF,
  downloadYearlyPDF,
} from "../controllers/analytics.controller.js";
console.log("Analytics routes loaded");
const router = express.Router();
console.log("PDF controller:", typeof downloadMonthlyPDF);
router.get("/monthly", getMonthlyAnalytics);
router.get("/yearly", getYearlyAnalytics);
router.get("/reports/monthly/pdf", downloadMonthlyPDF);
router.get("/reports/yearly/pdf", downloadYearlyPDF);
console.log("Monthly PDF route registered");
export default router;
