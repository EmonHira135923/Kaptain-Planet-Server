import { ObjectId } from "mongodb";
import { getComments, getPosts } from "../config/db.js";
import { createComment } from "../models/comment.schema.js";

export const addComment = async (req, res, next) => {
  try {
    const { blogId, comment } = req.body;

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: "Comment is required",
      });
    }

    // Check blog exists & published
    const postCollection = getPosts();
    const blog = await postCollection.findOne({
      _id: new ObjectId(blogId),
      status: "published",
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const commentCollection = getComments();

    const commentData = createComment({
      blogId: new ObjectId(blogId),
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      comment,
    });

    await commentCollection.insertOne(commentData);

    res.status(201).json({
      success: true,
      message: "Comment added",
    });
  } catch (err) {
    next(err);
  }
};

export const getCommentsByBlog = async (req, res, next) => {
  try {
    const commentCollection = getComments();
    const { blogId } = req.params;

    const comments = await commentCollection
      .find({
        blogId: new ObjectId(blogId),
        status: "approved",
      })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ success: true, comments });
  } catch (err) {
    next(err);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const commentCollection = getComments();

    const comment = await commentCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    // Only admin OR comment owner
    if (
      req.user.role !== "admin" &&
      comment.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    await commentCollection.deleteOne({ _id: new ObjectId(id) });

    res.json({ success: true, message: "Comment deleted" });
  } catch (err) {
    next(err);
  }
};

export const replyToComment = async (req, res, next) => {
  try {
    const { blogId, parentId, comment } = req.body;

    if (!comment || !parentId) {
      return res.status(400).json({
        success: false,
        message: "Reply & parentId required",
      });
    }

    const commentCollection = getComments();

    // Check parent comment exists
    const parentComment = await commentCollection.findOne({
      _id: new ObjectId(parentId),
    });

    if (!parentComment) {
      return res.status(404).json({
        success: false,
        message: "Parent comment not found",
      });
    }

    const replyData = createComment({
      blogId: new ObjectId(blogId),
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      comment,
      parentId: new ObjectId(parentId),
    });

    await commentCollection.insertOne(replyData);

    res.status(201).json({
      success: true,
      message: "Reply added",
    });
  } catch (err) {
    next(err);
  }
};

export const getNestedCommentsByBlog = async (req, res, next) => {
  try {
    const { blogId } = req.params;
    const commentCollection = getComments();

    const comments = await commentCollection
      .find({
        blogId: new ObjectId(blogId),
        status: "approved",
      })
      .sort({ createdAt: 1 })
      .toArray();

    // Build tree
    const map = {};
    const roots = [];

    comments.forEach((c) => {
      c.replies = [];
      map[c._id] = c;
    });

    comments.forEach((c) => {
      if (c.parentId) {
        map[c.parentId]?.replies.push(c);
      } else {
        roots.push(c);
      }
    });

    res.json({
      success: true,
      comments: roots,
    });
  } catch (err) {
    next(err);
  }
};


