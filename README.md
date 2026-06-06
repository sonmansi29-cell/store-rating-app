Store Rating Platform
Roxiler Systems — Full Stack Intern Coding Challenge Submission

👨‍💻 Candidate Details
FieldDetailsPosition AppliedFull Stack InternChallengeStore Rating Web ApplicationSubmitted Toanjani.gochade@roxiler.com

🛠️ Tech Stack
LayerTechnologyFrontendReact.js (Vite)BackendNode.js + Express.jsDatabasePostgreSQLAuthenticationJWT (JSON Web Tokens)Password HashingbcryptjsHTTP ClientAxios

✅ Completed Features
🔐 Authentication

 Single login page for all user roles
 JWT-based authentication
 Role-based route protection
 Auto-redirect based on role after login
 Logout functionality

🛡️ System Administrator

 Dashboard — Total users, stores, and ratings count
 Add new users (any role: admin, user, store owner)
 Add new stores with optional owner assignment
 List all users with filters (Name, Email, Address, Role)
 List all stores with filters (Name, Email, Address)
 Sortable tables — ascending/descending on all key columns
 View individual user details (store owners show their avg rating)

👤 Normal User

 Self-registration via signup page
 Browse all registered stores
 Search stores by Name and Address
 View overall store rating and personal submitted rating
 Submit rating (1–5 stars) for any store
 Modify/update previously submitted rating
 Change password

🏪 Store Owner

 View store's average rating
 View list of all users who rated their store
 Sortable raters table
 Change password

📋 Form Validations

 Name: Min 20 characters, Max 60 characters
 Address: Max 400 characters
 Password: 8–16 chars, at least 1 uppercase + 1 special character
 Email: Standard email format validation
 All validations on both frontend and backend


🚀 How to Run Locally
Prerequisites

Node.js >= 16 installed
PostgreSQL installed and running


Step 1 — Clone the Repository
bash
git clone https://github.com/YOUR_USERNAME/store-rating-app.git
cd store-rating-app

Step 2 — Setup the Database
Open PostgreSQL and run:
sql
CREATE DATABASE store_rating_db;

Step 3 — Setup Backend
bash
cd backend
cp .env.example .env
Open .env and fill in your details:
env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/store_rating_db
JWT_SECRET=any_long_random_secret_string
JWT_EXPIRES_IN=7d
Then install and start:
bash
npm install
npm start
✅ Server starts at: http://localhost:5000
✅ Tables are auto-created on first run
✅ Default admin account is auto-seeded

Step 4 — Setup Frontend
Open a new terminal:
bash
cd frontend
npm install
npm run dev
✅ App opens at: http://localhost:5173

🔑 Default Login Credentials
RoleEmailPasswordSystem Adminadmin@roxiler.comAdmin@1234Normal UserRegister via /register—Store OwnerCreated by AdminSet by Admin

⚠️ The default admin is automatically created when the backend starts for the first time.


🧪 How to Test All Features
Test as Admin

Login with admin@roxiler.com / Admin@1234
Check Dashboard — see total counts
Go to Users → Add User → Create a Store Owner (role: Store Owner)
Go to Stores → Add Store → Assign the store owner you just created
Go to Users → Click View on any user to see details

Test as Normal User

Go to /register → Create a new account
Login → Browse Stores page
Click stars on a store → Submit rating
Click stars again → Update rating
Go to Change Password → Update password

Test as Store Owner

Login with the store owner account created by admin
Dashboard shows average rating and list of raters
After normal user submits a rating, refresh to see it appear


🗄️ Database Schema
sql
-- Users table
CREATE TABLE users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(60) NOT NULL,        -- min 20, max 60 chars
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,        -- bcrypt hashed
  address     VARCHAR(400),
  role        VARCHAR(20) DEFAULT 'user',  -- admin | user | store_owner
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- Stores table
CREATE TABLE stores (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(60) NOT NULL,         -- min 20, max 60 chars
  email       VARCHAR(255) UNIQUE NOT NULL,
  address     VARCHAR(400),
  owner_id    INTEGER REFERENCES users(id), -- nullable
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- Ratings table
CREATE TABLE ratings (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  store_id    INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  rating      INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, store_id)               -- one rating per user per store
);

📡 API Endpoints
Auth Routes
MethodEndpointAccessDescriptionPOST/api/auth/registerPublicRegister new normal userPOST/api/auth/loginPublicLogin (all roles)GET/api/auth/meAll rolesGet current logged-in userPUT/api/auth/passwordAll rolesChange password
Admin Routes
MethodEndpointAccessDescriptionGET/api/admin/dashboardAdminTotal users, stores, and ratingsPOST/api/admin/usersAdminAdd new user (any role)GET/api/admin/usersAdminList users with filter + sortGET/api/admin/users/:idAdminGet single user detailsPOST/api/admin/storesAdminAdd new storeGET/api/admin/storesAdminList stores with filter + sort
User Routes
MethodEndpointAccessDescriptionGET/api/storesNormal UserBrowse stores with user's ratingPOST/api/stores/:storeId/ratingNormal UserSubmit or update rating
Store Owner Routes
MethodEndpointAccessDescriptionGET/api/owner/dashboardStore OwnerStore info + list of raters

📁 Project Structure
store-rating-app/
│
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   └── index.js              # PostgreSQL connection + auto table creation
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT verify + role guard
│   │   │   └── validation.js         # Input validation rules
│   │   ├── controllers/
│   │   │   ├── authController.js     # register, login, changePassword
│   │   │   ├── adminController.js    # dashboard, addUser, getUsers, addStore, getStores
│   │   │   ├── storeController.js    # browseStores, submitRating
│   │   │   └── ownerController.js    # ownerDashboard
│   │   ├── routes/
│   │   │   └── index.js              # All routes defined here
│   │   └── index.js                  # Express app entry point
│   ├── .env.example                  # Environment variable template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js              # Axios instance with JWT interceptor
    │   ├── context/
    │   │   └── AuthContext.jsx       # Global auth state
    │   ├── components/
    │   │   └── Layout.jsx            # Sidebar + role-based navigation
    │   ├── pages/
    │   │   ├── Login.jsx             # Shared login page
    │   │   ├── Register.jsx          # Normal user signup
    │   │   ├── ChangePassword.jsx    # Shared change password
    │   │   ├── admin/
    │   │   │   ├── Dashboard.jsx     # Stats overview
    │   │   │   ├── Users.jsx         # Users list with filter/sort
    │   │   │   ├── Stores.jsx        # Stores list with filter/sort
    │   │   │   ├── AddUser.jsx       # Add user form
    │   │   │   └── AddStore.jsx      # Add store form
    │   │   ├── user/
    │   │   │   └── Stores.jsx        # Browse + rate stores
    │   │   └── owner/
    │   │       └── Dashboard.jsx     # Store owner view
    │   ├── App.jsx                   # Router + protected routes
    │   ├── index.css                 # Global styles + dark theme
    │   └── main.jsx                  # React entry point
    ├── index.html
    ├── vite.config.js
    └── package.json

🔒 Security Practices Followed

Passwords are bcrypt hashed before storing (never stored as plain text)
JWT tokens used for stateless authentication
Role-based middleware protects every API route
SQL queries use parameterized inputs to prevent SQL injection
Sensitive data like passwords never returned in API responses
.env file excluded from git via .gitignore


💡 Best Practices Followed

Separation of concerns — routes, controllers, middleware all separate
RESTful API design
Frontend validation + Backend validation both implemented
Reusable components — Layout, shared ChangePassword page
Upsert for ratings — single endpoint handles both submit and update
Consistent error responses with proper HTTP status codes
Database constraints enforced at DB level (CHECK, UNIQUE, FK)

