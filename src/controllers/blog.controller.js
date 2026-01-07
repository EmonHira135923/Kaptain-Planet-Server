import { ObjectId } from "mongodb";
import slugify from "slugify";
import { getPosts } from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";
import { createBlogPost } from "../models/blog.schema.js";

// CREATE BLOG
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
      content,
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
      message: "Blog created (draft)",
    });
  } catch (err) {
    next(err);
  }
};

// UPDATE BLOG
export const updateBlog = async (req, res, next) => {
  try {
    const postCollection = getPosts();
    const { id } = req.params;

    const blog = await postCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    let updateData = { updatedAt: new Date() };

    if (req.body.title) {
      updateData.title = req.body.title;
      updateData.slug = slugify(req.body.title, {
        lower: true,
        strict: true,
      });
    }

    if (req.body.shortDescription)
      updateData.shortDescription = req.body.shortDescription;
    if (req.body.category) updateData.category = req.body.category;
    if (req.body.location) updateData.location = req.body.location;
    if (req.body.date) updateData.date = req.body.date;
    if (req.body.content)
      updateData.content = JSON.parse(req.body.content);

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
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    res.json({ success: true, message: "Blog updated" });
  } catch (err) {
    next(err);
  }
};

// PUBLISH / UNPUBLISH
export const togglePublishBlog = async (req, res, next) => {
  try {
    const postCollection = getPosts();
    const { id } = req.params;
    const { status } = req.body;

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

// PUBLIC BLOGS
export const getPublishedBlogs = async (req, res, next) => {
  try {
    const postCollection = getPosts();

    const blogs = await postCollection
      .find({ status: "published" })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ success: true, blogs });
  } catch (err) {
    next(err);
  }
};

// SINGLE BLOG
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

// ADMIN ALL BLOGS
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
