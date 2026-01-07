import { getUsers } from "../config/db.js";

// ================= REGISTER VALIDATION =================
export const validateRegister = async (req, res, next) => {
  const { name, email, password, phone,role } = req.body;

  if (role) {
    return res.status(400).json({
      success: false,
      message: "Role assignment not allowed"
    });
  }

  if (!name || !email || !password || !phone) {
    return res.status(400).json({
      success: false,
      message: "All fields are required"
    });
  }

  next();
};

// ================= LOGIN VALIDATION =================
export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  next();
};

// ================= UNIQUE USER CHECK =================
export const checkUniqueUser = async (req, res, next) => {
  const userCollection = getUsers();
  const { name,email } = req.body;

  const existingEmail = await userCollection.findOne({ email });
  const existingName = await userCollection.findOne({ name });

  if (existingEmail) {
    return res.status(400).json({
      success: false,
      message: "Email already exists"
    });
  }

    if (existingName) {
    return res.status(400).json({
      success: false,
      message: "Name already exists"
    });
  }

  next();
};
