import express from "express";
import helmet from "helmet";

const app = express();

/* 🔐 Sécurité + CSP (AVANT express.json et les routes) */
app.use(
	helmet.contentSecurityPolicy({
		useDefaults: true,
		directives: {
		defaultSrc: ["'self'"],

		connectSrc: ["'self'", "http://localhost:8080", "http://localhost:3000"],

		scriptSrc: ["'self'", "'unsafe-inline'"],

		styleSrc: ["'self'", "'unsafe-inline'"],

		imgSrc: ["'self'", "data:"],
		},
	})
);

//* Middleware pour analyser les corps de requêtes JSON
app.use(express.json());

//* Définir les routes
import userRoutes from "./router/user/index.js";
import resourceRoutes from "./router/resource/index.js";
import eventRoutes from "./router/events/index.js";
import notificationRoutes from "./router/notifications/index.js";

app.use("/api/v1", userRoutes);
app.use("/api/v1", resourceRoutes);
app.use("/api/v1", eventRoutes);
app.use("/api/v1", notificationRoutes);

export default app;
