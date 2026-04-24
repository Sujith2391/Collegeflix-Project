const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

const getEnv = (key) => process.env[key] ? process.env[key].trim() : "";

cloudinary.config({
    cloud_name: getEnv('CLOUDINARY_CLOUD_NAME'),
    api_key: getEnv('CLOUDINARY_API_KEY'),
    api_secret: getEnv('CLOUDINARY_API_SECRET'),
});

console.log("----- Cloudinary Config Debug -----");
console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("API Key Present:", !!process.env.CLOUDINARY_API_KEY);
console.log("API Secret Present:", !!process.env.CLOUDINARY_API_SECRET);
console.log("-----------------------------------");

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'collegeflix',
        resource_type: 'auto', // Allows uploading both images and videos
        allowed_formats: ['jpg', 'png', 'jpeg', 'mp4', 'mov', 'webp'],
    },
});

module.exports = {
    cloudinary,
    storage,
};
