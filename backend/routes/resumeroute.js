import Router from "express";
import { jwtVerify } from "../middleware/jwtVerify.js";
import { upload } from "../middleware/multer.js";
import { generateResume, getMyResume, saveResume, deleteMyResume } from "../controller/resumeController.js";

const router = Router();


router.post(
  "/generate",
  jwtVerify,
  upload.single("resume"),
  generateResume
);
router.get("/me", jwtVerify, getMyResume);
router.post("/", jwtVerify, saveResume);
router.delete("/", jwtVerify, deleteMyResume);
export default router;
