import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware.js";

import authRoutes from "./routes/auth.routes.js";
import productsRoutes from "./routes/products.routes.js";
import categoriesRoutes from "./routes/categories.routes.js";
import reviewsRoutes from "./routes/reviews.routes.js";
import couponRoutes from "./routes/coupon.routes.js";
import siteConfigRoutes from "./routes/siteConfig.routes.js";
import ordersRoutes from "./routes/orders.routes.js";

export const app = express();

app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/coupon", couponRoutes);
app.use("/api/site-config", siteConfigRoutes);
app.use("/api/orders", ordersRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
