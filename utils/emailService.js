import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Configure Gmail SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Test email configuration
transporter.verify((error, success) => {
  if (error) {
    console.log("❌ Email service error:", error.message);
  } else {
    console.log("✅ Email service ready");
  }
});

/**
 * Send account creation confirmation email
 */
export const sendAccountCreationEmail = async (email, role, userName) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "✅ Account Created Successfully - RUET ETE Course Management",
    html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8f9ff;">
                <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #1e40af; margin: 0;">RUET</h1>
                        <p style="color: #6b7280; margin: 5px 0 0 0;">Electronics and Telecommunication Engineering</p>
                    </div>
                    
                    <h2 style="color: #1e3a8a; margin-bottom: 20px;">Welcome to RUET Course Management System!</h2>
                    
                    <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
                        Dear <strong>${userName || "User"}</strong>,
                    </p>
                    
                    <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
                        Your account has been successfully created as a <strong>${role}</strong>.
                    </p>
                    
                    <div style="background-color: #f0f4ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0; border-radius: 6px;">
                        <p style="margin: 0; color: #1e40af;"><strong>Account Details:</strong></p>
                        <ul style="color: #374151; margin: 10px 0 0 0; padding-left: 20px;">
                            <li>Email: ${email}</li>
                            <li>Role: ${
                              role.charAt(0).toUpperCase() + role.slice(1)
                            }</li>
                            <li>Created: ${new Date().toLocaleDateString()}</li>
                        </ul>
                    </div>
                    
                    <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
                        You can now log in to the system using your email and password.
                    </p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:5000/index.html" style="background-color: #1e40af; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                            Login to Dashboard
                        </a>
                    </div>
                    
                    <p style="color: #6b7280; font-size: 12px; margin-top: 30px; border-top: 1px solid #e6e9ee; padding-top: 20px;">
                        <strong>Note:</strong> If you did not create this account, please contact the administrator immediately.
                    </p>
                    
                    <p style="color: #6b7280; font-size: 12px; margin-top: 10px;">
                        This is an automated email. Please do not reply.
                    </p>
                </div>
            </div>
        `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("✅ Account creation email sent to:", email);
    return true;
  } catch (error) {
    console.error("❌ Error sending account creation email:", error);
    return false;
  }
};

/**
 * Send OTP for password reset
 */
export const sendPasswordResetOTP = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "🔐 Password Reset OTP - RUET ETE",
    html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8f9ff;">
                <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    
                    <h2 style="color: #1e3a8a; margin-bottom: 20px;">Password Reset Request</h2>
                    
                    <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
                        You requested to reset your password. Use the OTP below to proceed.
                    </p>
                    
                    <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 6px; text-align: center;">
                        <p style="margin: 0; color: #92400e; font-size: 12px;">Your OTP (Valid for 5 minutes)</p>
                        <p style="margin: 10px 0 0 0; color: #78350f; font-size: 32px; font-weight: bold; letter-spacing: 3px; font-family: 'Courier New', monospace;">
                            ${otp}
                        </p>
                    </div>
                    
                    <p style="color: #6b7280; font-size: 14px; margin-bottom: 15px;">
                        <strong>⏰ This OTP will expire in 5 minutes.</strong>
                    </p>
                    
                    <p style="color: #dc2626; font-size: 12px; margin-bottom: 15px;">
                        ⚠️ Do not share this OTP with anyone. RUET administrators will never ask for your OTP.
                    </p>
                    
                    <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
                        If you did not request a password reset, please ignore this email.
                    </p>
                    
                    <p style="color: #6b7280; font-size: 12px; margin-top: 30px; border-top: 1px solid #e6e9ee; padding-top: 20px;">
                        This is an automated email. Please do not reply.
                    </p>
                </div>
            </div>
        `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("✅ OTP email sent to:", email);
    return true;
  } catch (error) {
    console.error("❌ Error sending OTP email:", error);
    return false;
  }
};

/**
 * Send email verification link
 */
export const sendEmailVerificationEmail = async (email, verificationLink) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "✉️ Verify Your Email - RUET ETE",
    html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8f9ff;">
                <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    
                    <h2 style="color: #1e3a8a; margin-bottom: 20px;">Verify Your Email Address</h2>
                    
                    <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
                        Please verify your email address to complete your account setup.
                    </p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationLink}" style="background-color: #06b6d4; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                            Verify Email
                        </a>
                    </div>
                    
                    <p style="color: #6b7280; font-size: 12px;">
                        This link will expire in 24 hours.
                    </p>
                    
                    <p style="color: #6b7280; font-size: 12px; margin-top: 20px; border-top: 1px solid #e6e9ee; padding-top: 20px;">
                        This is an automated email. Please do not reply.
                    </p>
                </div>
            </div>
        `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("✅ Verification email sent to:", email);
    return true;
  } catch (error) {
    console.error("❌ Error sending verification email:", error);
    return false;
  }
};

export default {
  sendAccountCreationEmail,
  sendPasswordResetOTP,
  sendEmailVerificationEmail,
};

/**
 * Send notice notification to students
 */
export const sendNoticeEmailNotification = async (
  studentEmails,
  noticeData
) => {
  if (!studentEmails || studentEmails.length === 0) {
    console.log("⚠️ No student emails to send notice notification");
    return false;
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: studentEmails.join(","),
    subject: `📢 New Notice: ${noticeData.title} - RUET ETE`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8f9ff;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          
          <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #f0f4ff; padding-bottom: 20px;">
            <h1 style="color: #1e40af; margin: 0;">RUET Course Management System</h1>
            <p style="color: #6b7280; margin: 5px 0 0 0;">📢 New Notice Posted</p>
          </div>
          
          <div style="background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="margin: 0 0 10px 0;">${noticeData.title}</h2>
            <p style="margin: 0; font-size: 14px; opacity: 0.9;">Posted on: ${new Date(
              noticeData.createdAt
            ).toLocaleString()}</p>
          </div>
          
          <div style="background-color: #f8f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin-bottom: 20px;">
            <h3 style="color: #1e40af; margin-top: 0;">Notice Details:</h3>
            <p style="color: #374151; line-height: 1.8; white-space: pre-wrap; word-wrap: break-word;">
              ${noticeData.description}
            </p>
          </div>
          
          ${
            noticeData.fileUrl
              ? `
            <div style="background-color: #f0f9ff; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #0284c7;">
              <p style="margin: 0 0 10px 0; color: #1e40af; font-weight: 600;">📎 Attachment:</p>
              <a href="http://localhost:5000${noticeData.fileUrl}" style="background-color: #0284c7; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Download Attachment
              </a>
            </div>
          `
              : ""
          }
          
          <div style="background-color: #f0fdf4; padding: 15px; border-radius: 8px; border-left: 4px solid #16a34a; margin-bottom: 20px;">
            <p style="margin: 0; color: #166534; font-size: 14px;">
              <strong>ℹ️ Note:</strong> This is an important notice from your course instructor. Please read it carefully.
            </p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="http://localhost:5000/studentDashboard.html" style="background-color: #1e40af; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              View in Dashboard
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 12px; margin-top: 30px; border-top: 1px solid #e6e9ee; padding-top: 20px;">
            This is an automated email. Please do not reply to this email.
          </p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(
      `✅ Notice email sent to ${studentEmails.length} students:`,
      noticeData.title
    );
    return true;
  } catch (error) {
    console.error("❌ Error sending notice email:", error);
    return false;
  }
};

/**
 * Send routine update notification to students
 */
export const sendRoutineUpdateEmailNotification = async (
  studentEmails,
  routineData
) => {
  if (!studentEmails || studentEmails.length === 0) {
    console.log("⚠️ No student emails to send routine update notification");
    return false;
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: studentEmails.join(","),
    subject: `📅 Class Routine Updated - RUET ETE`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8f9ff;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          
          <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #f0f4ff; padding-bottom: 20px;">
            <h1 style="color: #1e40af; margin: 0;">RUET Course Management System</h1>
            <p style="color: #6b7280; margin: 5px 0 0 0;">📅 Routine Update Notification</p>
          </div>
          
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="margin: 0 0 10px 0;">Class Routine Has Been Updated</h2>
            <p style="margin: 0; font-size: 14px; opacity: 0.9;">Updated on: ${new Date().toLocaleString()}</p>
          </div>
          
          <div style="background-color: #f8f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin-bottom: 20px;">
            <h3 style="color: #1e40af; margin-top: 0;">Routine Details:</h3>
            <ul style="color: #374151; line-height: 1.8; margin: 0; padding-left: 20px;">
              <li><strong>Series:</strong> ${routineData.series || "All"}</li>
              <li><strong>Day:</strong> ${routineData.day || "N/A"}</li>
              <li><strong>Course:</strong> ${routineData.course || "N/A"}</li>
              <li><strong>Teacher:</strong> ${routineData.teacher || "N/A"}</li>
              <li><strong>Time:</strong> ${routineData.time || "N/A"}</li>
            </ul>
          </div>
          
          <div style="background-color: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin-bottom: 20px;">
            <p style="margin: 0; color: #92400e; font-size: 14px;">
              <strong>⚠️ Important:</strong> Please check your dashboard for the complete updated routine.
            </p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="http://localhost:5000/studentDashboard.html" style="background-color: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              View Updated Routine
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 12px; margin-top: 30px; border-top: 1px solid #e6e9ee; padding-top: 20px;">
            This is an automated email. Please do not reply to this email.
          </p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(
      `✅ Routine update email sent to ${studentEmails.length} students`
    );
    return true;
  } catch (error) {
    console.error("❌ Error sending routine update email:", error);
    return false;
  }
};

/**
 * Send bulk email notification
 */
export const sendBulkEmailNotification = async (
  studentEmails,
  subject,
  htmlContent
) => {
  if (!studentEmails || studentEmails.length === 0) {
    console.log("⚠️ No student emails provided");
    return false;
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: studentEmails.join(","),
    subject: subject,
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(
      `✅ Bulk email sent to ${studentEmails.length} recipients: ${subject}`
    );
    return true;
  } catch (error) {
    console.error("❌ Error sending bulk email:", error);
    return false;
  }
};
