const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async ({ to, subject, text, html }) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error('Email configuration is missing in environment variables.');
    }

    return await transporter.sendMail({
        from: `"CivicCare" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html
    });
};

module.exports = sendEmail;