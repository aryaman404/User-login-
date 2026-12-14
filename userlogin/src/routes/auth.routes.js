import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { loginRateLimiter } from "../middleware/rateLimiter.middleware";

const router = Router();

router.post("/register", authController.register);
router.post("/login", loginRateLimiter, authController.login);
router.get("/profile", authenticateToken, authController.getProfile);

export default router;
