import { getUsers } from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import { ObjectId } from "mongodb";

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

    const user = await userCollection.findOne({
      _id: new ObjectId(req.user._id)
    });

    let updateData = { phone, updatedAt: new Date() };

    if (req.file) {
      if (user?.image?.public_id) {
        await cloudinary.uploader.destroy(user.image.public_id);
      }

      const img = await cloudinary.uploader.upload(req.file.path, {
        folder: "users"
      });

      updateData.image = {
        url: img.secure_url,
        public_id: img.public_id
      };
    }

    await userCollection.updateOne(
      { _id: new ObjectId(req.user._id) },
      { $set: updateData }
    );

    res.json({ success: true, message: "Profile updated" });
  } catch {
    res.status(500).json({ success: false });
  }
};
