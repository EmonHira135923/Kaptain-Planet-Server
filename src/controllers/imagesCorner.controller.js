import multer from "multer";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";
import { getImage } from "../config/db.js";

// ---------------- Multer ----------------
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
});

// ---------------- Cloudinary helper ----------------
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: "image_corner" }, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

// ---------------- GET all images for a project ----------------
export const getProjectImages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const imageCollection = getImage();
    console.log("Project",projectId)

    const images = await imageCollection.find({ project_id: projectId }).sort({ created_at: 1 }).toArray();
    res.status(200).send({
        message:"Your All Images Here.",
        success:true,
         images 
        });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to fetch images",
        success:false,
        err:err.message
     });
  }
};

// ---------------- POST upload images (max 10 per upload) ----------------
export const uploadProjectImages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const imageCollection = getImage();
    const files = req.files || [];
    if (files.length === 0) return res.status(400).json({ message: "No files uploaded" });
    if (files.length > 10) return res.status(400).json({ message: "Max 10 files per upload" });

    const uploaded = [];
    for (let file of files) {
      const result = await uploadToCloudinary(file.buffer);
      uploaded.push({
        project_id: projectId,
        url: result.secure_url,
        public_id: result.public_id,
        created_at: new Date(),
        updated_at: null
      });
    }

    const saved = await imageCollection.insertMany(uploaded);
    res.status(201).send({ 
        message:"images created successfully",
        success: true, images: saved });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Upload failed",success:false,err:err.message });
  }
};