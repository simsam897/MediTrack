import express from "express";

import {
  getYearlyAnalytics,
  getMonthlyAnalytics,
  downloadMonthlyPDF,
  downloadYearlyPDF,
} from "../controllers/analytics.controller.js";

import {
  verifyToken,
  checkPasswordChange,
  authorizeRoles,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Monthly Analytics - Admin, Doctor, Accountant
router.get(
  "/monthly",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor", "accountant"),
  getMonthlyAnalytics,
);

// Yearly Analytics - Admin, Doctor, Accountant
router.get(
  "/yearly",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor", "accountant"),
  getYearlyAnalytics,
);

// Monthly PDF - Admin and Accountant
router.get(
  "/reports/monthly/pdf",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "accountant"),
  downloadMonthlyPDF,
);

// Yearly PDF - Admin and Accountant
router.get(
  "/reports/yearly/pdf",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "accountant"),
  downloadYearlyPDF,
);

export default router;
