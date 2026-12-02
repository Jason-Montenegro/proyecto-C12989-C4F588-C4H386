import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import morgan from "morgan";
import AuthRouter from "./routes/auth.routes.ts";
import http from "node:http";
import { Server, WebSocketTransport } from "colyseus";
import { NOMBRE_SALA } from "../../frontend/public/game/constantes.js";
import { GameRoom } from "./rooms/GameRoom.ts";
import { sessionMiddleware } from "./session.ts";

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
app.use(sessionMiddleware);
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

const server = http.createServer(app);
const gameServer = new Server({
  transport: new WebSocketTransport({ server }),
  greet: false,
});
gameServer.define(NOMBRE_SALA, GameRoom);

try {
  await gameServer.listen(port);
  console.log(`Server is running on port ${port}`);
} catch (error) {
  console.error(`Error starting the server: ${error}`);
  process.exit(1);
}
