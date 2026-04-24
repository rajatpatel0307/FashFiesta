import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import cloudinaryModule from "cloudinary";

import connectDb from "./config/connection.js";
import productrouter from "./routes/productRoutes.js";
import userrouter from "./routes/userRoutes.js";
import orderrouter from "./routes/orderRoutes.js";
import paymentrouter from "./routes/paymentRoutes.js";
import HandleErrorMiddleware from "./middlewear/error.js";

// Load env
dotenv.config({ path: "./config/config.env" });

// Connect DB
connectDb();

// Cloudinary
const cloudinary = cloudinaryModule.v2;
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
});

const app = express();

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
}));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(fileUpload({
    useTempFiles: true,
}));

// Routes
app.use("/api/product", productrouter);
app.use("/api/user", userrouter);
app.use("/api/order", orderrouter);
app.use("/api/payment", paymentrouter);

// Error middleware
app.use(HandleErrorMiddleware);

// Start server
const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});