import { Router, type Request, type Response } from "express";
import User from "../models/User";
import type { ApiResponse, DeleteAccountBody, LoginBody, SignupBody } from "../../../shared/types";

const router = Router();

router.post(
  "/signup",
  async (req: Request<{}, ApiResponse, Partial<SignupBody>>, res: Response<ApiResponse>) => {
    try {
      const { name, email, dept, password } = req.body;

      if (!name || !email || !dept || !password) {
        res.status(400).json({ message: "Please fill in all fields." });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({ message: "Password must be at least 6 characters." });
        return;
      }

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        res.status(400).json({ message: "This email is already registered. Please login." });
        return;
      }

      const hashedPassword = await Bun.password.hash(password);
      const user = await User.create({ name, email, dept, password: hashedPassword });

      res.status(201).json({
        message: "Signup successful! You can now login.",
        user: { id: user._id.toString(), name: user.name, email: user.email, dept: user.dept },
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

router.post(
  "/login",
  async (req: Request<{}, ApiResponse, Partial<LoginBody>>, res: Response<ApiResponse>) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ message: "Please enter email and password." });
        return;
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !(await Bun.password.verify(password, user.password))) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      res.json({
        message: `Welcome back, ${user.name}!`,
        user: { id: user._id.toString(), name: user.name, email: user.email, dept: user.dept },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

router.delete(
  "/account",
  async (req: Request<{}, ApiResponse, Partial<DeleteAccountBody>>, res: Response<ApiResponse>) => {
    try {
      const { userId, password } = req.body;

      if (!userId || !password) {
        res.status(400).json({ message: "Please enter your password to delete your account." });
        return;
      }

      if (!/^[a-f\d]{24}$/i.test(userId)) {
        res.status(400).json({ message: "Invalid account." });
        return;
      }

      const user = await User.findById(userId);
      if (!user || !(await Bun.password.verify(password, user.password))) {
        res.status(401).json({ message: "Incorrect password. Your account was not deleted." });
        return;
      }

      await User.deleteOne({ _id: user._id });
      res.json({ message: "Your account has been deleted." });
    } catch (error) {
      console.error("Account deletion error:", error);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

export default router;