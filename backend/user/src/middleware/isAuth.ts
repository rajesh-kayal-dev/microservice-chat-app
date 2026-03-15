import { NextFunction, Response, Request } from "express";
import { IUser } from "../model/User.js";
import jwt, { JwtPayload } from "jsonwebtoken";

export interface IsAuthRequest extends Request {
    user?: IUser | null;
}

export const isAuth = (req: IsAuthRequest, res: Response, next: NextFunction): void => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const decodedValue = jwt.verify(
            token,
            process.env.JWT_SECRET as string) as JwtPayload;

        if (!decodedValue || typeof decodedValue === "string") {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        req.user = decodedValue as IUser;
        next();

    } catch (error) {
        res.status(401).json({ message: "Unauthorized" });
    }
}
