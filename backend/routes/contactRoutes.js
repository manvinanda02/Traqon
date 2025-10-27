const express = require("express");
const mailgun = require("mailgun-js");
const router = express.Router();

// Contact form submission route
router.post("/", async (req, res) => {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !phone || !message) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const mg = mailgun({
            apiKey: process.env.MAILGUN_API_KEY,
            domain: process.env.MAILGUN_DOMAIN,
        });

        const data = {
            from: `Contact Form <postmaster@${process.env.MAILGUN_DOMAIN}>`,
            to: process.env.CONTACT_RECEIVER,
            subject: "New Contact Form Submission",
            text: `You have a new contact form submission:

Name: ${name}
Email: ${email}
Phone: ${phone}
Message: ${message}`,
        };

        console.log("📧 Sending email with data:", data);

        await mg.messages().send(data);
        res.status(200).json({ message: "Contact details sent successfully" });
    } catch (error) {
        console.error("❌ Error sending contact email:", error);
        console.error("Error details:", {
            message: error.message,
            stack: error.stack,
            response: error.response,
        });
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;