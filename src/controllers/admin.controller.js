import { getUsers } from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import { ObjectId } from "mongodb";
import { sanitizeRole } from "../utils/sanitizeRole.js";

// ================= GET ALL USERS (ADMIN) =================
export const getAllUsers = async (req, res) => {
  try {
    const userCollection = getUsers();

    const users = await userCollection
      .find({}, { projection: { password: 0 } })
      .toArray();

    res.status(200).json({
      success: true,
      users,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

// ================= GET SINGLE USER (ADMIN) =================
export const getUserById = async (req, res) => {
  try {
    const userCollection = getUsers();
    const { id } = req.params;

    const user = await userCollection.findOne(
      { _id: new ObjectId(id) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch user",
    });
  }
};

// ================= UPDATE USER BY ADMIN =================
export const updateUserByAdmin = async (req, res) => {
  try {
    const userCollection = getUsers();
    const { id } = req.params;
    const { phone, role } = req.body;

    if (req.user._id === id && role) {
      return res.status(403).json({
        success: false,
        message: "Admin cannot change own role",
      });
    }

    const user = await userCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const ALLOWED_ROLES = ["admin", "user"];
    if (role && !ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    if (user.role === "admin" && role) {
      return res.status(403).json({
        success: false,
        message: "Admin role is locked",
      });
    }

    if (role && role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "Invalid role change",
      });
    }

    let updateData = {
      updatedAt: new Date(),
    };

    updateData.role = sanitizeRole(role);
    if (phone) updateData.phone = phone;
    if (role === "admin") updateData.role = "admin";

    // 🖼️ image update (FIXED)
    if (req.file) {
      if (user?.image?.public_id) {
        await cloudinary.uploader.destroy(user.image.public_id);
      }

      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: "users" }, (error, result) => {
            if (error) reject(error);
            else resolve(result);
          })
          .end(req.file.buffer);
      });

      updateData.image = {
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      };
    }

    await userCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    res.status(200).json({
      success: true,
      message: "User updated successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Admin update failed",
    });
  }
};

// ================= DELETE USER BY ADMIN =================
export const deleteUserByAdmin = async (req, res) => {
  try {
    const userCollection = getUsers();
    const { id } = req.params;

    // ❌ Admin cannot delete own account
    if (req.user._id === id) {
      return res.status(403).json({
        success: false,
        message: "Admin cannot delete own account",
      });
    }

    // 🔍 Find target user
    const targetUser = await userCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ❌ Admin cannot delete another admin
    if (req.user.role === "admin" && targetUser.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin cannot delete another admin",
      });
    }

    // 🗑️ delete image from cloudinary
    if (targetUser?.image?.public_id) {
      await cloudinary.uploader.destroy(targetUser.image.public_id);
    }

    // 🧨 delete user
    await userCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Admin delete failed",
    });
  }
};
