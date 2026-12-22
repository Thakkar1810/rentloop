require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { User, Item, Booking } = require("./models");
const { ITEMS } = require("./seed-data");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "rentloop-dev-secret-change-me";

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

/* ---------- MongoDB connection ---------- */
let dbConnected = false;
async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI is not set. Add it in .env (local) or in Render Environment settings.");
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: "rentloop" });
    dbConnected = true;
    console.log("MongoDB connected: rentloop database");
    // Auto-seed for easy college demo deployment: first run fills items + admin.
    if ((await Item.countDocuments()) === 0) {
      await Item.insertMany(ITEMS);
      console.log(`Auto-seed: ${ITEMS.length} items added.`);
    }
    if (!(await User.findOne({ email: "admin@rentloop.in" }))) {
      await User.create({
        name: "RentLoop Admin", email: "admin@rentloop.in", phone: "",
        passwordHash: await bcrypt.hash("Admin@123", 10), role: "admin",
      });
      console.log("Auto-seed: admin user created.");
    }
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
  }
}
connectDB();

function requireDB(req, res, next) {
  if (!dbConnected) {
    return res.status(503).json({ message: "Database is not connected yet. Please set MONGODB_URI." });
  }
  next();
}

/* ---------- Auth helpers ---------- */
function makeToken(user) {
  return jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
}
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "Please login first." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Login expired. Please login again." });
  }
}
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin access only." });
  next();
}
const hashCode = code => crypto.createHash("sha256").update(String(code)).digest("hex");

/* ---------- Health ---------- */
app.get("/", (req, res) =>
  res.json({ app: "RentLoop Backend API", status: "running", database: dbConnected ? "connected" : "not connected" })
);
app.get("/api/health", (req, res) =>
  res.json({ ok: true, database: dbConnected ? "connected" : "not connected" })
);

/* ---------- Auth: Sign Up / Login / Forgot Password ---------- */
app.post("/api/auth/signup", requireDB, async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
    if (phone && !/^\d{10}$/.test(phone)) return res.status(400).json({ message: "Mobile number must be exactly 10 digits." });
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "This email is already registered. Please login." });
    const user = await User.create({
      name, email: email.toLowerCase(), phone: phone || "",
      passwordHash: await bcrypt.hash(password, 10), role: "user",
    });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post("/api/auth/login", requireDB, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
      return res.status(401).json({ message: "Wrong email or password." });
    }
    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post("/api/auth/forgot-password", requireDB, async (req, res) => {
  try {
    const user = await User.findOne({ email: (req.body.email || "").toLowerCase() });
    if (!user) return res.status(404).json({ message: "No account found with this email." });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    user.resetCodeHash = hashCode(code);
    user.resetCodeExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    // College demo: code is returned so the flow can be shown without an email server.
    // In production, send this code by email and do not return it in the response.
    res.json({ message: "Reset code generated.", demoResetCode: code });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post("/api/auth/reset-password", requireDB, async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!newPassword || newPassword.length < 8)
      return res.status(400).json({ message: "New password must be at least 8 characters." });
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || user.resetCodeHash !== hashCode(code) || user.resetCodeExpiry < new Date()) {
      return res.status(400).json({ message: "Wrong or expired reset code." });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetCodeHash = null; user.resetCodeExpiry = null;
    await user.save();
    res.json({ message: "Password reset successful. Please login." });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* ---------- Items ---------- */
app.get("/api/items", requireDB, async (req, res) => {
  const filter = { isAvailable: true };
  if (req.query.category && req.query.category !== "All") filter.category = req.query.category;
  if (req.query.city) filter.city = req.query.city;
  if (req.query.search) filter.name = { $regex: req.query.search, $options: "i" };
  const items = await Item.find(filter).sort({ rentals: -1 });
  res.json(items);
});

app.post("/api/items", requireDB, auth, async (req, res) => {
  try {
    const item = await Item.create({ ...req.body, owner: req.user.email, ownerId: req.user.id });
    res.status(201).json(item);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

app.delete("/api/items/:id", requireDB, auth, adminOnly, async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  res.json({ message: "Item removed." });
});

/* ---------- Bookings ---------- */
app.post("/api/bookings", requireDB, auth, async (req, res) => {
  try {
    const { items } = req.body; // [{ itemId, days, start, end }]
    if (!items || !items.length) return res.status(400).json({ message: "No items in booking." });
    let total = 0, rentTotal = 0;
    const bookingItems = [];
    for (const line of items) {
      const item = await Item.findById(line.itemId);
      if (!item) return res.status(404).json({ message: "One item was not found." });
      const rent = item.price * line.days;
      rentTotal += rent; total += rent + item.deposit;
      bookingItems.push({ itemId: item._id, name: item.name, days: line.days, start: line.start, end: line.end, rent, deposit: item.deposit });
      item.rentals += 1; await item.save();
    }
    total += rentTotal >= 1000 ? 0 : 99; // delivery
    const user = await User.findById(req.user.id);
    const booking = await Booking.create({
      bookingId: "RL" + Date.now().toString().slice(-6),
      userId: user._id, customer: user.name, email: user.email,
      items: bookingItems, total, status: "Confirmed",
    });
    res.status(201).json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get("/api/bookings/my", requireDB, auth, async (req, res) => {
  const bookings = await Booking.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(bookings);
});

/* ---------- Admin ---------- */
app.get("/api/admin/stats", requireDB, auth, adminOnly, async (req, res) => {
  const [items, users, bookings] = await Promise.all([Item.countDocuments(), User.countDocuments(), Booking.find()]);
  res.json({
    items, users, bookings: bookings.length,
    bookingValue: bookings.reduce((s, b) => s + b.total, 0),
  });
});
app.get("/api/admin/users", requireDB, auth, adminOnly, async (req, res) => {
  const users = await User.find().select("name email phone role createdAt").sort({ createdAt: -1 });
  res.json(users);
});
app.get("/api/admin/bookings", requireDB, auth, adminOnly, async (req, res) => {
  const bookings = await Booking.find().sort({ createdAt: -1 });
  res.json(bookings);
});

app.listen(PORT, () => console.log(`RentLoop backend running on port ${PORT}`));
