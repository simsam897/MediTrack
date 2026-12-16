import express from "express";

import {
  getYearlyAnalytics,
  getMonthlyAnalytics,
  downloadMonthlyPDF,
  downloadYearlyPDF,
} from "../controllers/analytics.controller.js";

const router = express.Router();

router.get("/monthly", getMonthlyAnalytics);
router.get("/yearly", getYearlyAnalytics);
router.get("/reports/monthly/pdf", downloadMonthlyPDF);
router.get("/reports/yearly/pdf", downloadYearlyPDF);

export default router;
