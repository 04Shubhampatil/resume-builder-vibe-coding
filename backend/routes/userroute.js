import Router from "express";
import {register,login,logout,getMe} from "../controller/usercontoller.js";
import { jwtVerify } from "../middleware/jwtVerify.js";


const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", jwtVerify, getMe);
router.get("/logout", jwtVerify, logout);


export default router;
