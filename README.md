# IndexedDB & Service Worker CRUD App

A modern, Vanilla JavaScript web application demonstrating full CRUD (Create, Read, Update, Delete) operations using the browser's native **IndexedDB API**, enhanced with a **Service Worker** for native push notifications.

## 🚀 Features

- **Full CRUD Operations:** Add, read all, read by ID, update, delete by ID, and clear the database.
- **Modern JavaScript:** Built using asynchronous JavaScript (`async/await` and `Promises`) to cleanly handle IndexedDB transactions.
- **Auto-Incrementing IDs:** The database automatically handles unique key generation for new products.
- **Native Push Notifications:** Uses a Service Worker to trigger system-level notifications upon successful database actions (adding, updating, deleting).
- **Smart Tab Management:** Clicking a notification intelligently focuses the already open app tab instead of spawning a new one.

## 🛠️ Technologies Used

- HTML5 / CSS3 (Custom responsive UI)
- Vanilla JavaScript (ES6+)
- IndexedDB API
- Service Worker API
- Notifications API

## 📂 Project Structure

```text
├── images/
│   ├── checkmark.png
│   ├── notification-flat.png
│   └── xmark.png
├── index.html       # Main UI and layout
├── index.js         # IndexedDB logic and UI controllers
├── sw.js            # Service worker for push notifications
└── README.md
```
