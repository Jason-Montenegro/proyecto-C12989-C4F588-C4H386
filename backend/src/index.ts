import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import morgan from "morgan";
import session from "express-session";
import AuthRouter from "./routes/auth.routes.ts";
import {
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  cookieOptions,
} from "./models/SessionToken.ts";

const app = express();

// check for environment variables
const environmentVariables = [
  "NODE_ENV",
  "SESSION_SECRET",
  "CORS_ORIGINS",
  "COOKIE_SECURE",
  "COOKIE_SAMESITE",
  "PORT",
];
let exitDueToEnvironmentVariables = false;
for (const envVar of environmentVariables) {
  if (!process.env[envVar]) {
    console.error(`Missing environment variable: ${envVar}`);
    exitDueToEnvironmentVariables = true;
  }
}
if (!["lax", "none"].includes(process.env.COOKIE_SAMESITE ?? "")) {
  console.error("COOKIE_SAMESITE must be lax or none");
  exitDueToEnvironmentVariables = true;
}
if (
  process.env.COOKIE_SAMESITE === "none" &&
  process.env.COOKIE_SECURE !== "true"
) {
  console.error("COOKIE_SAMESITE=none requires COOKIE_SECURE=true");
  exitDueToEnvironmentVariables = true;
}
if (exitDueToEnvironmentVariables) process.exit(1);

const port = Number(process.env.PORT);
const origins = process.env.CORS_ORIGINS?.split(",").map((o) => o.trim());
const corsConfig = {
  origin: origins,
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 200,
};

// middleware
app.use(cors(corsConfig));
app.use(
  session({
    name: SESSION_COOKIE,
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      ...cookieOptions(),
      maxAge: SESSION_DURATION_SECONDS * 1000,
    },
  }),
);
app.use(morgan("common"));

// routes
app.use("/api/v1/auth", AuthRouter);
// production only: serve the exported frontend
const staticDir = process.env.STATIC_DIR;
if (staticDir) app.use(express.static(staticDir));

app.use((req, res) => {
  res.status(404).json({ error: "Unknown route" });
});

// handler for errors thrown by middleware
app.use(
  (
    error: Error & { status?: number },
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    const status = error.status ?? 500;
    if (status >= 500) console.error(error);
    res.status(status).json({
      error: status < 500 ? "Invalid request" : "Internal server error",
    });
  },
);

app.listen(port, (error) => {
  if (error) {
    console.error(`Error starting the server: ${error}`);
    process.exit(1);
  }
  console.log(`Server is running on port ${port}`);
});
