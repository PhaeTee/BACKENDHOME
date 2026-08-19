import { Router } from "express";
import { Prisma } from "../config/db.js";
import { register } from "../controllers/authController.js";
import { login } from "../controllers/authController.js";

export const authRoute = Router();

authRoute.post("/register", register);

authRoute.post("/login", login);
