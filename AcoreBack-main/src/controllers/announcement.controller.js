// import Announcement from "../models/announcement.model.js";

// export const createAnnouncement = async (req, res) => {
//   try {
//     const {
//       title,
//       description,
//       createdBy,
//       department,
//       expiryDate,
//       attachments,
//     } = req.body;

//     if (!title || !description || !createdBy || !expiryDate) {
//       return res.status(400).json({
//         status: false,
//         message: "Please provide all required fields.",
//       });
//     }

//     const announcement = await Announcement.create({
//       title,
//       description,
//       createdBy,
//       department: department || "all",
//       expiryDate,
//       attachments: attachments || [],
//     });

//     res.status(201).json({
//       status: true,
//       message: "Announcement created successfully.",
//       data: announcement,
//     });
//   } catch (error) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };

// export const getAllAnnouncements = async (req, res) => {
//   try {
//     const announcements = await Announcement.find().sort({ createdAt: -1 });
//     if (!announcements) {
//       return res
//         .status(404)
//         .json({ status: false, message: "There is no Announcement." });
//     }
//     res
//       .status(200)
//       .json({ status: true, count: announcements.length, data: announcements });
//   } catch {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };

// export const updateAnnouncement = async (req, res) => {
//   try {
//     const updatedFields = req.body;

//     const announcement = await Announcement.findByIdAndUpdate(
//       req.params.id,
//       updatedFields,
//       { new: true }
//     );

//     if (!announcement) {
//       return res
//         .status(404)
//         .json({ status: false, message: "Announcement not found." });
//     }

//     res.status(201).json({
//       status: true,
//       message: "Announcement updated successfully.",
//       data: announcement,
//     });
//   } catch (erroe) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };

// export const deleteAnnouncement = async (req, res) => {
//   try {
//     const id = req.params.id;

//     const announcement = await Announcement.findByIdAndDelete(id);
//     if (!announcement) {
//       return res
//         .status(404)
//         .json({ status: false, message: "Announcement not found." });
//     }

//     res
//       .status(200)
//       .json({ status: true, message: "Announcement deleted successfully." });
//   } catch (error) {
//     res.status(500).json({
//       status: false,
//       message: "Internal server error",
//       error: error.message,
//     });
//   }
// };

// export const getActiveAnnouncements = async (req, res) => {
//   try {
//     const today = new Date();
//     const announcements = await Announcement.find({
//       expiryDate: { $gte: today },
//     }).sort({ createdAt: -1 });

//     res
//       .status(200)
//       .json({ status: true, count: announcements.length, data: announcements });
//   } catch (error) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };


// 9999999999999999999999999999





// import Announcement from "../models/announcement.model.js";
// import cloudinary from "../config/cloudinary.config.js";
// import fs from 'fs';

// export const createAnnouncement = async (req, res) => {
//   try {
//     const {
//       title,
//       description,
//       createdBy = "Admin",
//       department = "all",
//       expiryDate,
//       priority = "Medium",
//       status = "active"
//     } = req.body;

//     if (!title || !description) {
//       return res.status(400).json({
//         status: false,
//         message: "Title and description are required.",
//       });
//     }

//     // Set default expiry date if not provided (30 days from now)
//     const expiry = expiryDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

//     let imageUrl = "https://images.unsplash.com/photo-1551288049-bebda4e38f71";
    
//     // Upload image to Cloudinary if provided
//     if (req.files && req.files.image) {
//       try {
//         const imageFile = Array.isArray(req.files.image) ? req.files.image[0] : req.files.image;
//         const result = await cloudinary.uploader.upload(imageFile.path, {
//           folder: 'announcements',
//         });
//         imageUrl = result.secure_url;
        
//         // Remove temp file
//         fs.unlinkSync(imageFile.path);
//       } catch (uploadError) {
//         console.error('Image upload error:', uploadError);
//         // Continue with default image if upload fails
//       }
//     }

//     // Handle multiple attachments
//     let attachments = [];
//     if (req.files && req.files.attachments) {
//       const files = Array.isArray(req.files.attachments) ? req.files.attachments : [req.files.attachments];
      
//       for (const file of files) {
//         try {
//           const result = await cloudinary.uploader.upload(file.path, {
//             folder: 'announcements/attachments',
//             resource_type: 'auto'
//           });
//           attachments.push({
//             url: result.secure_url,
//             fileName: file.originalname,
//             fileType: file.mimetype
//           });
          
//           // Remove temp file
//           fs.unlinkSync(file.path);
//         } catch (uploadError) {
//           console.error('Attachment upload error:', uploadError);
//           // Skip this attachment if upload fails
//         }
//       }
//     }

//     const announcement = await Announcement.create({
//       title,
//       description,
//       createdBy,
//       department,
//       expiryDate: expiry,
//       imageUrl,
//       attachments,
//       priority,
//       status,
//       views: 0
//     });

//     res.status(201).json({
//       status: true,
//       message: "Announcement created successfully.",
//       data: announcement,
//     });
//   } catch (error) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };

// export const getAllAnnouncements = async (req, res) => {
//   try {
//     const announcements = await Announcement.find().sort({ createdAt: -1 });
//     if (!announcements || announcements.length === 0) {
//       return res
//         .status(200)
//         .json({ status: true, count: 0, data: [] });
//     }
//     res
//       .status(200)
//       .json({ status: true, count: announcements.length, data: announcements });
//   } catch (error) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };

// export const updateAnnouncement = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const updatedFields = { ...req.body };

//     // Upload new image if provided
//     if (req.file) {
//       try {
//         const result = await cloudinary.uploader.upload(req.file.path, {
//           folder: 'announcements',
//         });
//         updatedFields.imageUrl = result.secure_url;
        
//         // Remove temp file
//         fs.unlinkSync(req.file.path);
//       } catch (uploadError) {
//         console.error('Image upload error:', uploadError);
//         // Keep existing image if upload fails
//       }
//     }

//     const announcement = await Announcement.findByIdAndUpdate(
//       id,
//       updatedFields,
//       { new: true, runValidators: true }
//     );

//     if (!announcement) {
//       return res
//         .status(404)
//         .json({ status: false, message: "Announcement not found." });
//     }

//     res.status(200).json({
//       status: true,
//       message: "Announcement updated successfully.",
//       data: announcement,
//     });
//   } catch (error) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };

// export const deleteAnnouncement = async (req, res) => {
//   try {
//     const id = req.params.id;

//     const announcement = await Announcement.findByIdAndDelete(id);
//     if (!announcement) {
//       return res
//         .status(404)
//         .json({ status: false, message: "Announcement not found." });
//     }

//     // Optional: Delete images from Cloudinary if needed
//     // You can add Cloudinary deletion logic here

//     res
//       .status(200)
//       .json({ status: true, message: "Announcement deleted successfully." });
//   } catch (error) {
//     res.status(500).json({
//       status: false,
//       message: "Internal server error",
//       error: error.message,
//     });
//   }
// };

// export const getActiveAnnouncements = async (req, res) => {
//   try {
//     const today = new Date();
//     const announcements = await Announcement.find({
//       expiryDate: { $gte: today },
//       status: 'active'
//     }).sort({ createdAt: -1 });

//     res
//       .status(200)
//       .json({ status: true, count: announcements.length, data: announcements });
//   } catch (error) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };

// // Optional: Increment views API
// export const incrementViews = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const announcement = await Announcement.findByIdAndUpdate(
//       id,
//       { $inc: { views: 1 } },
//       { new: true }
//     );
    
//     if (!announcement) {
//       return res.status(404).json({ status: false, message: "Announcement not found" });
//     }
    
//     res.status(200).json({ status: true, views: announcement.views });
//   } catch (error) {
//     res.status(500).json({ status: false, message: error.message });
//   }
// };




import Announcement from "../models/announcement.model.js";
import cloudinary from "../config/cloudinary.js"; // ✅ Correct import
import fs from 'fs';
import path from 'path';

// Helper function for Cloudinary upload with fallback
const uploadFile = async (file, fileType = 'image') => {
  try {
    // Check if Cloudinary credentials are available
    if (!process.env.CLOUDINARY_CLOUD_NAME || 
        !process.env.CLOUDINARY_API_KEY || 
        !process.env.CLOUDINARY_API_SECRET ||
        process.env.CLOUDINARY_CLOUD_NAME === 'demo') {
      
      // Fallback: Save file locally
      return saveFileLocally(file, fileType);
    }
    
    // Try Cloudinary upload
    const folder = fileType === 'image' ? 'announcements/images' : 'announcements/attachments';
    const result = await cloudinary.uploader.upload(file.path, {
      folder: folder,
      resource_type: 'auto'
    });
    
    // Delete temp file after successful upload
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    
    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id
    };
    
  } catch (error) {
    console.error(`❌ ${fileType} upload error:`, error.message);
    
    // Fallback to local storage if Cloudinary fails
    return saveFileLocally(file, fileType);
  }
};

// Local file storage fallback
const saveFileLocally = (file, fileType = 'image') => {
  try {
    const folder = fileType === 'image' ? 'uploads/images' : 'uploads/attachments';
    
    // Create folder if not exists
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }
    
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileName = file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname);
    const filePath = path.join(folder, fileName);
    
    // Move file to destination
    fs.renameSync(file.path, filePath);
    
    // Return relative URL
    const relativeUrl = `/${folder}/${fileName}`;
    
    return {
      success: true,
      url: relativeUrl,
      localPath: filePath
    };
    
  } catch (error) {
    console.error(`❌ Local file save error:`, error);
    return {
      success: false,
      error: error.message
    };
  }
};

export const createAnnouncement = async (req, res) => {
  try {
    const {
      title,
      description,
      createdBy,
      department,
      expiryDate,
      attachments: attachmentsData,
    } = req.body;

    if (!title || !description || !createdBy || !expiryDate) {
      return res.status(400).json({
        status: false,
        message: "Please provide all required fields.",
      });
    }

    let imageUrl = "https://images.unsplash.com/photo-1551288049-bebda4e38f71";
    
    // Upload image if provided
    if (req.files && req.files.image) {
      try {
        const imageFile = Array.isArray(req.files.image) ? req.files.image[0] : req.files.image;
        console.log("📸 Processing image:", imageFile.originalname);
        
        const uploadResult = await uploadFile(imageFile, 'image');
        
        if (uploadResult.success) {
          if (uploadResult.url.startsWith('/')) {
            imageUrl = `http://localhost:5000${uploadResult.url}`;
          } else {
            imageUrl = uploadResult.url;
          }
          console.log("✅ Image processed successfully:", imageUrl);
        }
      } catch (error) {
        console.error('❌ Image processing error:', error);
      }
    }

    // Handle attachments
    let attachments = [];
    if (attachmentsData && typeof attachmentsData === 'string') {
      try {
        attachments = JSON.parse(attachmentsData);
      } catch (e) {
        console.log("Could not parse attachments data");
      }
    }
    
    // Process file attachments if any
    if (req.files && req.files.attachments) {
      const files = Array.isArray(req.files.attachments) ? req.files.attachments : [req.files.attachments];
      
      for (const file of files) {
        try {
          console.log("📄 Processing attachment:", file.originalname);
          
          const uploadResult = await uploadFile(file, 'attachment');
          
          if (uploadResult.success) {
            let fileUrl = uploadResult.url;
            if (fileUrl.startsWith('/')) {
              fileUrl = `http://localhost:5000${fileUrl}`;
            }
            
            attachments.push({
              url: fileUrl,
              fileName: file.originalname,
              fileType: file.mimetype
            });
          }
        } catch (error) {
          console.error('❌ Attachment processing error:', error);
        }
      }
    }

    const announcement = await Announcement.create({
      title,
      description,
      createdBy,
      department: department || "all",
      expiryDate,
      imageUrl,
      attachments: attachments || [],
      views: 0,
      priority: req.body.priority || "Medium",
      status: req.body.status || "active"
    });

    res.status(201).json({
      status: true,
      message: "Announcement created successfully.",
      data: announcement,
    });
  } catch (error) {
    console.error("❌ Create announcement error:", error);
    res.status(500).json({ status: false, message: error.message });
  }
};

export const getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    if (!announcements) {
      return res
        .status(404)
        .json({ status: false, message: "There is no Announcement." });
    }
    res
      .status(200)
      .json({ status: true, count: announcements.length, data: announcements });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const updatedFields = req.body;

    // Handle image upload if provided
    if (req.file) {
      try {
        const uploadResult = await uploadFile(req.file, 'image');
        
        if (uploadResult.success) {
          let imageUrl = uploadResult.url;
          if (imageUrl.startsWith('/')) {
            imageUrl = `http://localhost:5000${imageUrl}`;
          }
          updatedFields.imageUrl = imageUrl;
        }
      } catch (error) {
        console.error('❌ Image update error:', error);
      }
    }

    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      updatedFields,
      { new: true }
    );

    if (!announcement) {
      return res
        .status(404)
        .json({ status: false, message: "Announcement not found." });
    }

    res.status(201).json({
      status: true,
      message: "Announcement updated successfully.",
      data: announcement,
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const id = req.params.id;

    const announcement = await Announcement.findByIdAndDelete(id);
    if (!announcement) {
      return res
        .status(404)
        .json({ status: false, message: "Announcement not found." });
    }

    res
      .status(200)
      .json({ status: true, message: "Announcement deleted successfully." });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getActiveAnnouncements = async (req, res) => {
  try {
    const today = new Date();
    const announcements = await Announcement.find({
      expiryDate: { $gte: today },
    }).sort({ createdAt: -1 });

    res
      .status(200)
      .json({ status: true, count: announcements.length, data: announcements });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// Add this function if you need it, otherwise remove it from routes
export const getAnnouncementById = async (req, res) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findById(id);
    
    if (!announcement) {
      return res.status(404).json({
        status: false,
        message: "Announcement not found."
      });
    }
    
    res.status(200).json({
      status: true,
      data: announcement
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: error.message
    });
  }
};