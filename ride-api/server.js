import cors from "cors";
import express from "express";
import mysql from "mysql2/promise";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" })); // routes can be large

//help from stackoverflow to see what information would be useful
const pool = mysql.createPool({
  host: "localhost",
  user: "cycleapp",
  password: "CycleApp123!",
  database: "cycle_mate",
  waitForConnections: true,
  connectionLimit: 10,
});


// 🔹 Convert ISO string to MySQL DATETIME format
function toMySQLDateTime(isoString) {
  return new Date(isoString)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

app.post("/rides", async (req, res) => {
  try {
    const { started_at, duration_s, distance_miles, avg_speed_mph, route } = req.body;

    const mysqlStartedAt = toMySQLDateTime(started_at);

    const [result] = await pool.execute(
      `INSERT INTO rides 
       (started_at, duration_s, distance_miles, avg_speed_mph)
       VALUES (?, ?, ?, ?)`,
      [
        mysqlStartedAt,
        duration_s,
        distance_miles,
        avg_speed_mph,
      ]
    );

    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    console.error("POST /rides error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/rides", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM rides ORDER BY id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /rides error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Listen on all interfaces so phone can connect
app.listen(3000, "0.0.0.0", () => {
  console.log("API running on port 3000");
});
