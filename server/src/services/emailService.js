import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Every email goes through here. If Gmail/SMTP fails, the real reason
// (e.g. "535 BadCredentials") is logged on the server only, and the caller
// gets a friendly error that is safe to show in the UI.
const EMAIL_SEND_FAILED = "EMAIL_SEND_FAILED";

const deliver = async (mail) => {
  try {
    await transporter.sendMail(mail);
  } catch (error) {
    console.error("[email] send failed:", error.code, error.message);
    const friendly = new Error(
      "We couldn't send the email right now. Please try again later.",
    );
    friendly.code = EMAIL_SEND_FAILED;
    friendly.statusCode = 503;
    throw friendly;
  }
};

const sendPasswordResetOTP = async (email, otp) => {
  await deliver({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "BallotCircle Password Reset OTP",
    text: `Your BallotCircle password reset OTP is ${otp}. It will expire in 10 minutes.`,
  });
};

const sendStudentInvitation = async (email, activationLink, teacherName) => {
  await deliver({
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

export { sendPasswordResetOTP, sendStudentInvitation, EMAIL_SEND_FAILED };
