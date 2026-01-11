// ProjectController.js
import { getProjects } from "../config/db.js";
import { ObjectId } from "mongodb";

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

    // Access files from req.files
    const image = req.files['image'] ? req.files['image'][0].buffer.toString('base64') : null;
    const image1 = req.files['image1'] ? req.files['image1'][0].buffer.toString('base64') : null;
    const image2 = req.files['image2'] ? req.files['image2'][0].buffer.toString('base64') : null;
    const image3 = req.files['image3'] ? req.files['image3'][0].buffer.toString('base64') : null;

    if (!title || !image || !description || !quote || !location || !category) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    const existingProject = await projectCollection.findOne({ title });
    if (existingProject) {
      return res.status(409).json({ message: "Project title already exists" });
    }

    const projectData = {
      id,
      image,
      title,
      description,
      quote,
      image1,
      image2,
      content_description1,
      image3,
      content_description2,
      location,
      date: new Date(),
      category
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

// Get a project by ID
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

// Update a project by ID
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

    // Get uploaded files (if any)
    const image = req.files['image'] ? req.files['image'][0].buffer.toString('base64') : undefined;
    const image1 = req.files['image1'] ? req.files['image1'][0].buffer.toString('base64') : undefined;
    const image2 = req.files['image2'] ? req.files['image2'][0].buffer.toString('base64') : undefined;
    const image3 = req.files['image3'] ? req.files['image3'][0].buffer.toString('base64') : undefined;

    // Prepare update data
    const updateData = {
      title,
      description,
      quote,
      content_description1,
      content_description2,
      location,
      category
    };

    // Only add images if they were uploaded
    if (image) updateData.image = image;
    if (image1) updateData.image1 = image1;
    if (image2) updateData.image2 = image2;
    if (image3) updateData.image3 = image3;

    // Remove undefined fields
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    // Check for duplicate title
    if (updateData.title) {
      const duplicate = await projectCollection.findOne({
        title: updateData.title,
        _id: { $ne: new ObjectId(id) }
      });
      if (duplicate) {
        return res.status(409).json({ message: "Project title already exists" });
      }
    }

    const result = await projectCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ message: "Project updated successfully", data: result });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ message: "Failed to update project", error: error.message });
  }
};


// Delete a project by ID
export const deleteProjectById = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const result = await projectCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ message: "Failed to delete project", error: error.message });
  }
};

