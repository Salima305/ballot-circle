import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const sendPasswordResetOTP = async (email, otp) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "BallotCircle Password Reset OTP",
    text: `Your BallotCircle password reset OTP is ${otp}. It will expire in 10 minutes.`,
  });
};

const sendStudentInvitation = async (email, activationLink, teacherName) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Activate your BallotCircle student account",
    text: `Hello,
      ${teacherName} has invited you to join BallotCircle.
      Activate your account by opening this link:
      ${activationLink}
      
      This invitation expires in 48 hours.`,
  });
};

export { sendPasswordResetOTP, sendStudentInvitation };
