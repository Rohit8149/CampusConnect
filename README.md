# CampusConnect

CampusConnect is a MERN stack student networking and career platform designed to help students connect, discover opportunities, and build meaningful professional relationships on campus.

This project contains the complete application code, supporting documentation, and project deliverables for the CampusConnect initiative.

## Features

- Student authentication and registration
- Secure login with JWT-based session handling
- OTP-based password reset flow
- Protected route access for authenticated users
- User profile management and profile views
- Social networking and connection features
- Job and internship discovery pages
- Messaging and notifications modules
- Responsive frontend experience built with React and Vite

## Tech Stack

- Frontend: React, Vite, React Router, CSS
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT and bcryptjs
- Email: Nodemailer
- Environment configuration: dotenv

## Project Structure

- [Code/IP-11445-Project Code/CampusConnect/backend](Code/IP-11445-Project%20Code/CampusConnect/backend) — Express API server and MongoDB models/routes
- [Code/IP-11445-Project Code/CampusConnect/frontend](Code/IP-11445-Project%20Code/CampusConnect/frontend) — React frontend application
- [Code/IP-11445-Project Code/CampusConnect/DEMO_ACCOUNTS.md](Code/IP-11445-Project%20Code/CampusConnect/DEMO_ACCOUNTS.md) — demo login/test account details
- [Deliverables](Deliverables) — project deliverables and additional documentation
- [IP-11445 Demo Video.mov](IP-11445%20Demo%20Video.mov) — demo video

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Rohit8149/CampusConnect.git
cd CampusConnect
```

### 2. Install backend dependencies

```bash
cd Code/IP-11445-Project\ Code/CampusConnect/backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure environment variables

Create a `.env` file in the backend using the sample values from `.env.example` and fill in your own MongoDB and JWT settings.

Required variables include:

- `MONGO_URI`
- `JWT_SECRET`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_HOST`
- `SMTP_PORT`
- `EMAIL_FROM`

### 5. Run the app

Backend:

```bash
cd Code/IP-11445-Project\ Code/CampusConnect/backend
npm run dev
```

Frontend:

```bash
cd Code/IP-11445-Project\ Code/CampusConnect/frontend
npm run dev
```

## Security Notes

- Do not commit real `.env` files or secrets.
- Keep API keys, JWT secrets, database credentials, and SMTP credentials private.
- Use `.env.example` as the safe template for required environment variables.

## Demo Accounts

See [Code/IP-11445-Project Code/CampusConnect/DEMO_ACCOUNTS.md](Code/IP-11445-Project%20Code/CampusConnect/DEMO_ACCOUNTS.md) for available test/demo account information.

## Repository Notes

This repository is intended to preserve the existing CampusConnect project code, documentation, and supplemental deliverables without altering the app's functionality.

## License

This project is for academic and demonstration purposes.
