import Jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET as string;

export const generateToken = (userId: any) => {
  return Jwt.sign(
    { userId },
    JWT_SECRET,
    { expiresIn: "15d" }
  );
};