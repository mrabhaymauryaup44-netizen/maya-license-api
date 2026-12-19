const crypto = require("crypto");
const fs = require("fs");

const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", {
  namedCurve: "prime256v1",
  publicKeyEncoding: {
    type: "spki",
    format: "pem"
  },
  privateKeyEncoding: {
    type: "pkcs8",
    format: "pem"
  }
});

fs.writeFileSync("public-key.pem", publicKey);
fs.writeFileSync("private-key.pem", privateKey);

console.log("ECDSA keys generated successfully!");
console.log("Public key saved: public-key.pem");
console.log("Private key saved: private-key.pem");
