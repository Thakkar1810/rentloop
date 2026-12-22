const mongoose = require("mongoose");

/* RentLoop MongoDB collections:
   users    - registered customers and admin
   items    - rental items shown on the website
   bookings - rental bookings / orders
*/

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    resetCodeHash: { type: String, default: null },
    resetCodeExpiry: { type: Date, default: null },
  },
  { timestamps: true }
);

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, min: 1 }, // rent per day in rupees
    deposit: { type: Number, required: true, min: 0 },
    city: { type: String, required: true },
    rating: { type: Number, default: 5.0, min: 0, max: 5 },
    rentals: { type: Number, default: 0 },
    owner: { type: String, default: "RentLoop Partner" },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    image: { type: String, required: true },
    desc: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    customer: { type: String, required: true },
    email: { type: String, required: true },
    items: [
      {
        itemId: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
        name: String,
        days: Number,
        start: String,
        end: String,
        rent: Number,
        deposit: Number,
      },
    ],
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Confirmed", "Delivered", "Returned", "Cancelled"],
      default: "Confirmed",
    },
  },
  { timestamps: true }
);

module.exports = {
  User: mongoose.model("User", userSchema),
  Item: mongoose.model("Item", itemSchema),
  Booking: mongoose.model("Booking", bookingSchema),
};
