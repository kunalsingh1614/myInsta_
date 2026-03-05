import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
    service: "Gmail",
    port: 465,
    secure: true, 
    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASS,
    },
});


const sendEmail = async (toEmail, otp) => {
    const info = await transporter.sendMail({
        from: '"MyInsta_ Support" <myinsta1614@gmail.com>',
        to: toEmail,
        subject: "Your Password Reset OTP",
        text: `Your OTP for password reset is ${otp}. It will expire in 5 minutes.`,
        html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Password Reset Request</h2>
        <p>Your OTP for resetting your password is:</p>
        
        <div style="
            font-size: 28px;
            font-weight: bold;
            letter-spacing: 4px;
            margin: 20px 0;
            color: #2c3e50;
        ">
          ${otp}
        </div>

        <p>This OTP is valid for <strong>5 minutes</strong>.</p>
        <p>If you did not request this, please ignore this email.</p>

        <br/>
        <p>Thanks,<br/>MyInsta_ Team</p>
      </div>
    `
    });

    console.log("Message sent:", info.messageId);
};

export default sendEmail