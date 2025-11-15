const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Log the loaded Cloudinary config (mask the api_key for safety)
try {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || '<not-set>';
  const apiKey = process.env.CLOUDINARY_API_KEY || '<not-set>';
  const maskedKey = apiKey.length > 4 ? `****${apiKey.slice(-4)}` : apiKey;
  console.log(`Cloudinary configured: cloud_name=${cloudName}, api_key=${maskedKey}`);
} catch (e) {
  // ignore logging errors
}

module.exports = cloudinary;
