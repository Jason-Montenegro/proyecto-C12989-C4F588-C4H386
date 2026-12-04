import { type CookieOptions } from "express";

import { type User } from "./User.ts";

export const SESSION_COOKIE = "session";
export const SESSION_DURATION_SECONDS = 30 * 60; // 30 minutes

// one definition for creating and clearing the cookie: clearCookie only works
// when the attributes match
export const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: process.env.COOKIE_SAMESITE as "lax" | "none",
  secure: process.env.COOKIE_SECURE === "true",
  path: "/",
});

declare module "express-session" {
  interface SessionData {
    user: SessionUser;
  }
}

export type SessionUser = {
  username: string;
  email: string;
  role: User["role"];
};
