import express from "express";
import userRoute from "./routes/UserRoute.js";
import { swaggerDocs } from "./docs/swagger.js";

export const app = express();
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use("/users", userRoute);

swaggerDocs(app);
