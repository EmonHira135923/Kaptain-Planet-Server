import { getUsers } from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import { ObjectId } from "mongodb";

// ================= UPLOAD FROM BUFFER =================
const uploadFromBuffer = (buffer, folder = "users") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

// ================= MY PROFILE =================
export const getMyProfile = async (req, res) => {
  try {
    const userCollection = getUsers();
    const user = await userCollection.findOne(
      { _id: new ObjectId(req.user._id) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, user });
  } catch {
    res.status(500).json({ success: false });
  }
};

// ================= UPDATE MY PROFILE =================
export const updateMyProfile = async (req, res) => {
  try {
    const userCollection = getUsers();
    const { phone } = req.body;

    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized user" });
    }

    const user = await userCollection.findOne({ _id: new ObjectId(userId) });

    let updateData = { updatedAt: new Date() };
    if (phone) updateData.phone = phone;

    if (req.file && req.file.buffer) {
      // আগের image delete
      if (user?.image?.public_id) {
        await cloudinary.uploader.destroy(user.image.public_id);
      }

      // buffer থেকে upload
      const img = await uploadFromBuffer(req.file.buffer, "users");
      updateData.image = {
        url: img.secure_url,
        public_id: img.public_id,
      };
    }

    if (Object.keys(updateData).length === 1) {
      return res.status(400).json({ success: false, message: "Nothing to update" });
    }

    await userCollection.updateOne(
      { _id: new ObjectId(userId) },
      { $set: updateData }
    );

    res.json({ success: true, message: "Profile updated" });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
