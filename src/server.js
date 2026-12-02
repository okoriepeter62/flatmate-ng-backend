/**
 * Project: Flatmate NG
 * Developer: Person 1
 * Module: Server Entry Point
 * Purpose: Connects to PostgreSQL before starting the Express server.
 */

import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        // Establish database connection before accepting requests.
        await connectDatabase();

        app.listen(PORT, () => {
            console.log(`Flatmate NG API running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();