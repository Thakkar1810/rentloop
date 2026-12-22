require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User, Item } = require("./models");

const img = id => `https://images.unsplash.com/photo-${id}?w=800&q=80&auto=format&fit=crop`;
const ITEMS = [
  ["Canon EOS Camera","Electronics",499,5000,"Anand",4.9,132,"Priya P.","1516035069371-29a1b244cc32","Perfect for college fests, weddings and trips. Includes lens, battery, charger and memory card."],
  ["Apple MacBook Air M1","Electronics",699,10000,"Ahmedabad",4.8,98,"Rahul S.","1517336714731-489689fd1ca8","Fast and light laptop for projects, coding and presentations."],
  ["3-Seater Fabric Sofa","Furniture",349,3000,"Vadodara",4.7,64,"Sneha D.","1555041469-a586c61ea9bc","Comfortable sofa for PG, flat or office. Free delivery and pickup."],
  ["Mountain Cycle","Vehicles",199,2000,"Anand",4.8,210,"Meet D.","1485965120184-e220f721d03e","21-gear mountain cycle with helmet and lock."],
  ["Royal Enfield Classic 350","Vehicles",1499,10000,"Ahmedabad",5.0,87,"Arjun K.","1558981403-c5f9899a28bc","Well-maintained bike for weekend trips. Helmet included."],
  ["43-inch 4K Smart TV","Appliances",399,6000,"Surat",4.8,76,"Kavita M.","1593359677879-a4bb92f829d1","Netflix, YouTube and Prime ready. Free installation."],
  ["DJI Camera Drone","Electronics",999,15000,"Ahmedabad",4.9,54,"Dev P.","1473968512647-3e447244af8f","4K aerial video for events and reels."],
  ["4-Person Camping Tent","Adventure",299,2500,"Rajkot",4.7,143,"Nisha R.","1504280390367-361c6d9f38f4","Waterproof tent for 4 people with mats and light."],
  ["Acoustic Guitar","Music & Gaming",149,1500,"Anand",4.8,91,"Yash T.","1510915361894-db8b60106cb1","Sweet-sounding guitar for practice and stage shows."],
  ["Hyundai Creta Car","Vehicles",2499,15000,"Mumbai",4.9,68,"Vikram S.","1503376780353-7e6692767b70","Comfortable family car for trips and functions. Insurance included."],
  ["PlayStation 5 Console","Music & Gaming",599,12000,"Vadodara",5.0,176,"Harsh V.","1606813907291-d86efa9b94db","PS5 with 2 controllers and 5 popular games."],
  ["Front-Load Washing Machine","Appliances",329,5000,"Anand",4.7,59,"Mona J.","1626806787461-102c1bfaaea1","7 kg fully automatic machine. Free installation and demo."],
].map(([name,category,price,deposit,city,rating,rentals,owner,image,desc]) =>
  ({ name, category, price, deposit, city, rating, rentals, owner, image: img(image), desc }));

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
