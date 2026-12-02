/**
 * Sequelize CLI Database Configuration
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Provides database credentials to Sequelize CLI.
 */

require("dotenv").config();

const databaseConfig = {
    dialect: "postgres",
    logging: false
};

module.exports = {
    development: {
        ...databaseConfig,
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    },

    production: {
        ...databaseConfig,
        use_env_variable: "DATABASE_URL",
        dialectOptions: process.env.DB_SSL === "true"
            ? {
                ssl: {
                    require: true,
                    rejectUnauthorized: false
                }
            }
            : {}
    }
};