import express from "express";
import {
  changePassword,
  createStaff,
  getAllStaff,
  getCurrentUser,
  logout,
  signin,
  updateUser,
} from "../controllers/auth.contoller.js";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/signup", createStaff);
router.post("/signin", signin);
router.post("/logout", logout);
router.get("/get-currentuser", verifyToken, getCurrentUser);
router.get("/getallstaff", verifyToken, getAllStaff);

router.patch(
  "/:userId/update",
  verifyToken,
  authorizeRoles("admin"),
  updateUser,
);

router.patch("/change-password", verifyToken, changePassword);

export default router;
