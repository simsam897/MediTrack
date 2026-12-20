import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from environment variables");
}

export const generateToken = (userId, email, userName, role) => {
  return jwt.sign(
    {
      userId,
      email,
      userName,
      role,
    },
    JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );
};

export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};