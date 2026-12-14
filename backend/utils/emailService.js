const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendViaBrevo = async ({ to, subject, text, html }) => {
    const senderEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;
    if (!senderEmail) {
        throw new Error('EMAIL_USER or EMAIL_FROM is required for Brevo.');
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'accept': 'application/json',
            'content-type': 'application/json',
            'api-key': process.env.BREVO_API_KEY
        },
        body: JSON.stringify({
            sender: { name: 'CivicCare', email: senderEmail },
            to: [{ email: to }],
            subject,
            textContent: text,
            htmlContent: html
        })
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Brevo API error (${response.status}): ${errBody}`);
    }

    return await response.json();
};

const sendViaResend = async ({ to, subject, text, html }) => {
    const fromAddress =
        process.env.EMAIL_FROM ||
        (process.env.EMAIL_USER ? `CivicCare <${process.env.EMAIL_USER}>` : 'CivicCare <onboarding@resend.dev>');

    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: fromAddress,
            to: [to],
            subject,
            text,
            html
        })
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Resend API error (${response.status}): ${errBody}`);
    }

    return await response.json();
};

const sendViaWebhook = async ({ to, subject, text, html }) => {
    const webhookUrl = (process.env.EMAIL_WEBHOOK_URL || '').trim().replace(/^["']|["']$/g, '');
    const response = await fetch(webhookUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
            to,
            subject,
            text,
            html,
            secret: process.env.EMAIL_WEBHOOK_SECRET || ''
        })
    });

    const bodyText = await response.text().catch(() => '');

    if (!response.ok) {
        throw new Error(`Email webhook error (${response.status}): ${bodyText.slice(0, 150)}`);
    }

    if (bodyText.includes('accounts.google.com') || bodyText.includes('Sign in')) {
        throw new Error('Google Apps Script requires "Who has access: Anyone" in deployment settings.');
    }

    try {
        return JSON.parse(bodyText);
    } catch {
        return { ok: true };
    }
};

const sendEmail = async ({ to, subject, text, html }) => {
    // 1. Prefer HTTPS Email APIs on cloud hosts (Render Free Tier blocks SMTP ports 25/465/587)
    if (process.env.BREVO_API_KEY) {
        return await sendViaBrevo({ to, subject, text, html });
    }

    if (process.env.RESEND_API_KEY) {
        return await sendViaResend({ to, subject, text, html });
    }

    if (process.env.EMAIL_WEBHOOK_URL) {
        return await sendViaWebhook({ to, subject, text, html });
    }

    // 2. Fallback to SMTP (works locally or on hosts allowing outbound SMTP)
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
