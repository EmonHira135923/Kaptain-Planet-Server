import { ObjectId } from "mongodb";
import slugify from "slugify";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import { getPosts } from "../config/db.js";
import { createBlogPost } from "../models/blog.schema.js";

// UploadFromBuffer
const uploadFromBuffer = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "blogs" },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

/* ================= CREATE BLOG (ADMIN) ================= */
export const createBlog = async (req, res, next) => {
  try {
    const postCollection = getPosts();

    const {
      title,
      shortDescription,
      content,
      category,
      location,
      date,
      type,
    } = req.body;

    let contentArray = [];
    if (req.body.content) {
      if (typeof req.body.content === "string") {
        try {
          contentArray = JSON.parse(req.body.content);
        } catch {
          contentArray = [];
        }
      } else if (Array.isArray(req.body.content)) {
        contentArray = req.body.content;
      }
    }

    const slug = slugify(title, { lower: true, strict: true });

    const exists = await postCollection.findOne({ slug });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Blog already exists",
      });
    }

    let coverImage = { url: null, public_id: null };

    if (req.file) {
      const upload = await uploadFromBuffer(req.file.buffer);
      coverImage = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };
    }

    const blogData = createBlogPost({
      title,
      slug,
      shortDescription,
      content:contentArray,
      category,
      location,
      date,
      type,
      coverImage,
      createdBy: req.user._id,
    });

    await postCollection.insertOne(blogData);

    res.status(201).json({
      success: true,
      message: "Blog created as draft",
    });
  } catch (err) {
    next(err);
  }
};


// ADMIN: get blog by ID
export const getBlogByIdAdmin = async (req, res, next) => {
  try {
    const postCollection = getPosts();
    const { id } = req.params;

    const blog = await postCollection.findOne({ _id: new ObjectId(id) });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.json({ success: true, blog });
  } catch (err) {
    next(err);
  }
};

/* ================= UPDATE BLOG (ADMIN) ================= */
export const updateBlog = async (req, res, next) => {
  try {
    const postCollection = getPosts();
    const { id } = req.params;

    const blog = await postCollection.findOne({ _id: new ObjectId(id) });
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

        let contentArray = [];
      if (req.body.content) {
        if (typeof req.body.content === "string") {
          try {
            contentArray = JSON.parse(req.body.content);
          } catch {
            contentArray = [];
          }
        } else if (Array.isArray(req.body.content)) {
          contentArray = req.body.content;
        }
      }

    let updateData = { updatedAt: new Date() };

    if (req.body.title) {
      const newSlug = slugify(req.body.title, { lower: true, strict: true });
      const slugExists = await postCollection.findOne({
        slug: newSlug,
        _id: { $ne: blog._id },
      });
      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: "Title already used",
        });
      }
      updateData.title = req.body.title;
      updateData.slug = newSlug;
    }

    if (req.body.shortDescription) updateData.shortDescription = req.body.shortDescription;
    if (req.body.category) updateData.category = req.body.category;
    if (req.body.location) updateData.location = req.body.location;
    if (req.body.date) updateData.date = req.body.date;
    if (req.body.type) updateData.type = req.body.type;
    if (req.body.content) updateData.content = req.body.content;

    if (req.file) {
      if (blog.coverImage?.public_id) {
        await cloudinary.uploader.destroy(blog.coverImage.public_id);
      }
      const upload = await uploadFromBuffer(req.file.buffer);
      updateData.coverImage = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };
    }

    await postCollection.updateOne(
      { _id: blog._id },
      { $set: updateData }
    );

    res.json({ success: true, message: "Blog updated" });
  } catch (err) {
    next(err);
  }
};

/* ================= SINGLE BLOG ================= */
export const getBlogBySlug = async (req, res, next) => {
  try {
    const postCollection = getPosts();

    const blog = await postCollection.findOne({
      slug: req.params.slug,
      status: "published",
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.json({ success: true, blog });
  } catch (err) {
    next(err);
  }
};

/* ================= PUBLISH / UNPUBLISH ================= */
export const togglePublishBlog = async (req, res, next) => {
  try {
    const postCollection = getPosts();
    const { id } = req.params;

    const status = req.body?.status; // safe destructure

    if (!status || !["draft", "published"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    await postCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );

    res.json({
      success: true,
      message: `Blog ${status}`,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= ADMIN ALL BLOGS ================= */
export const getAllBlogsAdmin = async (req, res, next) => {
  try {
    const postCollection = getPosts();

    const blogs = await postCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ success: true, blogs });
  } catch (err) {
    next(err);
  }
};


/* ================= PUBLIC BLOGS (Pagination + Search) ================= */
export const getPublishedBlogs = async (req, res, next) => {
  try {
    const postCollection = getPosts();

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    const { search, category } = req.query;

    let filter = { status: "published" };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { shortDescription: { $regex: search, $options: "i" } },
      ];
    }

    if (category) filter.category = category;

    const blogs = await postCollection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .project({ content: 0 })
      .toArray();

    const total = await postCollection.countDocuments(filter);

    res.json({
      success: true,
      page,
      total,
      totalPages: Math.ceil(total / limit),
      blogs,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= DELETE BLOG (ADMIN) ================= */
export const deleteBlog = async (req, res, next) => {
  try {
    const postCollection = getPosts();
    const { id } = req.params;

    const blog = await postCollection.findOne({ _id: new ObjectId(id) });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Delete cover image from cloudinary
    if (blog.coverImage?.public_id) {
      await cloudinary.uploader.destroy(blog.coverImage.public_id);
    }

    await postCollection.deleteOne({ _id: blog._id });

    res.json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};




