import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import { updateElectionStatusService } from "./services/electionStatusServices.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    updateElectionStatusService().catch(console.error);
    setInterval(() => {
      updateElectionStatusService().catch(console.error);
    }, 60 * 1000);
  });
};

startServer();
