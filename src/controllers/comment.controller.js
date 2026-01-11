// controllers/comment.controller.js
import { ObjectId } from "mongodb";
import { getComments, getPosts, getProjects } from "../config/db.js";
import { createComment } from "../models/comment.schema.js";

// Add comment for both blog and project
export const addComment = async (req, res, next) => {
  try {
    const { blogId, projectId, targetId, collection, comment } = req.body;

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: "Comment is required",
      });
    }

    // Check if target exists
    if (blogId) {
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
    } else if (projectId) {
      // Check project exists
      const projectCollection = getProjects();
      const project = await projectCollection.findOne({
        _id: new ObjectId(projectId),
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }
    } else {
      // If using targetId and collection
      if (!targetId || !collection) {
        return res.status(400).json({
          success: false,
          message: "Either blogId or projectId is required",
        });
      }
      
      // Validate collection type
      if (!['blog', 'project'].includes(collection)) {
        return res.status(400).json({
          success: false,
          message: "Collection must be 'blog' or 'project'",
        });
      }
      
      // Check if target exists based on collection
      if (collection === 'blog') {
        const postCollection = getPosts();
        const blog = await postCollection.findOne({
          _id: new ObjectId(targetId),
          status: "published",
        });

        if (!blog) {
          return res.status(404).json({
            success: false,
            message: "Blog not found",
          });
        }
      } else if (collection === 'project') {
        const projectCollection = getProjects();
        const project = await projectCollection.findOne({
          _id: new ObjectId(targetId),
        });

        if (!project) {
          return res.status(404).json({
            success: false,
            message: "Project not found",
          });
        }
      }
    }

    const commentCollection = getComments();

    const commentData = createComment({
      ...(blogId && { blogId: new ObjectId(blogId) }),
      ...(projectId && { projectId: new ObjectId(projectId) }),
      ...(targetId && { targetId: new ObjectId(targetId) }),
      ...(collection && { collection }),
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      comment,
    });

    await commentCollection.insertOne(commentData);

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
    });
  } catch (err) {
    next(err);
  }
};

// Unified function for getting nested comments
export const getNestedCommentsByTarget = async (req, res, next) => {
  try {
    const { targetId, type } = req.params;
    
    if (!['blog', 'project'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be 'blog' or 'project'",
      });
    }

    const commentCollection = getComments();

    const comments = await commentCollection
      .find({
        targetId: new ObjectId(targetId),
        collection: type,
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
    const { blogId, projectId, targetId, collection, parentId, comment } = req.body;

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
      ...(blogId && { blogId: new ObjectId(blogId) }),
      ...(projectId && { projectId: new ObjectId(projectId) }),
      ...(targetId && { targetId: new ObjectId(targetId) }),
      ...(collection && { collection }),
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      comment,
      parentId: new ObjectId(parentId),
    });

    await commentCollection.insertOne(replyData);

    res.status(201).json({
      success: true,
      message: "Reply added successfully",
    });
  } catch (err) {
    next(err);
  }
};

// For backward compatibility
export const getNestedCommentsByBlog = async (req, res, next) => {
  try {
    const { blogId } = req.params;
    const commentCollection = getComments();

    const comments = await commentCollection
      .find({
        targetId: new ObjectId(blogId),
        collection: 'blog',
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

// For backward compatibility
export const getNestedCommentsByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const commentCollection = getComments();

    const comments = await commentCollection
      .find({
        targetId: new ObjectId(projectId),
        collection: 'project',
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