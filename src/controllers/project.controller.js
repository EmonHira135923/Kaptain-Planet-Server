// ProjectController.js
import cloudinary from "../config/cloudinary.js";
import { getImage, getProjects } from "../config/db.js";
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

const mapFiles = (files) => {
  const filesMap = {};
  (files || []).forEach(file => {
    filesMap[file.fieldname] = file;
  });
  return filesMap;
};

// Create a new project
export const createProject = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const files = mapFiles(req.files);
    const {
      title,
      description,
      quote,
      content_description1,
      content_description2,
      location,
      category
    } = req.body;

    // Check duplicate title
    const existingProject = await projectCollection.findOne({ title });
    if (existingProject) {
      return res.status(409).json({ message: "Project title already exists" });
    }

    // Generate slug from title
    const slug = slugify(title, { lower: true, strict: true });

    // Upload images to Cloudinary
    const imageUploads = await Promise.all([
      uploadFromBuffer(files['image'].buffer),
      files['image1'] ? uploadFromBuffer(files['image1'].buffer) : null,
      files['image2'] ? uploadFromBuffer(files['image2'].buffer) : null,
      files['image3'] ? uploadFromBuffer(files['image3'].buffer) : null
    ]);

    const projectData = {
      title,
      slug,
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
    res.status(500).json({ message: "Failed to create project", error: error.message });
  }
};

// Get all projects
export const getAllProjects = async (req, res) => {
    try {
        const projectCollection = getProjects();
        
        // Extract query parameters from frontend
        const { 
            searchTerm = '',        // matches frontend searchTerm state
            categoryFilter = 'all', // matches frontend categoryFilter state
            dateSort = 'newest',    // matches frontend dateSort state
            page = 1,               // current page
            limit = 10              // items per page
        } = req.query;
        // Build MongoDB query object
        const query = {};

        // Search across multiple fields
        if (searchTerm && searchTerm.trim() !== '') {
            const searchRegex = new RegExp(searchTerm.trim(), 'i');
            query.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { location: searchRegex },
                { content_description1: searchRegex },
                { content_description2: searchRegex },
                { quote: searchRegex }
            ];
        }

        // Category filter
        if (categoryFilter && categoryFilter !== 'all') {
            query.category = { $regex: new RegExp(`^${categoryFilter}$`, 'i') };
        }

        // Sort option
        let sortOption = {};
        if (dateSort === 'oldest') {
            sortOption.date = 1; // ascending (oldest first)
        } else {
            sortOption.date = -1; // descending (newest first - default)
        }

        // Pagination
        const pageNumber = parseInt(page);
        const limitNumber = parseInt(limit);
        const skip = (pageNumber - 1) * limitNumber;

        // Get total count
        const totalProjects = await projectCollection.countDocuments(query);

        // Get filtered data with pagination
        const projects = await projectCollection
            .find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(limitNumber)
            .toArray();

        // Send response
        res.status(200).json({
            success: true,
            data: projects,
            total: totalProjects,
            currentPage: pageNumber,
            totalPages: Math.ceil(totalProjects / limitNumber) || 1,
            hasNextPage: pageNumber < Math.ceil(totalProjects / limitNumber),
            hasPrevPage: pageNumber > 1
        });

    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: "Failed to fetch projects", 
            error: error.message 
        });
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

    const files = mapFiles(req.files);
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
      files['image'] ? uploadFromBuffer(files['image'].buffer) : null,
      files['image1'] ? uploadFromBuffer(files['image1'].buffer) : null,
      files['image2'] ? uploadFromBuffer(files['image2'].buffer) : null,
      files['image3'] ? uploadFromBuffer(files['image3'].buffer) : null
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
    res.status(500).json({ message: "Failed to update project", error: error.message });
  }
};

// Delete project by ID + delete related images
export const deleteProjectById = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const imageCollection = getImage();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    // 1) Find project
    const project = await projectCollection.findOne({ _id: new ObjectId(id) });
    if (!project) return res.status(404).json({ message: "Project not found" });

    // 2) Delete project cover images from cloudinary
    const coverImages = [project.image, project.image1, project.image2, project.image3];
    for (let imgUrl of coverImages) {
      if (imgUrl) {
        const publicId = imgUrl.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(`projects/${publicId}`);
      }
    }

    // 3) Find gallery images of this project
    const galleryImages = await imageCollection.find({ project_id: id }).toArray();

    for (let img of galleryImages) {
      await cloudinary.uploader.destroy(img.public_id);
    }

    // 4) Delete gallery images from DB
    await imageCollection.deleteMany({ project_id: id });

    // 5) Delete project from DB
    await projectCollection.deleteOne({ _id: new ObjectId(id) });

    res.status(200).json({ 
      success: true, 
      message: "Project and all related images deleted successfully" 
    });

  } catch (error) {
    res.status(500).json({ 
      message: "Failed to delete project", 
      error: error.message 
    });
  }
};


// Get project by slug
export const getProjectBySlug = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const slug = req.params.slug;

    const project = await projectCollection.findOne({ slug });
    if (!project) return res.status(404).json({ message: "Project not found" });

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch project", error: error.message });
  }
};

// Get projects by category
export const getProjectsByCategory = async (req, res) => {
  try {
    const projectCollection = getProjects();
    const category = req.params.category;

    const projects = await projectCollection.find({ category }).toArray();
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch projects", error: error.message });
  }
};
