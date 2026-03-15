import express from 'express';
import { getAllUser, getAUser, getProfile, loginUser, updateName, verifyOtp } from '../controllers/user.js';
import { isAuth } from '../middleware/isAuth.js';

const router = express.Router();

router.post('/login', loginUser)
router.post('/verify-otp', verifyOtp)
router.get('/me', isAuth, getProfile)
router.get("/user/all", isAuth, getAllUser)
router.get("/user/:id", getAUser)
router.put("/update-name", isAuth, updateName)


export default router;