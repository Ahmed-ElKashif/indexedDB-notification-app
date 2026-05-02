/* ==========================================================
   Utility: Log messages to the on-page log box
========================================================== */
function logMessage(message, type = "info") {
  const logBox = document.getElementById("log");
  const line = document.createElement("div");
  line.classList.add("log-line");

  if (type === "ok") line.classList.add("log-ok");
  else if (type === "error") line.classList.add("log-error");
  else line.classList.add("log-info");

  line.textContent = message;
  logBox.appendChild(line);
  logBox.scrollTop = logBox.scrollHeight;
  console.log(message);
}

/* ==========================================================
   Notification & Service Worker Setup
========================================================== */
async function setupNotifications() {
  if (!("serviceWorker" in navigator) || !("Notification" in window)) {
    logMessage("⚠️ Notifications are not supported by this browser.", "error");
    return;
  }

  try {
    // 1. Register the Service Worker
    await navigator.serviceWorker.register("sw.js");

    // 2. Request Permission from the user
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      logMessage("🔔 Notification permission granted.", "ok");
    } else {
      logMessage("🔕 Notification permission denied.", "info");
    }
  } catch (error) {
    logMessage(`❌ Service Worker registration failed: ${error}`, "error");
  }
}

// Reusable function to fire off a notification
function showNotification(
  title,
  body,
  iconPath = "images/notification-flat.png",
) {
  if (Notification.permission === "granted") {
    navigator.serviceWorker.ready.then((registration) => {
      registration.showNotification(title, {
        body: body,
        icon: iconPath,
        vibrate: [200, 100, 200], // Haptic feedback for mobile
      });
    });
  }
}

/* ==========================================================
   IndexedDB Core Logic
========================================================== */
const DBName = "MyDB";
const DBVersion = 1;
const storeName = "products";

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DBName, DBVersion);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, {
          keyPath: "id",
          autoIncrement: true,
        });
        logMessage(`Object store '${storeName}' created.`, "ok");
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject("Error Opening DB");
  });
}

// ADD
function addToDB(newproduct) {
  return new Promise(async (resolve, reject) => {
    try {
      const db = await openDB();
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);

      const request = store.add(newproduct);

      request.onsuccess = () => resolve("Data Added");
      request.onerror = () => reject("Error adding data (might already exist)");
    } catch (err) {
      reject(err);
    }
  });
}

// GET BY ID
async function getById(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);

    // Fetch a single record by its key
    const request = store.get(id);

    request.onsuccess = () => {
      // If the record exists, request.result contains the object.
      // If it does not exist, request.result is undefined.
      resolve(request.result);
    };
    request.onerror = () => {
      reject(`Error fetching data for ID: ${id}`);
    };
  });
}

// GET All
async function getData() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject("Error Can not get data");
    };
  });
}

// UPDATE
async function updateDB(updatedProduct) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);

    // put() adds a new record if it doesn't exist, or replaces it if it does
    const request = store.put(updatedProduct);

    request.onsuccess = () => {
      resolve("Data Updated");
    };
    request.onerror = () => {
      reject("Error Updating Data");
    };
  });
}

// DELETE
async function deleteFromDB(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve("Data Deleted");
    };
    request.onerror = () => {
      reject("Error Deleting Data");
    };
  });
}

// CLEAR ALL
async function clearDB() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);

    // store.clear() instantly removes all records in the store
    const request = store.clear();

    request.onsuccess = () => {
      resolve("All Data Cleared");
    };
    request.onerror = () => {
      reject("Error Clearing Data");
    };
  });
}

/* ==========================================================
   UI Controller Functions
========================================================== */

async function handleAdd() {
  try {
    const product = { name: "Xiaomi Poco X3", price: 25000 };
    await addToDB(product);
    logMessage(`✅ Added: ${product.name}`, "ok");

    // Trigger Success Notification
    showNotification(
      "Product Added!",
      `${product.name} was successfully saved to the database.`,
      "images/checkmark.png",
    );
  } catch (error) {
    logMessage(`❌ ${error}`, "error");
    showNotification("Error", "Failed to add product.", "images/xmark.png");
  }
}

async function handleReadById() {
  // Ask the user which ID they want to find
  const input = prompt("Enter the Product ID you want to fetch:");

  // If the user clicks cancel or enters nothing, stop execution
  if (!input) return;

  const id = Number(input);

  if (isNaN(id)) {
    logMessage("❌ Please enter a valid numeric ID.", "error");
    return;
  }

  try {
    const product = await getById(id);

    if (product) {
      logMessage(
        `🎯 Found → [ID: ${product.id}] ${product.name} - Price: ${product.price}`,
        "ok",
      );
    } else {
      logMessage(
        `❌ Product with ID=${id} not found in the database.`,
        "error",
      );
    }
  } catch (error) {
    logMessage(`❌ ${error}`, "error");
  }
}

async function handleRead() {
  try {
    const data = await getData();

    // 1. Handle the case where the database has no records yet
    if (data.length === 0) {
      logMessage(
        "ℹ️ The database is currently empty. Add some products first!",
        "info",
      );
      return;
    }

    // 2. Log how many items we found
    logMessage(`📖 Found ${data.length} product(s) in the database:`, "ok");

    // 3. Loop through the array and display every single product
    data.forEach((product) => {
      logMessage(
        `   → [ID: ${product.id}] ${product.name} - Price: ${product.price}`,
        "ok",
      );
    });
  } catch (error) {
    logMessage(`❌ ${error}`, "error");
  }
}

async function handleUpdate() {
  try {
    const updatedProduct = { id: 1, name: "Xiaomi F9 Pro", price: 38000 };
    await updateDB(updatedProduct);
    logMessage(`✏️ Updated to: ${updatedProduct.name}`, "ok");

    // Trigger Update Notification
    showNotification(
      "Product Updated",
      `${updatedProduct.name} has been updated in the system.`,
      "images/checkmark.png",
    );
  } catch (error) {
    logMessage(`❌ ${error}`, "error");
    showNotification("Error", "Failed to update product.", "images/xmark.png");
  }
}

async function handleDelete() {
  // 1. Ask the user which ID they want to delete
  const input = prompt("Enter the Product ID you want to delete:");

  if (!input) return; // Stop if they click cancel

  const id = Number(input);

  if (isNaN(id)) {
    logMessage("❌ Please enter a valid numeric ID.", "error");
    return;
  }

  try {
    // 2. Check if the product actually exists first!
    const existingProduct = await getById(id);

    if (!existingProduct) {
      logMessage(`❌ Cannot delete. Product with ID=${id} not found.`, "error");
      return;
    }

    // 3. If it exists, proceed with deletion
    await deleteFromDB(id);
    logMessage(`🗑️ Product with ID=${id} deleted.`, "ok");

    // Trigger Delete Notification
    showNotification(
      "Product Deleted",
      `Product ID ${id} was removed from the database.`,
      "images/xmark.png",
    );
  } catch (error) {
    logMessage(`❌ ${error}`, "error");
  }
}

async function handleClearAll() {
  // Optional: It is usually a good idea to ask the user to confirm before wiping a database!
  const confirmDelete = confirm(
    "Are you sure you want to delete ALL products? This cannot be undone.",
  );
  if (!confirmDelete) return;

  try {
    await clearDB();
    logMessage("💥 All products have been deleted from the database.", "ok");

    // Trigger Notification
    showNotification(
      "Database Cleared",
      "All products were successfully removed.",
      "images/xmark.png", // You can reuse the xmark image here
    );
  } catch (error) {
    logMessage(`❌ ${error}`, "error");
  }
}
// Initialize notifications when the script loads
setupNotifications();
