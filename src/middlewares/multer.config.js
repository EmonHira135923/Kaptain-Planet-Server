// multer.config.js
import multer from "multer";

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 2MB
  },
});

// Accept any files instead of strict fields
export default upload.any();
