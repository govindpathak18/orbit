import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import router from "./routes/agent.route.js";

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
const port = process.env.PORT || 8003;

app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "ok",
    message: "Agent service is running"
  });
});

app.use("/api/agent", router);

// global error
app.use((err, req, res, next) => {
  console.error(err);

  // errors bubbling up from internal axios calls (e.g. chat service)
  // carry the real status/body under `response`, not top-level.
  if (err.response) {
    return res
      .status(err.response.status || 500)
      .json(err.response.data ?? { success: false, message: err.message });
  }

  return res
    .status(err.status || 500)
    .json({
      success: false,
      message: err.message || "Internal Server Error"
    });

});

app.listen(port, "0.0.0.0", () => {
  connectDB()
  console.log(`🚀 Agent service is running on port ${port}`);
});
