import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import electionRoutes from "./routes/electionRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import supporterRoutes from "./routes/supporterRoutes.js";
import votingRoutes from "./routes/voteRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import electionCategoryRoutes from "./routes/electionCategoryRoutes.js";
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/students", studentRoutes);
app.use("/api/v1", votingRoutes);
app.use("/api/v1/elections", electionRoutes);
app.use("/api/v1", candidateRoutes);
app.use("/api/v1", supporterRoutes);

app.use("/api/v1", announcementRoutes);
app.use("/api/v1/teachers", teacherRoutes);
app.use("/api/v1/elections", electionCategoryRoutes);
export default app;
