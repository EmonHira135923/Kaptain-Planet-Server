import { ObjectId } from "mongodb";
import { getLatestProjectImages } from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";

// Cloudinary upload helper using buffer
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "latest_project_images" },
      (err, result) => {
        if (err) reject(err);
        else resolve(result);
      },
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

// 👉 POST: upload 5 images at once
export const createLatestImages = async (req, res) => {
  try {
    const collection = getLatestProjectImages();
    const files = req.files;

    if (!files || files.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No images uploaded" });
    }

    // Check exactly 5 images
    if (files.length !== 5) {
      return res.status(400).json({
        success: false,
        message: "You must upload exactly 5 images at once",
      });
    }

    const images = [];
    for (const file of files) {
      const result = await uploadToCloudinary(file.buffer); // <--- buffer দিয়ে আপলোড
      images.push({
        imageUrl: result.secure_url,
        public_id: result.public_id,
        createdAt: new Date(),
      });
    }

    await collection.insertMany(images);

    res.status(201).json({
      success: true,
      message: "5 images uploaded successfully",
      images,
    });
  } catch (err) {
    res.status(500).json({
      message: "Image not Uploaded",
      success: false,
      err: err.message,
    });
  }
};

// 👉 GET: show all 5 images
export const getLatestImages = async (req, res) => {
  try {
    const collection = getLatestProjectImages();
    const images = await collection
      .find()
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    res.status(200).json({
      message: "All Five Images Here",
      success: true,
      images,
    });
  } catch (err) {
    res.status(500).json({
      message: "Images not Found",
      success: false,
      err: err.message,
    });
  }
};

export const getLatestImageById = async (req, res) => {
  try {
    const { id } = req.params;
    const collection = getLatestProjectImages();

    const image = await collection.findOne({ _id: new ObjectId(id) });

    if (!image) {
      return res.status(404).json({
        message: "Image not found",
        success: false,
      });
    }

    res.status(200).json({
      message: "Image fetched successfully",
      success: true,
      value: image, // frontend e useQuery এ value নেওয়া হবে
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch image",
      success: false,
      err: err.message,
    });
  }
};

// 👉 UPDATE: update single image (buffer version)
export const updateLatestImage = async (req, res) => {
  try {
    const { id } = req.params;
    const file = req.file;

    if (!file) {
      return res
        .status(400)
        .json({ success: false, message: "No image uploaded" });
    }

    const collection = getLatestProjectImages();

    // পুরানো ছবি ডিলিট করা Cloudinary থেকে
    const oldImage = await collection.findOne({ _id: new ObjectId(id) });
    if (oldImage?.public_id) {
      await cloudinary.uploader.destroy(oldImage.public_id);
    }

    // নতুন ছবি আপলোড (buffer ব্যবহার)
    const result = await uploadToCloudinary(file.buffer);

    // MongoDB update
    const value = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl: result.secure_url, public_id: result.public_id } },
    );

    res.status(200).json({ success: true, message: "Image updated", value });
  } catch (err) {
    res.status(500).json({
      message: "Image not Uploaded",
      success: false,
      err: err.message,
    });
  }
};

// 👉 DELETE: delete single image
export const deleteLatestImage = async (req, res) => {
  try {
    const { id } = req.params;
    const collection = getLatestProjectImages();

    // Find image to delete from Cloudinary
    const image = await collection.findOne({ _id: new ObjectId(id) });
    if (image?.public_id) {
      await cloudinary.uploader.destroy(image.public_id);
    }

    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    res.status(200).json({
      success: true,
      message: "Image deleted",
      result,
    });
  } catch (err) {
    res.status(500).json({
      message: "Image not Uploaded",
      success: false,
      err: err.message,
    });
  }
};
