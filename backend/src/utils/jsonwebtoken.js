import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export const generateToken = (userId, email, userName, role) => {
  const token = jwt.sign(
    {
      userId,
      role,
      email,
      userName,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );
  return token;
};

export const verifyToken = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  return decoded;
};
