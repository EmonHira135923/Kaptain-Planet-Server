import { getUsers } from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import cloudinary from "../config/cloudinary.js";
import { createUser } from "../models/users.schema.js";

// ================= REGISTER =================
export const CreateUserController = async (req, res) => {
  try {
    const userCollection = getUsers();
    const { name, email, password, phone } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    let image = { url: null, public_id: null };

    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: "users" }, (error, result) => {
            if (error) reject(error);
            else resolve(result);
          })
          .end(req.file.buffer);
      });

      image = {
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      };
    }

    const userData = createUser({
      name,
      email,
      password: hashedPassword,
      phone,
      image,
      role: "user",
    });

    await userCollection.insertOne(userData);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "User registration failed",
    });
  }
};

// ================= LOGIN =================
export const LoginController = async (req, res) => {
  try {
    const userCollection = getUsers();
    const { email, password } = req.body;

    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "Request body missing",
      });
    }

    const user = await userCollection.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const accessToken = jwt.sign(
      {
        _id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// ================= LOGOUT =================
export const LogoutController = async (req, res) => {
  try {
    res.clearCookie("refreshToken");
    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};

// ================= GET MY PROFILE =================
export const GetMyProfileController = async (req, res) => {
  try {
    const userCollection = getUsers();

    const user = await userCollection.findOne(
      { _id: new ObjectId(req.user._id) },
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
      message: "Failed to get profile",
    });
  }
};
