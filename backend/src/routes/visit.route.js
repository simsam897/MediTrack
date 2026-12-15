import express from "express";
import {
  createVisit,
  deleteVisit,
  getAllVisits,
  getSingleVisit,
  updateVisit,
} from "../controllers/visit.controller.js";

const router = express.Router();

router.post("/create", createVisit);
router.get("/get-visits", getAllVisits);
router.get("/:visitId", getSingleVisit);
router.patch("/:visitId/update", updateVisit);
router.delete("/:visitId/delete", deleteVisit);

export default router;
