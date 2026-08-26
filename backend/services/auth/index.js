import express from 'express';
import cors from 'cors';
import cookieParser from "cookie-parser";
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import router from './routes/auth.route.js';

dotenv.config();

const app = express();


app.use(cookieParser());
app.set("trust proxy", 1);

const PORT = process.env.PORT || 8001;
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
app.use(express.urlencoded({ extended: true }));


app.get('/', (req, res) => {
  res.status(200).json({ message: 'Hello from Auth Service' });
});

app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "ok",
    message: "Auth service is running"
  });
});

app.use("/api/auth", router);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Auth service is running on port ${PORT}`);
  connectDB();
});
