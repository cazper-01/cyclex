# Bicycle Shop Management Website

A simple web application for managing a bicycle shop using Firebase.

## Features

- Admin login with Firebase Authentication
- Dashboard with summary cards
- Bicycle management (add, edit, delete, search)
- Sales system with stock management
- Sales history with date filtering
- Responsive design

## Setup

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Authentication, Firestore, and Storage
3. Replace the placeholders in `firebase-config.js` with your Firebase config
4. Set up authentication (create an admin user)
5. Open `index.html` in a browser to start

## Folder Structure

```
/
├── index.html              # Login page
├── firebase-config.js      # Firebase configuration
├── pages/
│   └── dashboard.html      # Main dashboard
├── assets/
│   ├── css/
│   │   └── style.css       # Styles
│   └── js/
│       ├── auth.js         # Authentication logic
│       └── dashboard.js    # Dashboard functionality
└── images/                 # For uploaded images
```

## Usage

1. Login with admin credentials
2. View dashboard for overview
3. Manage bicycles in the Bicycles section
4. Process sales in the Sales section
5. View sales history

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Firebase (Auth, Firestore, Storage)