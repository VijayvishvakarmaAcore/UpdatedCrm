
// import { v2 as cloudinary } from 'cloudinary';
// import dotenv from 'dotenv';
// dotenv.config(); 


// console.log("--- CLOUDINARY DEBUG ---");
// console.log("API Key (from process.env):", process.env.CLOUDINARY_API_KEY); 
// console.log("Cloud Name (from process.env):", process.env.CLOUDINARY_CLOUD_NAME);
// console.log("--- END DEBUG ---");
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
//   secure: true,
// });


// // console.log("tets",cloud_name);

// export default cloudinary;


// 99999999999999999999


import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
dotenv.config(); 

console.log("--- CLOUDINARY DEBUG ---");
console.log("API Key (from process.env):", process.env.CLOUDINARY_API_KEY); 
console.log("Cloud Name (from process.env):", process.env.CLOUDINARY_CLOUD_NAME);
console.log("API Secret:", process.env.CLOUDINARY_API_SECRET ? "✓ Set" : "✗ Missing");

// Check if all credentials are available
const hasAllCredentials = process.env.CLOUDINARY_CLOUD_NAME && 
                         process.env.CLOUDINARY_API_KEY && 
                         process.env.CLOUDINARY_API_SECRET;

if (!hasAllCredentials) {
  console.warn("⚠️ WARNING: Some Cloudinary credentials are missing!");
  console.warn("Images will be saved locally instead of uploading to Cloudinary");
} else {
  console.log("✅ All Cloudinary credentials are set");
}

// Cloudinary configuration with fallback
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
  api_key: process.env.CLOUDINARY_API_KEY || 'dummy_key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'dummy_secret',
  secure: true,
});

// Test connection only if credentials are available
if (hasAllCredentials) {
  cloudinary.api.ping()
    .then(result => {
      console.log("✅ Cloudinary connection successful:", result);
    })
    .catch(error => {
      console.error("❌ Cloudinary connection failed:", error.message);
      console.log("⚠️ System will use local file storage instead");
    });
} else {
  console.log("ℹ️ Cloudinary test skipped - credentials missing");
}

console.log("--- END DEBUG ---");

export default cloudinary;