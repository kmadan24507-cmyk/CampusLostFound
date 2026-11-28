# Campus Lost and Found Portal

Individual Project for **Web Technology and Internet Programming** — School of Computing and Data Science, Sai University (Academic Year 2026–2027).

## Features
- **Responsive Home Page**: Displays live portal statistics, quick search bar, and recently reported items.
- **Session-Based Authentication & Authorization**: Student registration, login, logout, password hashing (`bcryptjs`), protected routes, and role-based Admin access (`express-session` + HTTP-only cookies).
- **Report Lost & Found Items**: HTML5 validated forms with optional image upload (`multer`) and automatic **Duplicate / Potential Match Alerts** when similar items already exist.
- **Search, Campus-Building Filter & Date Sorting**: Search by keyword, filter by listing type, category, or campus building, and sort by newest or oldest date.
- **Claim Management**: Students can submit ownership claims with proof; Admins can review, approve, or reject claims and update item status (`Open`, `Claimed`, `Resolved`).
- **User & Admin Dashboards**: Dedicated tables to manage personal listings, claims, and campus-wide statistics.
- **SEO & Accessibility**: Semantic HTML5 elements, meta tags, `robots.txt`, and `sitemap.xml`.

## Technology Stack (Syllabus-Aligned)
- **Frontend**: HTML5, CSS3 (Flexbox, Grid, Media Queries), JavaScript ES6+ (Modules, `async`/`await`, Fetch API, DOM Manipulation)
- **Backend**: Node.js, Express.js, Middleware, `express-session`, `bcryptjs`, `multer`
- **Database**: MongoDB with Mongoose
- **API Testing**: Postman (`postman/Campus_Lost_and_Found.postman_collection.json`)

## Project Structure
```text
LostAndFound/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── css/style.css
│   ├── js/
│   ├── *.html
│   ├── robots.txt
│   └── sitemap.xml
├── postman/
│   └── Campus_Lost_and_Found.postman_collection.json
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Setup & Run Locally
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Open `.env` and set your MongoDB connection string (`MONGO_URI` for local MongoDB or MongoDB Atlas) and `SESSION_SECRET`.
3. **Seed 12 sample campus items and demo accounts**:
   ```bash
   npm run seed
   ```
4. **Start the server**:
   ```bash
   npm start
   ```
5. Open `http://localhost:5000` in your browser.

## Demo Login Accounts (Created by `npm run seed`)
- **Admin**: `admin@saiuniversity.edu.in` / `admin123`
- **Student**: `madan@saiuniversity.edu.in` / `student123`

## Postman API Testing
1. Import `postman/Campus_Lost_and_Found.postman_collection.json` into Postman.
2. Ensure the server is running on `http://localhost:5000`.
3. Run the 10 test cases in sequence (Postman automatically stores session cookies after login).
4. Copy the `_id` returned from **Create Lost Item** into the `itemId` collection variable before running Update/Claim tests.

## Cloud Deployment (Render + MongoDB Atlas)
1. Create a free MongoDB Atlas cluster and copy the connection URI.
2. Push this folder to a GitHub repository.
3. On [Render](https://render.com), create a **New Web Service** connected to your repository:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: `MONGO_URI`, `SESSION_SECRET`
4. Run `npm run seed` once against your Atlas URI to populate the 12 sample items.
