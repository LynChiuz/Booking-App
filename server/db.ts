import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "@shared/schema";

// Cấu hình WebSocket cho Neon serverless
neonConfig.webSocketConstructor = ws;

// Pool với connection string fix cứng
export const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_GSw6uW9qOEsn@ep-winter-frost-acsu8qum-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});

// Khởi tạo Drizzle ORM
export const db = drizzle(pool, { schema });
