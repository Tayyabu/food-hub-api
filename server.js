import { config } from "dotenv";
import express, { json, urlencoded } from "express";
import mongoose from "mongoose";
import connectDB from "./config/dbConn.js";
const app = express();
const PORT = process.env.PORT || 3000;
import cors from "cors";
import cookieParser from "cookie-parser";
import { logger } from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import corsOptions from "./config/corsOptions.js";
import { join } from "path";
import verifyJWT from "./middleware/verifyJWT.js";
import { __dirname } from "./config/__dirname.js";
import registerRouter from "./routes/register.js";
import authRouter from "./routes/auth.js";
import productsRouter from "./routes/products.js";
import categoriesRouter from "./routes/categories.js";
import itemsRouter from "./routes/items.js";
import refrehRouter from "./routes/refresh.js";
import orderRouter from "./routes/orders.js";
import userRouter from "./routes/users.js";
import profileRouter from "./routes/profile.js";
import restaurantRouter from "./routes/restaurant.js";
config();

connectDB();

app.use(json());
app.use(urlencoded({ extended: true }));
app.use(express.static(join(__dirname, "public")));
app.use(logger);

app.use(cors(corsOptions));
app.use(cookieParser());

app.get("/set-cookie", (req, res) => {
  res.cookie("private-name", "JohnDoe", {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    maxAge: 3600000,
  }); // Sets a session cookie
  res.cookie("test", "Express is working");
  res.send("Cookie has been set");
});

app.use("/api/register", registerRouter);
app.use("/api/auth", authRouter);
app.use("/api/refresh", refrehRouter);
app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/restaurants", restaurantRouter);
app.use(verifyJWT);
app.use("/api/orders", orderRouter);
app.use("/api/users", userRouter);
app.use("/api/items", itemsRouter);
app.use("/api/profile", profileRouter);

app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot find ${req.originalUrl} on this server`
  });
});


app.use(errorHandler);
mongoose.connection.once("open", () => {
  console.log("Connected to MongoDB");

  app.listen(PORT, () => console.log(`Listening on port ${PORT}...`));
});
