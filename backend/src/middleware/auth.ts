import { type NextFunction, type Request, type Response } from "express";

import AuthService from "../services/AuthService.ts";

// middleware which validates that the user is logged
const requireLogged = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    res.locals.user = await AuthService.getSession(req.session.user);
  } catch {
    res.status(401).json({ error: "User not logged" });
    return;
  }
  next();
};

export default requireLogged;
