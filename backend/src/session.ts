import session from "express-session";
import type { IncomingHttpHeaders } from "node:http";
import type { Request, Response } from "express";
import {
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  cookieOptions,
  type SessionUser,
} from "./models/SessionToken.ts";

export const sessionMiddleware = session({
  name: SESSION_COOKIE,
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: { ...cookieOptions(), maxAge: SESSION_DURATION_SECONDS * 1000 },
});

// the session code expects an Express request, so we give it a tiny fake one
// that only has the cookie
export const getSessionUser = (
  cookie: string,
): Promise<SessionUser | undefined> =>
  new Promise((resolve, reject) => {
    const req = {
      headers: { cookie } as IncomingHttpHeaders,
      url: "/",
      originalUrl: "/",
    } as Request;
    sessionMiddleware(req, {} as Response, (error?: unknown) =>
      error ? reject(error) : resolve(req.session.user),
    );
  });
