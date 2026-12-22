# RentLoop – Smart Rental Marketplace
### College Project Report

**Student:** Maitri Thakkar
**Course:** TY BCA, CVM University, Anand, Gujarat

---

## 1. Abstract
RentLoop is a web-based Smart Rental Marketplace. Many people buy expensive items like cameras, furniture and vehicles for very short use, which wastes money. At the same time, many owners have idle items at home that earn nothing. RentLoop connects both sides: renters get items at a small daily rent with a refundable deposit and doorstep delivery, and owners earn monthly income from their idle items.

## 2. Problem Statement
- Buying is costly for short-term needs (college fest camera, PG furniture, weekend bike trip).
- No trusted local platform with verified owners, clear pricing and deposit safety.
- Idle items at home give zero income to owners.

## 3. Objectives
1. Provide one platform to rent items across 6 categories.
2. Make booking simple: search → choose dates → clear bill → confirm.
3. Build trust with verified owners, ratings and 100% refundable deposit.
4. Help owners earn from idle items with an easy listing form and earnings calculator.

## 4. Modules
| Module | Description |
|---|---|
| Home / Hero | Search bar (item + city), popular searches, live stats |
| Categories | 6 categories with item counts, click to filter |
| Explore Items | Product cards with picture, rating, city, owner, rent/day, deposit |
| Search, Filter & Sort | By name, category, city; sort by popularity, price, rating |
| Wishlist | Save favourite items using `localStorage` |
| Booking | Date selection, automatic day & price calculation, bill with delivery + deposit |
| My Bookings (Cart) | Multiple bookings, remove item, checkout with Booking ID |
| List Your Item | Owner form; new item appears in Explore instantly |
| Earnings Calculator | Slider showing expected monthly earning |
| Reviews & FAQ | Trust building and common questions |
| Login / Sign Up | Account creation with validation, password strength meter, remember-me login |
| Forgot Password | Reset-code based password recovery flow |
| Admin Dashboard | Admin-only panel: item management, registered users, bookings and booking value |
| Smart Match | Unique recommendation feature: purpose + budget + days gives the best rental and saving estimate |
| Dark / Light Mode | Theme toggle saved in the browser for the next visit |

## 5. Technology Used
- **Frontend:** HTML5, CSS3, JavaScript (ES6)
- **Storage:** Browser `localStorage`
- **Hosting:** GitHub Pages
- **Version Control:** Git & GitHub

## 6. Database Design (for Full-Stack Version)
Planned MongoDB collections:

**users** — `_id, name, email, passwordHash, phone, city, role (renter/owner), isVerified`
**items** — `_id, ownerId, name, category, description, image, rentPerDay, deposit, city, rating, isAvailable`
**bookings** — `_id, itemId, renterId, startDate, endDate, totalDays, rentAmount, deliveryCharge, deposit, status (booked/delivered/returned/cancelled)`
**payments** — `_id, bookingId, amount, method (UPI/card), status, depositRefundStatus`
**reviews** — `_id, itemId, userId, rating, comment`

**Booking flow:** Search → Select item → Choose dates → Bill generated → Payment → Delivery → Return → Deposit refund.

## 7. Advantages
- Saves money for renters; creates income for owners.
- Eco-friendly: one item is used by many people (sharing economy).
- Fully responsive and user-friendly with simple English.

## 8. Future Scope
- Node.js + Express + MongoDB backend with REST APIs
- OTP login and ID verification
- Online payment with UPI / Razorpay and automatic deposit refund
- Real-time availability calendar and owner dashboard
- Mobile app (React Native)

## 9. Conclusion
RentLoop shows how a simple, well-designed web application can solve a real daily-life problem. It is practical, user-friendly and ready to grow into a full-stack product.
