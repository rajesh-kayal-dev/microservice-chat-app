import amqp from 'amqplib';

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

export const startSendOtpConsumer = async () => {
    try {
        const connection = await amqp.connect({
            protocol: 'amqp',
            hostname: process.env.RABBITMQ_HOST,
            port: 5672,
            username: process.env.RABBITMQ_USER,
            password: process.env.RABBITMQ_PASSWORD,
        });

        const channel = await connection.createChannel();

        const queue = 'send_otp_queue';
        await channel.assertQueue(queue, { durable: true });
        console.log('🐰Mail service started , lestening for otp email')

        channel.consume(queue, async (msg) => {
            if (msg) {
                try {
                    const { to, subject, body } = JSON.parse(msg.content.toString());

                    const transporter = nodemailer.createTransport({
                        host: process.env.EMAIL_HOST,
                        port: Number(process.env.EMAIL_PORT),
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASSWORD
                        }
                    })

                    await transporter.sendMail({
                        from: process.env.EMAIL_USER,
                        to,
                        subject,
                        text: body
                    });
                    console.log(`OTP mail send to ${to} `)
                    channel.ack(msg);

                } catch (error) {
                    console.log('Faild to send otp email', error)
                }
            }
        });
    } catch (error) {
        console.log('Faild to start rabbitmq consumer', error)
    }

}


