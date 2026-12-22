/* RentLoop – Smart Rental Marketplace
   Frontend logic: products, search, filters, wishlist, booking cart.
   Data is saved in browser localStorage, so it works without a backend.
   For a full-stack version, replace PRODUCTS + localStorage with API calls
   (Node.js + Express + MongoDB) – see PROJECT_REPORT.md. */

const img = id => `https://images.unsplash.com/photo-${id}?w=800&q=80&auto=format&fit=crop`;

const CATEGORIES = [
  { name: "All", emoji: "🌐" },
  { name: "Electronics", emoji: "📷" },
  { name: "Furniture", emoji: "🛋️" },
  { name: "Vehicles", emoji: "🏍️" },
  { name: "Appliances", emoji: "🧺" },
  { name: "Adventure", emoji: "⛺" },
  { name: "Music & Gaming", emoji: "🎸" },
];

let PRODUCTS = [
  { id:1, name:"Canon EOS Camera", category:"Electronics", price:499, deposit:5000, city:"Anand", rating:4.9, rentals:132, owner:"Priya P.", image:img("1516035069371-29a1b244cc32"), desc:"Perfect for college fests, weddings and trips. Includes 18-55mm lens, battery, charger and memory card." },
  { id:2, name:"Apple MacBook Air M1", category:"Electronics", price:699, deposit:10000, city:"Ahmedabad", rating:4.8, rentals:98, owner:"Rahul S.", image:img("1517336714731-489689fd1ca8"), desc:"Fast and light laptop for projects, coding and presentations. Charger and laptop bag included." },
  { id:3, name:"3-Seater Fabric Sofa", category:"Furniture", price:349, deposit:3000, city:"Vadodara", rating:4.7, rentals:64, owner:"Sneha D.", image:img("1555041469-a586c61ea9bc"), desc:"Comfortable sofa for PG, flat or office. Free delivery and pickup within the city." },
  { id:4, name:"Mountain Cycle", category:"Vehicles", price:199, deposit:2000, city:"Anand", rating:4.8, rentals:210, owner:"Meet D.", image:img("1485965120184-e220f721d03e"), desc:"21-gear mountain cycle with helmet and lock. Best for morning rides and campus travel." },
  { id:5, name:"Royal Enfield Classic 350", category:"Vehicles", price:1499, deposit:10000, city:"Ahmedabad", rating:5.0, rentals:87, owner:"Arjun K.", image:img("1558981403-c5f9899a28bc"), desc:"Well-maintained bike for weekend trips. Helmet included. Driving licence required." },
  { id:6, name:"43-inch 4K Smart TV", category:"Appliances", price:399, deposit:6000, city:"Surat", rating:4.8, rentals:76, owner:"Kavita M.", image:img("1593359677879-a4bb92f829d1"), desc:"Netflix, YouTube and Prime ready. Free wall-mount installation at your home." },
  { id:7, name:"DJI Camera Drone", category:"Electronics", price:999, deposit:15000, city:"Ahmedabad", rating:4.9, rentals:54, owner:"Dev P.", image:img("1473968512647-3e447244af8f"), desc:"4K aerial video for events and reels. Extra battery and carry case included." },
  { id:8, name:"4-Person Camping Tent", category:"Adventure", price:299, deposit:2500, city:"Rajkot", rating:4.7, rentals:143, owner:"Nisha R.", image:img("1504280390367-361c6d9f38f4"), desc:"Waterproof tent for 4 people. Sleeping mats and camping light included free." },
  { id:9, name:"Acoustic Guitar", category:"Music & Gaming", price:149, deposit:1500, city:"Anand", rating:4.8, rentals:91, owner:"Yash T.", image:img("1510915361894-db8b60106cb1"), desc:"Sweet-sounding guitar for practice and stage shows. Bag, tuner and picks included." },
  { id:10, name:"Hyundai Creta Car", category:"Vehicles", price:2499, deposit:15000, city:"Mumbai", rating:4.9, rentals:68, owner:"Vikram S.", image:img("1503376780353-7e6692767b70"), desc:"Comfortable family car for trips and functions. Insurance included. Licence required." },
  { id:11, name:"PlayStation 5 Console", category:"Music & Gaming", price:599, deposit:12000, city:"Vadodara", rating:5.0, rentals:176, owner:"Harsh V.", image:img("1606813907291-d86efa9b94db"), desc:"PS5 with 2 controllers and 5 popular games. Perfect for weekend gaming with friends." },
  { id:12, name:"Front-Load Washing Machine", category:"Appliances", price:329, deposit:5000, city:"Anand", rating:4.7, rentals:59, owner:"Mona J.", image:img("1626806787461-102c1bfaaea1"), desc:"7 kg fully automatic machine. Free installation and demo at your home." },
];

/* ---------- State ---------- */
let activeCategory = "All";
let searchText = "";
let activeCity = "";
let sortBy = "popular";
let wishlist = JSON.parse(localStorage.getItem("rentloop_wishlist") || "[]");
let cart = JSON.parse(localStorage.getItem("rentloop_cart") || "[]");
let currentProduct = null;

const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3200);
}
function save() {
  localStorage.setItem("rentloop_wishlist", JSON.stringify(wishlist));
  localStorage.setItem("rentloop_cart", JSON.stringify(cart));
  $("wishCount").textContent = wishlist.length;
  $("cartCount").textContent = cart.length;
}

/* ---------- Categories + filters ---------- */
function renderCategories() {
  $("categoryGrid").innerHTML = CATEGORIES.slice(1).map(c => {
    const count = PRODUCTS.filter(p => p.category === c.name).length;
    return `<button class="category ${activeCategory === c.name ? "active" : ""}" data-cat="${c.name}">
      <span class="emoji">${c.emoji}</span>${c.name}<small>${count} items</small></button>`;
  }).join("");
  $("filterPills").innerHTML = CATEGORIES.map(c =>
    `<button class="${activeCategory === c.name ? "active" : ""}" data-cat="${c.name}">${c.emoji} ${c.name}</button>`
  ).join("");
  document.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => {
    activeCategory = b.dataset.cat;
    renderCategories(); renderProducts();
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
  });
}

/* ---------- Products ---------- */
function visibleProducts() {
  let list = PRODUCTS.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (!activeCity || p.city === activeCity) &&
    (p.name + " " + p.category + " " + p.city).toLowerCase().includes(searchText.toLowerCase())
  );
  if (sortBy === "low") list.sort((a, b) => a.price - b.price);
  else if (sortBy === "high") list.sort((a, b) => b.price - a.price);
  else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
  else list.sort((a, b) => b.rentals - a.rentals);
  return list;
}

function renderProducts() {
  const list = visibleProducts();
  $("resultCount").textContent = `${list.length} item${list.length === 1 ? "" : "s"} found` +
    (activeCity ? ` in ${activeCity}` : "") + (searchText ? ` for “${searchText}”` : "");
  $("emptyState").hidden = list.length > 0;
  $("productGrid").innerHTML = list.map(p => `
    <article class="product">
      <div class="img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="tag">${p.category}</span>
        <button class="heart" data-wish="${p.id}" aria-label="Save to wishlist">${wishlist.includes(p.id) ? "❤️" : "🤍"}</button>
      </div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p class="meta">⭐ ${p.rating} (${p.rentals} rentals) · 📍 ${p.city}<br>Owner: ${p.owner} ✓ Verified</p>
        <div class="product-foot">
          <div><span class="price">${money(p.price)}<small>/day</small></span>
          <span class="deposit">Deposit ${money(p.deposit)} refundable</span></div>
          <button class="btn btn-primary" data-book="${p.id}">Rent Now</button>
        </div>
      </div>
    </article>`).join("");

  document.querySelectorAll("[data-wish]").forEach(b => b.onclick = () => toggleWish(+b.dataset.wish));
  document.querySelectorAll("[data-book]").forEach(b => b.onclick = () => openProduct(+b.dataset.book));
  $("statItems").textContent = PRODUCTS.length + "+";
}

function toggleWish(id) {
  if (wishlist.includes(id)) { wishlist = wishlist.filter(x => x !== id); toast("Removed from wishlist 🤍"); }
  else { wishlist.push(id); toast("Saved to wishlist ❤️"); }
  save(); renderProducts();
}

/* ---------- Booking modal ---------- */
function rentalDays() {
  const s = $("mStart").value, e = $("mEnd").value;
  if (!s || !e) return 0;
  return Math.round((new Date(e) - new Date(s)) / 86400000) + 1;
}
function updateBill() {
  const days = rentalDays();
  if (!currentProduct) return;
  if (days < 1) { $("mBill").innerHTML = "<div>⚠️ Please choose a correct end date.</div>"; return; }
  const rent = currentProduct.price * days;
  const delivery = rent >= 1000 ? 0 : 99;
  $("mBill").innerHTML = `
    <div><span>${money(currentProduct.price)} × ${days} day${days > 1 ? "s" : ""}</span><span>${money(rent)}</span></div>
    <div><span>Delivery & pickup</span><span>${delivery === 0 ? "FREE 🎉" : money(delivery)}</span></div>
    <div><span>Refundable deposit</span><span>${money(currentProduct.deposit)}</span></div>
    <div class="total"><span>Total to pay</span><span>${money(rent + delivery + currentProduct.deposit)}</span></div>`;
}
function openProduct(id) {
  currentProduct = PRODUCTS.find(p => p.id === id);
  $("mImg").src = currentProduct.image;
  $("mImg").alt = currentProduct.name;
  $("mName").textContent = currentProduct.name;
  $("mMeta").textContent = `⭐ ${currentProduct.rating} · 📍 ${currentProduct.city} · Owner ${currentProduct.owner} ✓ Verified · ${money(currentProduct.price)}/day`;
  $("mDesc").textContent = currentProduct.desc;
  const today = new Date(), end = new Date(Date.now() + 2 * 86400000);
  $("mStart").value = today.toISOString().slice(0, 10);
  $("mStart").min = today.toISOString().slice(0, 10);
  $("mEnd").value = end.toISOString().slice(0, 10);
  $("mEnd").min = today.toISOString().slice(0, 10);
  updateBill();
  $("productModal").hidden = false;
}
$("mStart").onchange = updateBill;
$("mEnd").onchange = updateBill;

$("mBook").onclick = () => {
  const days = rentalDays();
  if (days < 1) { toast("⚠️ Please choose correct dates."); return; }
  cart.push({ id: currentProduct.id, days, start: $("mStart").value, end: $("mEnd").value });
  save();
  $("productModal").hidden = true;
  toast(`✅ ${currentProduct.name} added to My Bookings (${days} days)`);
  openCart();
};

/* ---------- Cart / checkout ---------- */
function openCart() {
  if (!cart.length) {
    $("cartItems").innerHTML = "<p class='muted'>No bookings yet. Rent something you love! 🔁</p>";
    $("cartBill").innerHTML = "";
  } else {
    let rent = 0, deposit = 0;
    $("cartItems").innerHTML = cart.map((c, i) => {
      const p = PRODUCTS.find(x => x.id === c.id);
      rent += p.price * c.days; deposit += p.deposit;
      return `<div class="cart-item"><img src="${p.image}" alt="${p.name}">
        <div><strong>${p.name}</strong><br><small>${c.start} → ${c.end} · ${c.days} days</small><br>
        <strong>${money(p.price * c.days)}</strong> + ${money(p.deposit)} deposit<br>
        <button data-remove="${i}">Remove ✕</button></div></div>`;
    }).join("");
    const delivery = rent >= 1000 ? 0 : 99;
    $("cartBill").innerHTML = `
      <div><span>Total rent</span><span>${money(rent)}</span></div>
      <div><span>Delivery & pickup</span><span>${delivery === 0 ? "FREE 🎉" : money(delivery)}</span></div>
      <div><span>Refundable deposit</span><span>${money(deposit)}</span></div>
      <div class="total"><span>Total to pay</span><span>${money(rent + delivery + deposit)}</span></div>`;
    document.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => {
      cart.splice(+b.dataset.remove, 1); save(); openCart(); toast("Booking removed.");
    });
  }
  $("cartDrawer").hidden = false;
}
$("cartBtn").onclick = openCart;
$("wishlistBtn").onclick = () => {
  if (!wishlist.length) { toast("Your wishlist is empty 🤍 Tap a heart to save an item."); return; }
  activeCategory = "All"; searchText = "";
  const names = wishlist.map(id => PRODUCTS.find(p => p.id === id)?.name).join(", ");
  toast("❤️ Wishlist: " + names);
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
};
$("checkoutBtn").onclick = () => {
  if (!cart.length) { toast("Add an item first 🧺"); return; }
  const bookingId = "RL" + Date.now().toString().slice(-6);
  cart = []; save();
  $("cartDrawer").hidden = true;
  toast(`🎉 Booking confirmed! Your Booking ID is ${bookingId}. Delivery team will call you soon.`);
};

/* ---------- Search / sort / clear ---------- */
$("searchForm").onsubmit = e => {
  e.preventDefault();
  searchText = $("searchInput").value.trim();
  activeCity = $("citySelect").value;
  renderProducts();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
};
$("searchInput").oninput = e => { searchText = e.target.value.trim(); renderProducts(); };
$("citySelect").onchange = e => { activeCity = e.target.value; renderProducts(); };
$("sortSelect").onchange = e => { sortBy = e.target.value; renderProducts(); };
document.querySelectorAll("[data-search]").forEach(b => b.onclick = () => {
  $("searchInput").value = b.dataset.search;
  searchText = b.dataset.search; renderProducts();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});
$("clearFilters").onclick = () => {
  searchText = ""; activeCity = ""; activeCategory = "All";
  $("searchInput").value = ""; $("citySelect").value = "";
  renderCategories(); renderProducts();
};

/* ---------- List your item ---------- */
$("listForm").onsubmit = e => {
  e.preventDefault();
  const categoryImages = {
    "Electronics": img("1516035069371-29a1b244cc32"), "Furniture": img("1555041469-a586c61ea9bc"),
    "Vehicles": img("1485965120184-e220f721d03e"), "Appliances": img("1593359677879-a4bb92f829d1"),
    "Adventure": img("1504280390367-361c6d9f38f4"), "Music & Gaming": img("1510915361894-db8b60106cb1"),
  };
  PRODUCTS.unshift({
    id: Date.now(), name: $("fName").value.trim(), category: $("fCategory").value,
    price: +$("fPrice").value, deposit: +$("fDeposit").value, city: $("fCity").value,
    rating: 5.0, rentals: 0, owner: "You", image: categoryImages[$("fCategory").value],
    desc: "Newly listed by you on RentLoop. Verified owner, doorstep delivery available.",
  });
  e.target.reset();
  activeCategory = "All"; searchText = "";
  renderCategories(); renderProducts();
  toast("🎉 Your item is live on RentLoop! See it in Explore.");
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
};

/* ---------- Earn calculator ---------- */
$("earnRange").oninput = e => {
  $("earnPrice").textContent = money(+e.target.value) + "/day";
  $("earnMonthly").textContent = money(+e.target.value * 15) + "/month";
};

/* ---------- Login + menu + close ---------- */
$("loginBtn").onclick = () => { $("loginModal").hidden = false; };
$("loginForm").onsubmit = e => {
  e.preventDefault();
  const name = $("loginName").value.trim().split(" ")[0];
  $("loginBtn").textContent = "Hi, " + name + " 👋";
  $("loginModal").hidden = true;
  toast(`Welcome back, ${name}! Happy renting 🔁`);
};
$("menuBtn").onclick = () => $("mainNav").classList.toggle("open");
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => {
  b.closest(".modal-backdrop,.drawer-backdrop").hidden = true;
});
document.querySelectorAll(".modal-backdrop,.drawer-backdrop").forEach(m =>
  m.addEventListener("click", e => { if (e.target === m) m.hidden = true; }));

/* ---------- Start ---------- */
save(); renderCategories(); renderProducts();
