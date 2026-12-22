# RentLoop – Smart Rental Marketplace

**Don't Buy It. Rent It. Loop It.**

RentLoop is a smart rental marketplace where people can rent electronics, furniture, vehicles, appliances, adventure gear and music/gaming items by the day, week or month — instead of buying them. Item owners earn money from their idle items.

 **Live Website:** https://thakkar1810.github.io/rentloop/

 **Made by:** Maitri Thakkar — TY BCA, CVM University, Anand, Gujarat

---

## Features

### For Renters
- **Smart Search** — search by item name, category and city (Anand, Ahmedabad, Vadodara, Surat, Rajkot, Mumbai)
- **Category Filters** — Electronics, Furniture, Vehicles, Appliances, Adventure, Music & Gaming
- ↕ **Sorting** — by popularity, price (low→high / high→low) and rating
- **Wishlist** — save favourite items (saved in browser)
- **Date Booking** — choose start & end date, price is calculated automatically
- **Clear Bill** — rent + delivery (FREE above ₹1,000) + refundable deposit, no hidden charges
- **My Bookings Cart** — add many items, remove items, checkout with a Booking ID
- **Login** — simple and friendly login experience

### For Item Owners
- **Earnings Calculator** — slide and see monthly earning
- **List Your Item** — publish an item in seconds; it appears in Explore instantly

### Design
- Blue + Cyan professional theme
- Fully responsive — works on phone, tablet and laptop
- User-friendly — simple English, big buttons, clear prices in ₹

## Professional Features (Latest Upgrade)
- **Dark Mode / Light Mode** toggle, saved automatically for the next visit
- **Sign Up** with validation and password strength meter
- **Login** with remember-me and show/hide password
- **Forgot Password** with a reset-code flow
- **Admin Login and Dashboard** - manage items, see registered users and bookings
  - Demo admin email: `admin@rentloop.in`
  - Demo admin password: `Admin@123`
- **RentLoop Smart Match (unique feature)** - choose purpose, budget and days; it recommends the best item and estimates your saving vs buying
- **Order History** saved for every logged-in user
- Clean professional interface with **no emojis**

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6) |
| Storage | Browser `localStorage` (wishlist & bookings) |
| Hosting | GitHub Pages |
| Images | Unsplash |

> **Future scope:** Node.js + Express backend with MongoDB database, online payment (UPI/Razorpay), OTP login and real-time availability. Full plan is in [PROJECT_REPORT.md](PROJECT_REPORT.md).

## Project Structure

```
rentloop/
├── index.html # Main page – hero, categories, products, booking, FAQ
├── css/
│ └── style.css # Complete blue/cyan theme + responsive design
├── js/
│ └── app.js # Products data, search, filters, wishlist, cart, booking
├── README.md # This file
└── PROJECT_REPORT.md # College project report (abstract, modules, database design)
```

## How to Run

1. Download or clone this repository:
 ```bash
 git clone https://github.com/Thakkar1810/rentloop.git
 ```
2. Open `index.html` in any browser. That's it — no installation needed.

## College Viva Points

- **Problem:** People buy costly items (camera, sofa, bike) for short use, and owners' items stay idle at home.
- **Solution:** One marketplace to rent anything, with verified owners, refundable deposit and doorstep delivery.
- **Key logic:** date-wise price calculation, category/search/city filtering, sorting, wishlist & cart with `localStorage`.

---

© 2026 RentLoop · Made with in Gujarat, India
