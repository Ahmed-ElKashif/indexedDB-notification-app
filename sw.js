/* ==========================================================
   Service Worker for IndexedDB App
========================================================== */

// Handle the notificationclick event
self.addEventListener("notificationclick", (event) => {
  console.log("Notification clicked", event);

  // 1. Close the notification immediately when clicked
  event.notification.close();

  // 2. Define the URL we want to open/focus (your main app)
  const urlToOpen = new URL("index.html", self.location.origin).href;

  // 3. Check if the app is already open in a tab
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        // Look through all open tabs
        for (let i = 0; i < windowClients.length; i++) {
          const client = windowClients[i];

          // If the app is already open, just bring it to the front!
          if (client.url === urlToOpen && "focus" in client) {
            return client.focus();
          }
        }

        // If the app isn't open anywhere, open a fresh tab
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      }),
  );
});

// Handle the notificationclose event (Optional, but good for logging)
self.addEventListener("notificationclose", (event) => {
  console.log("Notification dismissed by the user", event);
});

// TODO 3.1 - add push event listener
// (You only need this if you plan to send notifications from a backend server later)
