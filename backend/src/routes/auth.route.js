import express from "express";
import {
<<<<<<< HEAD
  changePassword,
  createStaff,
  getAllStaff,
  getCurrentUser,
  getStaffById,
  logout,
  resetStaffPassword,
  signin,
  updateStaffStatus,
=======
  createStaff,
  getAllStaff,
  getCurrentUser,
  logout,
  signin,
>>>>>>> c09a87b37ee061e784eb4837cbbc6db356bd95e1
  updateUser,
} from "../controllers/auth.contoller.js";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

<<<<<<< HEAD
router.post("/create-staff", verifyToken, authorizeRoles("admin"), createStaff);
router.post("/signin", signin);
router.post("/logout", logout);
router.get("/get-currentuser", verifyToken, getCurrentUser);
router.get("/getallstaff", verifyToken, authorizeRoles("admin"), getAllStaff);
=======
router.post("/signup", createStaff);
router.post("/signin", signin);
router.post("/logout", logout);
router.get("/get-currentuser", getCurrentUser);
router.get("/getallstaff", getAllStaff);
>>>>>>> c09a87b37ee061e784eb4837cbbc6db356bd95e1

router.patch(
  "/:userId/update",
  verifyToken,
  authorizeRoles("admin"),
  updateUser,
);
<<<<<<< HEAD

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

=======
>>>>>>> c09a87b37ee061e784eb4837cbbc6db356bd95e1
export default router;
