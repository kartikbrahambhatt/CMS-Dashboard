const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Extract the Cloudinary public_id from a hosted upload URL and delete it.
 * Swallows cleanup errors so missing/legacy images never block DB updates.
 */
const destroyCloudinaryImage = async (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') return;
  if (!imageUrl.includes('res.cloudinary.com') || !imageUrl.includes('/upload/')) {
    return;
  }

  try {
    const uploadPart = imageUrl.split('/upload/')[1];
    if (!uploadPart) return;

    const withoutVersion = uploadPart.replace(/^v\d+\//, '');
    const publicId = withoutVersion.replace(/\.[^/.]+$/, '');

    if (publicId) {
      await cloudinary.uploader.destroy(decodeURIComponent(publicId));
    }
  } catch (err) {
    console.warn('Cloudinary cleanup warning:', err.message);
  }
};

cloudinary.destroyCloudinaryImage = destroyCloudinaryImage;

module.exports = cloudinary;