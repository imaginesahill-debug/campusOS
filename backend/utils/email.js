const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const sendApprovalEmail = async (email, contestTitle, name) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Registration Approved for ${contestTitle}`,
      html: `
        <h2>Registration Approved!</h2>
        <p>Hi ${name},</p>
        <p>Your registration for <strong>${contestTitle}</strong> has been approved by the admin.</p>
        <p>Get ready to compete!</p>
        <p>Best regards,<br>Campus Contest Platform</p>
      `,
    });
  } catch (error) {
    console.error('Email sending error:', error);
  }
};

const sendRejectionEmail = async (email, contestTitle, name, reason) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Registration Rejected for ${contestTitle}`,
      html: `
        <h2>Registration Update</h2>
        <p>Hi ${name},</p>
        <p>Unfortunately, your registration for <strong>${contestTitle}</strong> has been rejected.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p>Please contact the organizers for more details.</p>
        <p>Best regards,<br>Campus Contest Platform</p>
      `,
    });
  } catch (error) {
    console.error('Email sending error:', error);
  }
};

module.exports = { sendApprovalEmail, sendRejectionEmail };
