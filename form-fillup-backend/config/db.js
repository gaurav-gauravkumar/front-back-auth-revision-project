// backend/config/db.js
import mysql from "mysql2";
import dotenv from "dotenv";
dotenv.config();

export const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "root",
  database: process.env.DB_NAME || "form_app",
  multipleStatements: true,
});

export const initDb = () =>
  new Promise((resolve, reject) => {
    db.connect((err) => {
      if (err) return reject(err);
      console.log("✅ Connected to MySQL");
      // create DB (if not exists) and tables
      const createDbAndTables = `
      CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;
      USE \`${process.env.DB_NAME}\`;
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS form_entries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        country VARCHAR(100),
        gender VARCHAR(20),
        hobbies TEXT,
        user_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`;
      db.query(createDbAndTables, (err2) => {
        if (err2) return reject(err2);
        resolve();
      });
    });
  });
