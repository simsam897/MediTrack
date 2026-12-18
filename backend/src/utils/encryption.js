
import crypto from "crypto";
import "dotenv/config";

const ALGORITHM = "aes-256-gcm";

// Read encryption key from .env
const ENCRYPTION_KEY_STRING = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY_STRING) {
  throw new Error("ENCRYPTION_KEY is missing from .env file");
}

if (!/^[0-9a-fA-F]{64}$/.test(ENCRYPTION_KEY_STRING)) {
  throw new Error(
    "ENCRYPTION_KEY must contain exactly 64 hexadecimal characters"
  );
}

const ENCRYPTION_KEY = Buffer.from(
  ENCRYPTION_KEY_STRING,
  "hex"
);

// Encrypt sensitive data
export const encryptData = (text) => {
  if (!text) return null;

  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    ALGORITHM,
    ENCRYPTION_KEY,
    iv
  );

  let encryptedData = cipher.update(
    String(text),
    "utf8",
    "hex"
  );

  encryptedData += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return {
    encryptedData,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
};

// Decrypt sensitive data
export const decryptData = (encryptedObject) => {
  if (!encryptedObject) return null;

  const { encryptedData, iv, authTag } = encryptedObject;

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    ENCRYPTION_KEY,
    Buffer.from(iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  let decryptedData = decipher.update(
    encryptedData,
    "hex",
    "utf8"
  );

  decryptedData += decipher.final("utf8");

  return decryptedData;
};
