// utils/sendEmail.js
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

// Configura el transportador SMTP para Gmail
const transporter = nodemailer.createTransport({
    service: 'gmail', // Esto simplifica la configuración para Gmail
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

const sendEmail = async (to, subject, htmlContent) => {
    // ... el resto de tu código es igual
    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: to,
        subject: subject,
        html: htmlContent
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('✅ Mensaje enviado con éxito');
        return true;
    } catch (error) {
        console.error('❌ Error al enviar el correo:', error.message);
        return false;
    }
};

module.exports = sendEmail;