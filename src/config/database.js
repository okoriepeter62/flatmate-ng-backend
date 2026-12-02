/**
 * Database Configuration
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Establishes and manages the PostgreSQL connection
 * using Sequelize.
 */

import { Sequelize } from "sequelize";
import { env } from "./env.js";

// Configure Sequelize using the available database settings.
const sequelize = env.database.url
    ? new Sequelize(env.database.url, {
        dialect: "postgres",
        logging: false,
        dialectOptions: env.isProduction
            ? {
                ssl: {
                    require: true,
                    rejectUnauthorized: false
                }
            }
            : {}
    })
    : new Sequelize(
        env.database.name,
        env.database.username,
        env.database.password,
        {
            host: env.database.host,
            port: env.database.port,
            dialect: "postgres",
            logging: false
        }
    );

// Function to test and establish the database connection.
export const connectDatabase = async () => {
    try {
        await sequelize.authenticate();

        console.log("PostgreSQL database connected successfully!");

    } catch (error) {
        console.error("Unable to connect to PostgreSQL:", error.message);

        throw error;
    }
};

// Export the Sequelize instance for use throughout the application.
export default sequelize;