# Prayer Works

A serene, completely anonymous support and prayer request web application. Users can submit requests, track them on a private local dashboard, stand in agreement with others' requests, and receive desktop notifications when the community supports them.

## Folder Contents
*   `index.html`: Main landing page redirecting to the reader feed.
*   `reader.html`: The public feed containing active requests, keyword search, categories, and Praise Reports (answered prayers).
*   `requester.html`: Form page for sharing requests, viewing your private dashboard, and toggling preferences.
*   `app.js`: Core client-side database management (`localStorage`), live simulation engine, desktop alerts, and particle animations.
*   `style.css`: Clean, lightweight design styling featuring responsive grids, glassmorphism, and a warm candlelight light-mode color palette.

---

## How to Run Locally

Since **Prayer Works** is a client-side static site, you don't need a compilation or build step. You can run it in multiple ways:

### Option 1: Direct Launch (Easiest)
Simply double-click `reader.html` or `requester.html` inside your file browser to open it directly in Google Chrome, Microsoft Edge, Firefox, or Safari.

### Option 2: Run dev server with Node.js
If you have [Node.js](https://nodejs.org) installed:
1. Open terminal inside the `prayer-works` directory.
2. Run `npm start`.
3. This downloads a mini server and serves it at `http://localhost:3000`.

### Option 3: Run with Python
If you have Python installed:
1. Open terminal inside the `prayer-works` directory.
2. Run `python -m http.server 8000`.
3. Open `http://localhost:8000` in your web browser.

---

## Deployment & Hosting

Because the website runs entirely in the browser and does not require a database server, you can host it for free on many popular services:

### 1. Netlify (Fastest)
1. Go to [Netlify](https://www.netlify.com/).
2. Drag and drop the `prayer-works` folder directly into the Netlify dashboard interface.
3. Your site will go live immediately on a free custom URL!

### 2. GitHub Pages
1. Push this folder to a GitHub repository.
2. Go to **Settings** -> **Pages** in the repo.
3. Select the `main` or `master` branch as the build source and click **Save**.

---

## Integrity & Design Decisions
*   **Local Storage Database**: Active and answered requests are stored in your browser's local cache. Submitting requests on the Requester page saves them locally, mapping them back to your private dashboard.
*   **Prayer Ethics**: To respect the community, a disclaimer is present at the bottom of the feed reminding readers to only click "I Prayed" if they have sincerely stood in agreement with that request.
*   **Simulator Panel**: Includes a built-in community simulation engine (enabled on the Requester page) to demonstrate browser alerts and notifications in real-time.
