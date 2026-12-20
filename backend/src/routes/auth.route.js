import express from "express";
import {
  changePassword,
  createStaff,
  getAllStaff,
  getCurrentUser,
  getStaffById,
  logout,
  resetStaffPassword,
  signin,
  updateStaffStatus,
  updateUser,
} from "../controllers/auth.contoller.js";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create-staff", verifyToken, authorizeRoles("admin"), createStaff);
router.post("/signin", signin);
router.post("/logout", logout);
router.get("/get-currentuser", verifyToken, getCurrentUser);
router.get("/getallstaff", verifyToken, authorizeRoles("admin"), getAllStaff);

router.patch(
  "/:userId/update",
  verifyToken,
  authorizeRoles("admin"),
  updateUser,
);

router.get(
  "/staff/:userId",
  verifyToken,
  authorizeRoles("admin"),
  getStaffById,
);

router.patch(
  "/:userId/status",
  verifyToken,
  authorizeRoles("admin"),
  updateStaffStatus,
);

router.patch("/change-password", verifyToken, changePassword);
router.patch(
  "/:userId/reset-password",
  verifyToken,
  authorizeRoles("admin"),
  resetStaffPassword,
);

export default router;
