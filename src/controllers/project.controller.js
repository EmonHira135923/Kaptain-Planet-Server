// ProjectController.js
import cloudinary from "../config/cloudinary.js";
import { getProjects } from "../config/db.js";
import { ObjectId } from "mongodb";
import streamifier from "streamifier";
import slugify from "slugify";

// Upload file to Cloudinary from buffer
const uploadFromBuffer = (buffer, folder = "projects") => {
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

// Create a new project
export const createProject = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const {
      id,
      title,
      description,
      quote,
      content_description1,
      content_description2,
      location,
      category
    } = req.body;

    // Required fields validation
    if (!title || !req.files?.image || !description || !quote || !location || !category) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    // Check for duplicate title
    const existingProject = await projectCollection.findOne({ title });
    if (existingProject) {
      return res.status(409).json({ message: "Project title already exists" });
    }

    // Generate slug
    const slug = slugify(title, { lower: true, strict: true });

    // Upload images to Cloudinary
    const imageUploads = await Promise.all([
      uploadFromBuffer(req.files['image'][0].buffer),
      req.files['image1'] ? uploadFromBuffer(req.files['image1'][0].buffer) : null,
      req.files['image2'] ? uploadFromBuffer(req.files['image2'][0].buffer) : null,
      req.files['image3'] ? uploadFromBuffer(req.files['image3'][0].buffer) : null
    ]);

    const projectData = {
      id,
      title,
      slug,           // SEO-friendly slug
      description,
      quote,
      content_description1,
      content_description2,
      location,
      category,
      date: new Date(),
      image: imageUploads[0]?.secure_url,
      image1: imageUploads[1]?.secure_url,
      image2: imageUploads[2]?.secure_url,
      image3: imageUploads[3]?.secure_url
    };

    const result = await projectCollection.insertOne(projectData);
    res.status(201).json({ message: "Project created successfully", data: result });
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ message: "Failed to create project", error: error.message });
  }
};

// Get all projects
export const getAllProjects = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const projects = await projectCollection.find({}).toArray();
    res.status(200).json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ message: "Failed to fetch projects", error: error.message });
  }
};

// Get project by ID
export const getProjectById = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const project = await projectCollection.findOne({ _id: new ObjectId(id) });
    if (!project) return res.status(404).json({ message: "Project not found" });

    res.status(200).json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    res.status(500).json({ message: "Failed to fetch project", error: error.message });
  }
};

// Update project by ID
export const updateProjectById = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const {
      title,
      description,
      quote,
      content_description1,
      content_description2,
      location,
      category
    } = req.body;

    // Upload new images if provided
    const imageUploads = await Promise.all([
      req.files?.image ? uploadFromBuffer(req.files.image[0].buffer) : null,
      req.files?.image1 ? uploadFromBuffer(req.files.image1[0].buffer) : null,
      req.files?.image2 ? uploadFromBuffer(req.files.image2[0].buffer) : null,
      req.files?.image3 ? uploadFromBuffer(req.files.image3[0].buffer) : null
    ]);

    const updateData = {
      title,
      description,
      quote,
      content_description1,
      content_description2,
      location,
      category
    };

    if (title) updateData.slug = slugify(title, { lower: true, strict: true });
    if (imageUploads[0]) updateData.image = imageUploads[0].secure_url;
    if (imageUploads[1]) updateData.image1 = imageUploads[1].secure_url;
    if (imageUploads[2]) updateData.image2 = imageUploads[2].secure_url;
    if (imageUploads[3]) updateData.image3 = imageUploads[3].secure_url;

    // Remove undefined fields
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    // Check duplicate title
    if (updateData.title) {
      const duplicate = await projectCollection.findOne({
        title: updateData.title,
        _id: { $ne: new ObjectId(id) }
      });
      if (duplicate) return res.status(409).json({ message: "Project title already exists" });
    }

    const result = await projectCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) return res.status(404).json({ message: "Project not found" });

    res.status(200).json({ message: "Project updated successfully", data: result });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ message: "Failed to update project", error: error.message });
  }
};

// Delete project by ID
export const deleteProjectById = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const result = await projectCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) return res.status(404).json({ message: "Project not found" });

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ message: "Failed to delete project", error: error.message });
  }
};
