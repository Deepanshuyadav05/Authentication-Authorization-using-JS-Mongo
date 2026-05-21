import nodemailer from 'nodemailer'
import 'dotenv/config'

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

const sendEmail = async (to, subject, html ) => {
    await transporter.sendMail({
        from: `${process.env.SMTP_USER}`,
        to: 'deepkhola1811@gmail.com',
        subject: "Test Email",
        html : `<p>Please click on the following link to verify your email: </p>`,
    })
}

const sendVerificationEmail = async (to, verificationEmailUrl) => {
    await transporter.sendMail({
        from: `${process.env.SMTP_USER}`,
        to: 'deepkhola1811@gmail.com',
        subject: "Email Verification",
        html: `<p>Please click on the following link to verify your email: ${verificationEmailUrl}</p>`,
    })
}

const sendResetPasswordEmail = async (to, resetPasswordUrl) => {
    await transporter.sendMail({
        from: `${process.env.SMTP_USER}`,
        to: 'deepkhola1811@gmail.com',
        subject: "Reset password",
        html: `<p>Please click on the following link to reset your password: ${resetPasswordUrl}</p>`,
    })
}



export {sendEmail, sendVerificationEmail, sendResetPasswordEmail}