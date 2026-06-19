import http from 'http';
import app from './app';
import { connectDB } from './database/connection';
import { startStalenessJob } from './jobs/stalenessJob';
import dotenv from 'dotenv';
dotenv.config();

const PORT = process.env.PORT || 4000;

const start = async (): Promise<void> => {
  await connectDB();
  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`🚀 LeadFlow Backend — http://localhost:${PORT}`);
  });
  startStalenessJob();
};

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
