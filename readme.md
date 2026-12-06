# Library Management System

A full-stack web application for browsing, borrowing, and returning books. Built with Node.js, Express, Handlebars, and MongoDB Atlas, and configured for serverless deployment on Vercel.

## Features

* **User Authentication:** Secure login system backed by persistent MongoDB sessions (`express-session` + `connect-mongo`).

* **Interactive Dashboard:** View all available library books alongside the books currently borrowed by the logged-in user.

* **Borrow & Return System:** Select one or multiple books to borrow or return, with real-time updates synced to MongoDB Atlas.

* **Serverless Ready:** Configured with proxy trust and database-backed session storage to run smoothly on Vercel.

## Tech Stack

* **Backend:** Node.js, Express.js

* **Frontend / Templating:** Handlebars (`.hbs`), HTML/CSS

* **Database:** MongoDB Atlas, Mongoose ODM

* **Session Management:** `express-session`, `connect-mongo`

* **Deployment:** Vercel

## Prerequisites

Before running this project locally, make sure you have:

* [Node.js](https://nodejs.org/) installed

* A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster with a database connection string

## Local Setup

1. **Clone the repository:**

   ```
   git clone https://github.com/lukeperras15-alt/Library-Assignment-2.git
   cd LibraryAssignment
   
   ```

2. **Install dependencies:**

   ```
   npm install
   
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory and add your MongoDB Atlas connection string:

   ```
   MONGO_URI=your_mongodb_atlas_connection_string
   
   ```

4. **Start the server:**

   ```
   node server.js
   
   ```

5. **Open the application:**
   Navigate to `http://localhost:3000` (or `http://localhost:3001`, depending on your configured port) in your browser.

## Project Structure

```
LibraryAssignment/
├── server.js          # Main Express server, routes, and session/DB configuration
├── users.json         # User credentials for authentication
├── views/             # Handlebars (.hbs) templates (login, dashboard, etc.)
├── package.json       # Project metadata and dependencies
├── .env               # Environment variables (ignored by Git)
└── README.md          # Project documentation

```

## Deployment (Vercel)

To deploy this application on Vercel:

1. Push your repository to GitHub.

2. Import the project in the [Vercel Dashboard](https://vercel.com/).

3. Go to **Settings > Environment Variables** and add `MONGO_URI` with your MongoDB Atlas connection string.

4. In **MongoDB Atlas > Network Access**, ensure `0.0.0.0/0` is whitelisted so Vercel's serverless functions can connect to the database.

5. Deploy (or redeploy after adding environment variables).
