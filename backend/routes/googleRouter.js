
import Router from "express";
import { googleCallback, googleLogin } from "../controller/authcontroller.js";

const router = Router();

router.get("/google", googleLogin);
router.get("/google/callback", googleCallback);

export default router;
