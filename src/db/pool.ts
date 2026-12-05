import mysql, { Pool } from 'mysql2'
import dotenv from 'dotenv'

dotenv.config()

export const pool: Pool = mysql.createPool({
  connectionLimit: 10,
  host: process.env.DBHOST!,
  user: process.env.DBUSER!,
  password: process.env.DBPASSWORD!,
  database: process.env.DBNAME!,
})
