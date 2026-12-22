# RentLoop Backend - MongoDB Connection

This backend connects the RentLoop website with **MongoDB Atlas**.
The website (GitHub Pages) cannot talk to MongoDB directly, so this
Node.js + Express server sits in the middle:

```
RentLoop Website  ->  Backend API (Render)  ->  MongoDB Atlas (rentloop database)
```

## MongoDB Collections
- `users` - sign up users and admin
- `items` - all rental items with pictures, price and deposit
- `bookings` - confirmed rental bookings

## API Routes
| Route | Work |
|---|---|
| `GET /api/health` | Check server and database connection |
| `POST /api/auth/signup` | Create account |
| `POST /api/auth/login` | Login (user and admin) |
| `POST /api/auth/forgot-password` | Generate reset code |
| `POST /api/auth/reset-password` | Set new password with code |
| `GET /api/items` | All items (supports `?category=`, `?city=`, `?search=`) |
| `POST /api/items` | List a new item (login required) |
| `DELETE /api/items/:id` | Remove item (admin only) |
| `POST /api/bookings` | Create booking (login required) |
| `GET /api/bookings/my` | My bookings |
| `GET /api/admin/stats` | Admin dashboard numbers |
| `GET /api/admin/users` | All registered users (admin only) |
| `GET /api/admin/bookings` | All bookings (admin only) |

## Run on Your Computer
1. In MongoDB Atlas: **Database Access** - create a database user.
2. In Atlas: **Network Access** - allow access (for college demo, allow from anywhere).
3. Atlas **Connect > Drivers** - copy the connection string.
4. Copy `.env.example` to `.env` and paste your connection string as `MONGODB_URI`.
5. Run:
   ```bash
   npm install
   npm run seed
   npm start
   ```
6. Open `http://localhost:5000/api/health` - it should show `"database":"connected"`.

## Deploy Free on Render
1. Go to render.com and sign in with GitHub.
2. **New > Blueprint**, choose the `rentloop` repository. Render reads `render.yaml`.
3. When it asks for `MONGODB_URI`, paste your Atlas connection string.
4. After deploy, copy your backend link, for example `https://rentloop-backend.onrender.com`.
5. Put that link in `js/config.js` as `RENTLOOP_API_URL` and push. The website will then use MongoDB live.

## Demo Admin
- Email: `admin@rentloop.in`
- Password: `Admin@123`
