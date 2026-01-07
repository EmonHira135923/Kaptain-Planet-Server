import { ObjectId } from "mongodb";
import slugify from "slugify";
import fs from "fs";
import cloudinary from "../config/cloudinary.js";
import { getPosts } from "../config/db.js";
import { createBlogPost } from "../models/blog.schema.js";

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

    if (!title || !shortDescription || !content) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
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
      const upload = await cloudinary.uploader.upload(req.file.path, {
        folder: "blogs",
      });

      coverImage = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };

      fs.unlinkSync(req.file.path);
    }

    const blogData = createBlogPost({
      title,
      slug,
      shortDescription,
      content: typeof content === "string" ? JSON.parse(content) : content,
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

    let updateData = { updatedAt: new Date() };

    if (req.body.title) {
      const newSlug = slugify(req.body.title, {
        lower: true,
        strict: true,
      });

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

    if (req.body.shortDescription)
      updateData.shortDescription = req.body.shortDescription;
    if (req.body.category) updateData.category = req.body.category;
    if (req.body.location) updateData.location = req.body.location;
    if (req.body.date) updateData.date = req.body.date;
    if (req.body.type) updateData.type = req.body.type;

    if (req.body.content) {
      updateData.content =
        typeof req.body.content === "string"
          ? JSON.parse(req.body.content)
          : req.body.content;
    }

    if (req.file) {
      if (blog.coverImage?.public_id) {
        await cloudinary.uploader.destroy(blog.coverImage.public_id);
      }

      const upload = await cloudinary.uploader.upload(req.file.path, {
        folder: "blogs",
      });

      updateData.coverImage = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };

      fs.unlinkSync(req.file.path);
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

/* ================= PUBLISH / UNPUBLISH ================= */
export const togglePublishBlog = async (req, res, next) => {
  try {
    const postCollection = getPosts();
    const { id } = req.params;
    const { status } = req.body;

    if (!["draft", "published"].includes(status)) {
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
