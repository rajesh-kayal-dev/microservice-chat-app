import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import connectDb from './config/db.js';
import { createClient } from 'redis';
import userRoutes from './routes/user.js';
import { connectRabbitMQ } from './config/rabbitmq.js';
import cors from 'cors';


connectDb();

connectRabbitMQ();

export const redisClient = createClient({
    url: process.env.REDIS_URL,
});

redisClient.connect()
    .then(() => console.log('Connected to Redis'))
    .catch((err) => console.error('Redis connection error:', err));
    


const app = express();
app.use(express.json());

app.use(cors());

app.use('/api/v1', userRoutes);

const PORT = process.env.PORT;


app.listen(PORT, () => {
    console.log(`User service is running on port ${PORT}`);
});