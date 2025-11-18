import crypto from "crypto";

/**
 * Generate random 6-digit OTP
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Generate OTP expiry time (5 minutes from now by default)
 * @param {number} minutes - Minutes until expiry (default: 5)
 * @returns {Date} Expiry datetime
 */
export const getOTPExpiryTime = (minutes = 5) => {
  return new Date(Date.now() + minutes * 60 * 1000);
};

/**
 * Check if OTP is expired
 * @param {Date} expiryTime - OTP expiry datetime
 * @returns {boolean} true if expired, false if valid
 */
export const isOTPExpired = (expiryTime) => {
  return new Date() > new Date(expiryTime);
};

/**
 * Generate verification token (32 bytes hex)
 * @returns {string} Random verification token
 */
export const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export default {
  generateOTP,
  getOTPExpiryTime,
  isOTPExpired,
  generateVerificationToken,
};
