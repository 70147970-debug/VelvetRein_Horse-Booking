const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;
const BOOKINGS_FILE = path.join(__dirname, "bookings.json");

// Middleware
app.use(cors());
app.use(express.json());

// Ensure bookings file exists
if (!fs.existsSync(BOOKINGS_FILE)) {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2));
}

// Helper: read bookings
const readBookings = () => {
  const data = fs.readFileSync(BOOKINGS_FILE, "utf-8");
  return JSON.parse(data);
};

// Helper: write bookings
const writeBookings = (bookings) => {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));
};

// POST /api/bookings — Save a new booking
app.post("/api/bookings", (req, res) => {
  try {
    const { horse, date, time, location, name, email, phone } = req.body;

    // Basic validation
    if (!horse || !date || !time || !location || !name || !email || !phone) {
      return res.status(400).json({ error: "All fields are required." });
    }

    const bookings = readBookings();

    const newBooking = {
      id: Date.now(),
      horse,
      date,
      time,
      location,
      name,
      email,
      phone,
      createdAt: new Date().toISOString(),
    };

    bookings.push(newBooking);
    writeBookings(bookings);

    console.log(`✅ Booking saved: ${name} — ${horse} on ${date} at ${time}`);

    return res.status(201).json({
      success: true,
      message: "Booking confirmed!",
      booking: newBooking,
    });
  } catch (err) {
    console.error("Error saving booking:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

// GET /api/bookings — Retrieve all bookings
app.get("/api/bookings", (req, res) => {
  try {
    const bookings = readBookings();
    return res.json(bookings);
  } catch (err) {
    console.error("Error reading bookings:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "VelvetRein backend is running 🐴" });
});

app.listen(PORT, () => {
  console.log(`\n🐴 VelvetRein Backend running at http://localhost:${PORT}`);
  console.log(`📋 Bookings stored in: ${BOOKINGS_FILE}\n`);
});
