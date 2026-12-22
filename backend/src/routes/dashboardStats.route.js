import express from "express";

import { getDashboardStats } from "../controllers/dashbordStats.controller.js";

import {
  verifyToken,
  checkPasswordChange,
  authorizeRoles,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get(
  "/stats",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  getDashboardStats,
);

export default router;
