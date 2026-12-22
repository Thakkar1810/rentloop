require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User, Item } = require("./models");
const { ITEMS } = require("./seed-data");

async function seed() {
  if (!process.env.MONGODB_URI) { console.error("Set MONGODB_URI in backend/.env first."); process.exit(1); }
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "rentloop" });
  await Item.deleteMany({});
  await Item.insertMany(ITEMS);
  const adminEmail = "admin@rentloop.in";
  if (!(await User.findOne({ email: adminEmail }))) {
    await User.create({
      name: "RentLoop Admin", email: adminEmail, phone: "",
      passwordHash: await bcrypt.hash("Admin@123", 10), role: "admin",
    });
    console.log("Admin created:", adminEmail);
  }
  console.log(`Seed done: ${ITEMS.length} items in rentloop database.`);
  await mongoose.disconnect();
}
seed().catch(err => { console.error(err); process.exit(1); });
