import multer from "multer";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";
import { getImage } from "../config/db.js";
import { ObjectId } from "mongodb";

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

export const getAllImages = async (req, res) => {
  try {
    const imageCollection = getImage();
    const images = await imageCollection.find({}).sort({ created_at: 1 }).toArray();

    res.status(200).send({
        message:"Your All Images Here.",
        success:true,
         images 
        });
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch images",
        success:false,
        err:err.message
     });
  }
};

export const getImageGallary = async (req, res) => {
  try {
    const imageCollection = getImage();
    const images = await imageCollection.find({}).sort({ created_at: 1 }).limit(20).toArray();

    res.status(200).send({
        message:"Your All Images Here.",
        success:true,
         images 
        });
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch images",
        success:false,
        err:err.message
     });
  }
};


// ---------------- GET all images for a project ----------------
export const getProjectImages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const imageCollection = getImage();
    const images = await imageCollection.find({ project_id: projectId }).sort({ created_at: 1 }).toArray();
    res.status(200).send({
        message:"Project Images Here.",
        success:true,
         images 
        });
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch images",
        success:false,
        err:err.message
     });
  }
};


// Get images by id 
export const getImageById = async (req, res) => {
  try {
    const imageCollection = getImage();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid image ID",success:false });
    }

    const image = await imageCollection.findOne({ _id: new ObjectId(id) });

    if (!image) {
      return res.status(404).send({ message: "Image not found",success:false });
    }

    res.status(200).send({ message:"Give your image",
      success:false,
      image });
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch image",success:false,err:err.message });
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
    res.status(500).send({ message: "Upload failed",success:false,err:err.message });
  }
};

// ---------------- PATCH replace single image ----------------
export const updateProjectImage = async (req, res) => {
  try {
    const imageCollection = getImage();
    const { id } = req.params;
    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid image ID" });

    const image = await imageCollection.findOne({ _id: new ObjectId(id) });
    if (!image) return res.status(404).json({ message: "Image not found" });
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    // upload new file
    const result = await uploadToCloudinary(req.file.buffer);

    // delete old image
    await cloudinary.uploader.destroy(image.public_id);

    // update DB
    await imageCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: {
          url: result.secure_url,
          public_id: result.public_id,
          updated_at: new Date()
        }
      }
    );

    res.status(200).send({ success: true, image: { ...image, url: result.secure_url, public_id: result.public_id, updated_at: new Date() } });
  } catch (err) {
    res.status(500).send({ message: "Update Failed",
        success:false,
        err:err.message
     });
  }
};


// ---------------- DELETE single image ----------------
export const deleteProjectImage = async (req, res) => {
  try {
    const imageCollection = getImage();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid image ID" });

    const image = await imageCollection.findOne({ _id: new ObjectId(id) });
    if (!image) return res.status(404).json({ message: "Image not found" });

    // delete from Cloudinary
    await cloudinary.uploader.destroy(image.public_id);

    // delete from DB
   const result =  await imageCollection.deleteOne({ _id: new ObjectId(id) });

    res.status(200).send({ success: true, message: "Image deleted",result });
  } catch (err) {
    res.status(500).send({ message: "Failed to images deleted",
        success:false,
        err:err.message
     });
  }
};