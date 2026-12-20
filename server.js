
const express = require("express");
const admin = require("firebase-admin");
const crypto = require("crypto");

const app = express();
app.use(express.json());

let db = null;

try {
  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT
  );

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL
  });

  db = admin.database();
  console.log("Firebase initialized");
} catch (error) {
  console.error("Firebase error:", error.message);
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Maya License API running"
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    firebase: db ? "initialized" : "not_initialized"
  });
});

app.get("/firebase-test", async (req, res) => {
  if (!db) {
    return res.status(503).json({
      success: false,
      error: "Firebase not initialized"
    });
  }

  try {
    const snapshot = await db.ref("licenses").limitToFirst(1).get();

    res.json({
      success: true,
      firebase: "connected",
      dataFound: snapshot.exists()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Firebase read failed"
    });
  }
});

// Temporary public key verification
app.get("/public-key-check", (req, res) => {
  try {
    const privateKey = crypto.createPrivateKey(
      process.env.ECDSA_PRIVATE_KEY
    );

    const publicKey = crypto.createPublicKey(privateKey);

    const pem = publicKey.export({
      type: "spki",
      format: "pem"
    });

    const base64 = pem
      .replace(/-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----|\s/g, "");

    res.json({
      success: true,
      publicKey: base64
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "KEY_CHECK_FAILED"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
