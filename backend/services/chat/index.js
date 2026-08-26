import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import router from "./routes/chat.routes.js";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();
const allowedOrigins = [
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());
const port = process.env.PORT || 8002;

app.get("/health", (req, res) => {
  res.status(200).json({
   status: "ok" ,
   message: "Chat service is running"
  });
});

app.use("/api/chat", router);


app.listen(port, "0.0.0.0", () => {
  connectDB()
  console.log(
    `🚀 Chat service is running on port ${port}`
  );
});
