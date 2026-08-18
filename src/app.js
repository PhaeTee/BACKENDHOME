import express from "express";
import userRoute from "./routes/UserRoute.js";
import { swaggerDocs } from "./docs/swagger.js";
import { authRoute } from "./routes/authRoute.js";
import { logger } from "./middlewares/logger.js";

export const app = express();
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(logger)
app.use("/users", userRoute);
app.use("/auth", authRoute)

swaggerDocs(app);
