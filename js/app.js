/* RentLoop – Smart Rental Marketplace
 Frontend logic: products, search, filters, wishlist, booking cart.
 Data is saved in browser localStorage, so it works without a backend.
 For a full-stack version, replace PRODUCTS + localStorage with API calls
 (Node.js + Express + MongoDB) – see PROJECT_REPORT.md. */

const img = id => `https://images.unsplash.com/photo-${id}?w=800&q=80&auto=format&fit=crop`;

const CATEGORIES = [
 { name: "All", mark: "" },
 { name: "Electronics", mark: "EL" },
 { name: "Furniture", mark: "FU" },
 { name: "Vehicles", mark: "VE" },
 { name: "Appliances", mark: "AP" },
 { name: "Adventure", mark: "AD" },
 { name: "Music & Gaming", mark: "MG" },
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


/* ---------- MongoDB backend connection ----------
   When RENTLOOP_API_URL is set in js/config.js, items, accounts and
   bookings come from the Node.js + MongoDB backend. When it is empty,
   the site runs in local demo mode so it never breaks. */
const API_URL = (window.RENTLOOP_API_URL || "").replace(/\/$/, "");
let apiToken = localStorage.getItem("rentloop_token") || "";
async function api(path, options = {}) {
  const res = await fetch(API_URL + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(apiToken ? { Authorization: "Bearer " + apiToken } : {}), ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Server error. Please try again.");
  return data;
}
async function loadItemsFromAPI() {
  if (!API_URL) return;
  try {
    const items = await api("/api/items");
    if (Array.isArray(items) && items.length) {
      PRODUCTS = items.map(p => ({ ...p, id: p._id }));
      renderCategories(); renderProducts();
      console.log("RentLoop: items loaded from MongoDB backend.");
    }
  } catch (err) { console.warn("RentLoop backend not reachable, using local items.", err.message); }
}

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
 <span class="cat-mark">${c.mark}</span>${c.name}<small>${count} items</small></button>`;
 }).join("");
 $("filterPills").innerHTML = CATEGORIES.map(c =>
 `<button class="${activeCategory === c.name ? "active" : ""}" data-cat="${c.name}">${c.name}</button>`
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
 <button class="heart" data-wish="${p.id}" aria-label="Save to wishlist">${wishlist.includes(p.id) ? "\u2665" : "\u2661"}</button>
 </div>
 <div class="product-body">
 <h3>${p.name}</h3>
 <p class="meta"> ${p.rating} (${p.rentals} rentals) · ${p.city}<br>Owner: ${p.owner} · Verified</p>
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
 if (wishlist.includes(id)) { wishlist = wishlist.filter(x => x !== id); toast("Removed from wishlist "); }
 else { wishlist.push(id); toast("Saved to wishlist "); }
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
 if (days < 1) { $("mBill").innerHTML = "<div> Please choose a correct end date.</div>"; return; }
 const rent = currentProduct.price * days;
 const delivery = rent >= 1000 ? 0 : 99;
 $("mBill").innerHTML = `
 <div><span>${money(currentProduct.price)} × ${days} day${days > 1 ? "s" : ""}</span><span>${money(rent)}</span></div>
 <div><span>Delivery & pickup</span><span>${delivery === 0 ? "FREE " : money(delivery)}</span></div>
 <div><span>Refundable deposit</span><span>${money(currentProduct.deposit)}</span></div>
 <div class="total"><span>Total to pay</span><span>${money(rent + delivery + currentProduct.deposit)}</span></div>`;
}
function openProduct(id) {
 currentProduct = PRODUCTS.find(p => p.id === id);
 $("mImg").src = currentProduct.image;
 $("mImg").alt = currentProduct.name;
 $("mName").textContent = currentProduct.name;
 $("mMeta").textContent = ` ${currentProduct.rating} · ${currentProduct.city} · Owner ${currentProduct.owner} Verified · ${money(currentProduct.price)}/day`;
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
 if (days < 1) { toast(" Please choose correct dates."); return; }
 cart.push({ id: currentProduct.id, days, start: $("mStart").value, end: $("mEnd").value });
 save();
 $("productModal").hidden = true;
 toast(` ${currentProduct.name} added to My Bookings (${days} days)`);
 openCart();
};

/* ---------- Cart / checkout ---------- */
function openCart() {
 if (!cart.length) {
 $("cartItems").innerHTML = "<p class='muted'>No bookings yet. Rent something you love! </p>";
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
 <div><span>Delivery & pickup</span><span>${delivery === 0 ? "FREE " : money(delivery)}</span></div>
 <div><span>Refundable deposit</span><span>${money(deposit)}</span></div>
 <div class="total"><span>Total to pay</span><span>${money(rent + delivery + deposit)}</span></div>`;
 document.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => {
 cart.splice(+b.dataset.remove, 1); save(); openCart(); toast("Booking removed.");
 });
 }
 renderOrderHistory();
 $("cartDrawer").hidden = false;
}
$("cartBtn").onclick = openCart;
$("wishlistBtn").onclick = () => {
 if (!wishlist.length) { toast("Your wishlist is empty Tap a heart to save an item."); return; }
 activeCategory = "All"; searchText = "";
 const names = wishlist.map(id => PRODUCTS.find(p => p.id === id)?.name).join(", ");
 toast(" Wishlist: " + names);
 document.getElementById("products").scrollIntoView({ behavior: "smooth" });
};
$("checkoutBtn").onclick = async () => {
 if (!cart.length) { toast("Add an item first."); return; }
 if (!session) {
   $("cartDrawer").hidden = true;
   showAuth("login"); $("loginModal").hidden = false;
   toast("Please login or sign up to complete your booking.");
   return;
 }
 if (API_URL) {
   try {
     const booking = await api("/api/bookings", { method: "POST", body: JSON.stringify({
       items: cart.map(c => ({ itemId: c.id, days: c.days, start: c.start, end: c.end })) }) });
     orders.push({ id: booking.bookingId, customer: session.name, email: session.email,
       items: booking.items.map(i => `${i.name} (${i.days} days)`).join(", "),
       total: booking.total, status: booking.status, date: new Date().toISOString().slice(0, 10) });
     saveOrders(); cart = []; save(); $("cartDrawer").hidden = true;
     toast(`Booking confirmed in MongoDB. Your Booking ID is ${booking.bookingId}.`);
   } catch (err) { toast(err.message); }
   return;
 }
 let rent = 0, deposit = 0;
 const names = cart.map(c => {
   const p = PRODUCTS.find(x => x.id === c.id);
   rent += p.price * c.days; deposit += p.deposit;
   return `${p.name} (${c.days} days)`;
 }).join(", ");
 const delivery = rent >= 1000 ? 0 : 99;
 const bookingId = "RL" + Date.now().toString().slice(-6);
 orders.push({
   id: bookingId, customer: session.name, email: session.email, items: names,
   total: rent + delivery + deposit, status: "Confirmed",
   date: new Date().toISOString().slice(0, 10),
 });
 saveOrders();
 cart = []; save();
 $("cartDrawer").hidden = true;
 toast(`Booking confirmed. Your Booking ID is ${bookingId}. Delivery team will call you soon.`);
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
 toast(" Your item is live on RentLoop! See it in Explore.");
 document.getElementById("products").scrollIntoView({ behavior: "smooth" });
};

/* ---------- Earn calculator ---------- */
$("earnRange").oninput = e => {
 $("earnPrice").textContent = money(+e.target.value) + "/day";
 $("earnMonthly").textContent = money(+e.target.value * 15) + "/month";
};

/* ---------- Theme: Dark / Light mode ---------- */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("rentloop_theme", theme);
  $("themeIcon").innerHTML = theme === "dark" ? "&#9728;" : "&#9790;";
  $("themeToggle").title = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
}
setTheme(document.documentElement.dataset.theme || "light");
$("themeToggle").onclick = () =>
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

/* ---------- Smart Match (unique feature) ---------- */
$("smartBudget").oninput = e => { $("smartBudgetLabel").textContent = money(+e.target.value); };
$("smartForm").onsubmit = e => {
  e.preventDefault();
  const category = $("smartPurpose").value;
  const budget = +$("smartBudget").value;
  const days = Math.max(1, +$("smartDays").value || 1);
  const inCategory = PRODUCTS.filter(p => p.category === category);
  const within = inCategory.filter(p => p.price <= budget);
  const pool = (within.length ? within : inCategory).sort((a, b) => b.rating - a.rating || a.price - b.price);
  const best = pool[0];
  if (!best) { $("smartResult").innerHTML = "<h3>No match found</h3><p class='muted'>Please increase your budget and try again.</p>"; return; }
  const rentTotal = best.price * days;
  const buyEstimate = best.deposit * 6; // simple buying-cost estimate for demo comparison
  const saving = Math.max(0, buyEstimate - rentTotal);
  $("smartResult").innerHTML = `
    <h3>Best match for you</h3>
    <div class="smart-card">
      <img src="${best.image}" alt="${best.name}">
      <div>
        <strong>${best.name}</strong>
        <p class="muted">&#9733; ${best.rating} · ${best.city} · Owner ${best.owner} · Verified</p>
        <p><span class="price">${money(best.price)}<small>/day</small></span></p>
        <p>For ${days} day${days > 1 ? "s" : ""}, total rent is <strong>${money(rentTotal)}</strong> + refundable deposit ${money(best.deposit)}.</p>
        <p class="saving">Estimated saving vs buying: ${money(saving)}</p>
        <button class="btn btn-primary" id="smartBook" type="button">Rent This Item</button>
      </div>
    </div>
    <div class="eco-box"><strong>Why Smart Match chose this</strong>
    <p>It matches your purpose, fits your budget${within.length ? "" : " as closely as possible"}, and has a strong rating from previous renters.</p></div>`;
  $("smartBook").onclick = () => openProduct(best.id);
};

/* ---------- Accounts: Sign Up, Login, Forgot Password, Admin ----------
   College demo note: accounts are stored in browser localStorage with a
   simple hash. In a full-stack version this moves to Node.js + MongoDB
   with bcrypt password hashing and email OTP. */
const ADMIN = { name: "RentLoop Admin", email: "admin@rentloop.in", password: "Admin@123", role: "admin" };
let users = JSON.parse(localStorage.getItem("rentloop_users") || "[]");
let orders = JSON.parse(localStorage.getItem("rentloop_orders") || "[]");
let session = JSON.parse(localStorage.getItem("rentloop_session") || "null");
let resetCode = null;

const hashPass = s => { let h = 0; for (const c of s) h = ((h << 5) - h + c.charCodeAt(0)) | 0; return "h" + h; };
function saveUsers() { localStorage.setItem("rentloop_users", JSON.stringify(users)); }
function saveOrders() { localStorage.setItem("rentloop_orders", JSON.stringify(orders)); }
function setSession(user, remember = true) {
  session = user ? { name: user.name, email: user.email, role: user.role || "user" } : null;
  if (session && remember) localStorage.setItem("rentloop_session", JSON.stringify(session));
  else localStorage.removeItem("rentloop_session");
  updateAuthHeader();
}
function updateAuthHeader() {
  $("loginBtn").textContent = session
    ? (session.role === "admin" ? "Admin Dashboard" : "Hi, " + session.name.split(" ")[0])
    : "Login / Sign Up";
}
function showAuth(view) {
  $("loginForm").hidden = view !== "login";
  $("signupForm").hidden = view !== "signup";
  $("forgotForm").hidden = view !== "forgot";
  $("tabLogin").classList.toggle("active", view === "login");
  $("tabSignup").classList.toggle("active", view === "signup");
}
$("loginBtn").onclick = () => {
  if (session && session.role === "admin") { openAdmin(); return; }
  if (session) {
    if (confirm(`You are logged in as ${session.name} (${session.email}).\n\nClick OK to logout, or Cancel to stay logged in.`)) {
      setSession(null); toast("You have been logged out. See you soon.");
    }
    return;
  }
  showAuth("login"); $("loginModal").hidden = false;
};
$("tabLogin").onclick = () => showAuth("login");
$("tabSignup").onclick = () => showAuth("signup");
$("forgotLink").onclick = () => showAuth("forgot");
$("backToLogin").onclick = () => showAuth("login");
$("fillAdmin").onclick = () => { $("loginEmail").value = ADMIN.email; $("loginPassword").value = ADMIN.password; };
document.querySelectorAll("[data-show]").forEach(b => b.onclick = () => {
  const input = $(b.dataset.show);
  input.type = input.type === "password" ? "text" : "password";
  b.textContent = input.type === "password" ? "Show" : "Hide";
});

/* Sign up with validation + password strength */
$("signupPassword").oninput = e => {
  const v = e.target.value;
  let score = 0;
  if (v.length >= 8) score++;
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  const labels = ["Very weak password", "Weak password", "Good password", "Strong password", "Excellent password"];
  const colors = ["#dc2626", "#dc2626", "#f59e0b", "#059669", "#059669"];
  $("strengthBar").style.width = (score * 25) + "%";
  $("strengthBar").style.background = colors[score];
  $("strengthText").textContent = v ? labels[score] : "Use 8+ characters with a number and a symbol for a strong password.";
};
$("signupForm").onsubmit = async e => {
  e.preventDefault();
  if (API_URL) {
    if ($("signupPassword").value !== $("signupConfirm").value) { $("signupError").textContent = "Passwords do not match. Please check again."; return; }
    try {
      const data = await api("/api/auth/signup", { method: "POST", body: JSON.stringify({
        name: $("signupName").value.trim(), email: $("signupEmail").value.trim(),
        phone: $("signupPhone").value.trim(), password: $("signupPassword").value }) });
      apiToken = data.token; localStorage.setItem("rentloop_token", apiToken);
      setSession(data.user); $("loginModal").hidden = true; e.target.reset();
      toast(`Welcome to RentLoop, ${data.user.name.split(" ")[0]}. Account saved in MongoDB.`);
    } catch (err) { $("signupError").textContent = err.message; }
    return;
  }
  const name = $("signupName").value.trim();
  const email = $("signupEmail").value.trim().toLowerCase();
  const phone = $("signupPhone").value.trim();
  const pass = $("signupPassword").value;
  const err = msg => { $("signupError").textContent = msg; };
  if (name.length < 3) return err("Please enter your full name.");
  if (!/^\d{10}$/.test(phone)) return err("Mobile number must be exactly 10 digits.");
  if (pass.length < 8) return err("Password must be at least 8 characters.");
  if (pass !== $("signupConfirm").value) return err("Passwords do not match. Please check again.");
  if (email === ADMIN.email || users.some(u => u.email === email))
    return err("This email is already registered. Please login instead.");
  const user = { name, email, phone, passHash: hashPass(pass), role: "user", joined: new Date().toISOString().slice(0, 10) };
  users.push(user); saveUsers(); setSession(user);
  $("loginModal").hidden = true; e.target.reset(); err("");
  toast(`Welcome to RentLoop, ${name.split(" ")[0]}. Your account is ready.`);
};

/* Login (user + admin) */
$("loginForm").onsubmit = async e => {
  e.preventDefault();
  if (API_URL) {
    try {
      const data = await api("/api/auth/login", { method: "POST", body: JSON.stringify({
        email: $("loginEmail").value.trim(), password: $("loginPassword").value }) });
      apiToken = data.token; localStorage.setItem("rentloop_token", apiToken);
      setSession(data.user, $("rememberMe").checked);
      $("loginModal").hidden = true; $("loginError").textContent = "";
      toast(`Welcome back, ${data.user.name.split(" ")[0]}.`);
      if (data.user.role === "admin") openAdmin();
    } catch (err) { $("loginError").textContent = err.message; }
    return;
  }
  const email = $("loginEmail").value.trim().toLowerCase();
  const pass = $("loginPassword").value;
  const remember = $("rememberMe").checked;
  if (email === ADMIN.email && pass === ADMIN.password) {
    setSession(ADMIN, remember);
    $("loginModal").hidden = true; $("loginError").textContent = "";
    toast("Welcome, Admin. Opening your dashboard.");
    openAdmin(); return;
  }
  const user = users.find(u => u.email === email && u.passHash === hashPass(pass));
  if (!user) { $("loginError").textContent = "Wrong email or password. New user? Please Sign Up first."; return; }
  setSession(user, remember);
  $("loginModal").hidden = true; $("loginError").textContent = "";
  toast(`Welcome back, ${user.name.split(" ")[0]}. Happy renting.`);
};

/* Forgot password with demo reset code */
$("forgotForm").onsubmit = async e => {
  e.preventDefault();
  if (API_URL) {
    const email = $("forgotEmail").value.trim();
    $("forgotError").textContent = ""; $("forgotSuccess").textContent = "";
    try {
      if (!resetCode) {
        const data = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
        resetCode = "sent"; $("otpBlock").hidden = false; $("forgotBtn").textContent = "Reset Password";
        $("forgotSuccess").textContent = `Demo reset code: ${data.demoResetCode}`;
      } else {
        await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({
          email, code: $("forgotOtp").value.trim(), newPassword: $("forgotNewPassword").value }) });
        resetCode = null; $("otpBlock").hidden = true; $("forgotBtn").textContent = "Send Reset Code";
        e.target.reset(); showAuth("login");
        toast("Password reset successful. Please login with your new password.");
      }
    } catch (err) { $("forgotError").textContent = err.message; }
    return;
  }
  const email = $("forgotEmail").value.trim().toLowerCase();
  const user = users.find(u => u.email === email);
  $("forgotError").textContent = ""; $("forgotSuccess").textContent = "";
  if (!resetCode) {
    if (!user) { $("forgotError").textContent = "No account found with this email. Please Sign Up first."; return; }
    resetCode = String(Math.floor(100000 + Math.random() * 900000));
    $("otpBlock").hidden = false;
    $("forgotBtn").textContent = "Reset Password";
    $("forgotSuccess").textContent = `Demo reset code for ${email}: ${resetCode} (in the full version this goes to your email).`;
    return;
  }
  if ($("forgotOtp").value.trim() !== resetCode) { $("forgotError").textContent = "Wrong reset code. Please check and try again."; return; }
  const newPass = $("forgotNewPassword").value;
  if (newPass.length < 8) { $("forgotError").textContent = "New password must be at least 8 characters."; return; }
  user.passHash = hashPass(newPass); saveUsers();
  resetCode = null; $("otpBlock").hidden = true; $("forgotBtn").textContent = "Send Reset Code";
  e.target.reset(); showAuth("login");
  toast("Password reset successful. Please login with your new password.");
};

/* Admin dashboard */
function openAdmin() {
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  $("adminStats").innerHTML = `
    <div class="admin-stat"><strong>${PRODUCTS.length}</strong><small>Total Items</small></div>
    <div class="admin-stat"><strong>${users.length}</strong><small>Registered Users</small></div>
    <div class="admin-stat"><strong>${orders.length}</strong><small>Total Bookings</small></div>
    <div class="admin-stat"><strong>${money(revenue)}</strong><small>Booking Value</small></div>`;
  $("adminOrders").innerHTML = "<tr><th>Booking ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>" +
    (orders.length ? orders.slice().reverse().map(o =>
      `<tr><td>${o.id}</td><td>${o.customer}</td><td>${o.items}</td><td>${money(o.total)}</td><td>${o.status}</td></tr>`).join("")
      : "<tr><td colspan='5'>No bookings yet. New bookings will appear here.</td></tr>");
  $("adminUsers").innerHTML = "<tr><th>Name</th><th>Email</th><th>Mobile</th><th>Joined</th></tr>" +
    (users.length ? users.map(u =>
      `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.phone}</td><td>${u.joined}</td></tr>`).join("")
      : "<tr><td colspan='4'>No registered users yet. Sign up to see users here.</td></tr>");
  $("adminItems").innerHTML = "<tr><th>Item</th><th>Category</th><th>City</th><th>Rent/Day</th><th>Action</th></tr>" +
    PRODUCTS.map(p =>
      `<tr><td>${p.name}</td><td>${p.category}</td><td>${p.city}</td><td>${money(p.price)}</td>
       <td><button data-del="${p.id}" type="button">Remove</button></td></tr>`).join("");
  document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
    const item = PRODUCTS.find(p => p.id === +b.dataset.del);
    if (!confirm(`Remove "${item.name}" from RentLoop?`)) return;
    PRODUCTS = PRODUCTS.filter(p => p.id !== item.id);
    renderCategories(); renderProducts(); openAdmin();
    toast(`${item.name} removed by admin.`);
  });
  $("adminModal").hidden = false;
}
$("adminLogout").onclick = () => {
  $("adminModal").hidden = true; setSession(null);
  toast("Admin logged out successfully.");
};

/* Order history inside My Bookings */
function renderOrderHistory() {
  const mine = session ? orders.filter(o => o.email === session.email) : [];
  $("orderHistory").innerHTML = mine.length
    ? `<div class="order-history"><h4>My Order History</h4>` +
      mine.slice().reverse().map(o =>
        `<div class="order-item"><strong>${o.id}</strong> · ${o.date}<br>${o.items}<br>Total paid: <strong>${money(o.total)}</strong> · Status: ${o.status}</div>`).join("") +
      `</div>`
    : "";
}
updateAuthHeader();


/* ---------- Menu + close ---------- */
$("menuBtn").onclick = () => $("mainNav").classList.toggle("open");
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => {
 b.closest(".modal-backdrop,.drawer-backdrop").hidden = true;
});
document.querySelectorAll(".modal-backdrop,.drawer-backdrop").forEach(m =>
 m.addEventListener("click", e => { if (e.target === m) m.hidden = true; }));

/* ---------- Start ---------- */
save(); renderCategories(); renderProducts(); loadItemsFromAPI();
