import { publishToQueue } from "../config/rabbitmq.js";
import TryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import { User } from "../model/User.js";
import { generateToken } from "../config/generateToken.js";
import { IsAuthRequest } from "../middleware/isAuth.js";

export const loginUser = TryCatch(async (req, res) => {
    const { email } = req.body
    const rateLimitKey = `otp:ratelimit:${email}`
    const rateLimit = await redisClient.get(rateLimitKey);

    if (rateLimit) {
        return res.status(429).json({ message: "Too many requests. Please try again later." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpKey = `otp:${email}`;
    await redisClient.set(otpKey, otp, { EX: 300 });
    await redisClient.set(rateLimitKey, "true", { EX: 60 });

    const message = {
        to: email,
        subject: "Your OTP Code",
        body: `Your OTP code is: ${otp}. It will expire in 5 minutes.`
    }

    await publishToQueue("send-otp", JSON.stringify(message));
    res.status(200).json({ message: "OTP sent to email" });
});

export const verifyOtp = TryCatch(async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ message: "Email and OTP are required" });
    }

    const otpKey = `otp:${email}`;
    const storedOtp = await redisClient.get(otpKey);

    if (!storedOtp || storedOtp !== otp) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    await redisClient.del(otpKey);

    let user = await User.findOne({ email });

    if (!user) {
        const name = email.slice(0, 8);
        user = await User.create({ email, name });
    }

    const token = generateToken(user._id);

    res.json({
        message: "Login successful",
        token,
        user: {
            id: user._id,
            email: user.email,
            name: user.name
        }
    });
});

export const getProfile = TryCatch(async (req: IsAuthRequest, res) => {
    const decodedUser = req.user;

    if (!decodedUser) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(decodedUser.userId).select("-__v");

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    return res.json(user);
});

export const updateName = TryCatch(async (req: IsAuthRequest, res) => {

    const userId = req.user?.userId;

    const user = await User.findById(userId);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    user.name = req.body.name || user.name;

    await user.save();

    const token = generateToken(user._id);

    res.json({
        message: "User name updated successfully",
        user,
        token
    });
});

export const getAllUser = TryCatch(async (_req: IsAuthRequest, res) => {
    const users = await User.find();
    res.json(users);
})

export const getAUser = TryCatch(async (req: IsAuthRequest, res) => {
    const user = await User.findById(req.params.id);

    res.json(user)
})

