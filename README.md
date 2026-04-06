# The Curated Compass ✦

A modern, full-featured travel agency website for **The Curated Compass** — a luxury/bespoke travel design service by Misty McKay Burkhart.

## Features

- **Public Site** — Home, About, Destinations (12), Services (6), Contact form
- **Client Portal** — Dashboard, trip tracking, inquiry submission, profile management
- **Admin Panel** — Business stats, inquiry management, client list, testimonial management
- **Authentication** — User registration, login, session management, role-based access (client/admin)
- **Database** — JSON flat-file database (zero external DB dependencies)
- **Responsive** — Mobile-friendly design with navy + gold luxury aesthetic

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Templating:** EJS
- **Sessions:** express-session
- **Database:** JSON flat-file (no SQLite/Postgres required)
- **Auth:** pbkdf2 password hashing (Node.js crypto)
- **CSS:** Custom — no frameworks

## Quick Start

```bash
# Install dependencies
npm install

# Seed the database with sample data
node seed.js

# Start the server
node server.js
```

Server runs on **http://localhost:4000**

## Demo Accounts

| Role   | Email                          | Password     |
|--------|--------------------------------|--------------|
| Admin  | misty@thecuratedcompass.net     | compass2026  |
| Client | demo@example.com               | demo2026     |

## Project Structure

```
├── server.js          # Express app + all routes
├── db.js              # Flat-file JSON database layer
├── session.js         # Session management
├── seed.js            # Database seeder with sample data
├── start.sh           # Startup script
├── public/
│   └── css/
│       └── style.css  # All styles
├── views/
│   ├── partials/      # Nav + footer
│   ├── portal/        # Client portal templates
│   ├── admin/         # Admin panel templates
│   ├── home.ejs
│   ├── about.ejs
│   ├── destinations.ejs
│   ├── services.ejs
│   ├── contact.ejs
│   ├── login.ejs
│   └── register.ejs
└── data/              # Generated DB (gitignored)
```

## Color Scheme

- **Navy:** #1a365d
- **Gold:** #c9a84c
- **Cream:** #f8f6f0
- **Charcoal:** #2d3748

## Business Info

- **The Curated Compass** — Travel Design Services
- Misty McKay Burkhart, Boerne TX
- Virtuoso Travel Advisor | Uniglobe Travel Center
- 📞 484-904-9500
- ✉️ misty@thecuratedcompass.net

---

Built with ⚡ by Hex
