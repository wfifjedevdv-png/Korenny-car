const express = require("express");
  const nodemailer = require("nodemailer");
  const cors = require("cors");
  
  const app = express();
  app.use(cors());
  app.use(express.json());
  
  // تخزين مؤقت للرموز
  const otpStore = {};
  
  // إعداد Gmail (من Environment Variables)
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  
  // توليد رمز
  function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
  
  // إرسال رمز التحقق
  app.post("/send-otp", async (req, res) => {
    try {
      const { email } = req.body;
      const otp = generateOTP();
  
      otpStore[email] = otp;
  
      await transporter.sendMail({
        from: `"Mouhamed Motors" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "رمز التحقق",
        html: `
          <h2>رمز التحقق</h2>
          <p>رمزك هو:</p>
          <h1>${otp}</h1>
          <p>صالح لمدة قصيرة</p>
        `
      });
  
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false });
    }
  });
  
  // التحقق من الرمز
  app.post("/verify-otp", (req, res) => {
    const { email, otp } = req.body;
  
    if (otpStore[email] === otp) {
      delete otpStore[email];
      return res.json({ success: true });
    }
  
    res.status(400).json({ success: false });
  });
  
  // تشغيل السيرفر
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log("OTP server running on port " + PORT);
  });