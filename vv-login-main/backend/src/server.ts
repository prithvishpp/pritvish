import express from "express";
import mongoose from "mongoose";
import { setServers } from "node:dns";
import authRoutes from "./routes/auth";

const app = express();
const port = Number(process.env.API_PORT) || 3001;
const dnsServers = process.env.DNS_SERVERS?.split(",").map((server) => server.trim()).filter(Boolean);

if (dnsServers?.length) setServers(dnsServers);

app.use(express.json());
app.use("/api", authRoutes);

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI is missing. Add it to the repository root .env file.");
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB Atlas");
  app.listen(port, () => {
    console.log(`VV Login API is running at http://localhost:${port}`);
  });
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("Could not connect to MongoDB:", message);
  process.exit(1);
}