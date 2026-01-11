// controllers/comment.controller.js
import { ObjectId } from "mongodb";
import { getComments, getPosts, getProjects } from "../config/db.js";
import { createComment } from "../models/comment.schema.js";

// Add comment for both blog and project
export const addComment = async (req, res, next) => {
  try {
    const { blogId, projectId, comment } = req.body;

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: "Comment is required",
      });
    }

    // Validate that only one ID is provided
    if ((blogId && projectId) || (!blogId && !projectId)) {
      return res.status(400).json({
        success: false,
        message: "Provide either blogId or projectId",
      });
    }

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
    }

    const commentCollection = getComments();

    const commentData = createComment({
      ...(blogId && { blogId: new ObjectId(blogId) }),
      ...(projectId && { projectId: new ObjectId(projectId) }),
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

// Get comments for blog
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

// Get comments for project
export const getCommentsByProject = async (req, res, next) => {
  try {
    const commentCollection = getComments();
    const { projectId } = req.params;

    const comments = await commentCollection
      .find({
        projectId: new ObjectId(projectId),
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
    const { blogId, projectId, parentId, comment } = req.body;

    if (!comment || !parentId) {
      return res.status(400).json({
        success: false,
        message: "Reply & parentId required",
      });
    }

    // Validate that only one ID is provided
    if ((blogId && projectId) || (!blogId && !projectId)) {
      return res.status(400).json({
        success: false,
        message: "Provide either blogId or projectId",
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

// Get nested comments for blog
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

// Get nested comments for project
export const getNestedCommentsByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const commentCollection = getComments();

    const comments = await commentCollection
      .find({
        projectId: new ObjectId(projectId),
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

// Get all comments with pagination (for admin)
export const getAllComments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const skip = (page - 1) * limit;
    
    const commentCollection = getComments();
    const query = type ? { type } : {};
    
    const comments = await commentCollection
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();
      
    const total = await commentCollection.countDocuments(query);
    
    res.json({
      success: true,
      comments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
};

// Update comment status (for admin moderation)
export const updateCommentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }
    
    const commentCollection = getComments();
    
    const result = await commentCollection.updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          status,
          updatedAt: new Date(),
          ...(req.user.role === 'admin' && {
            moderatedBy: req.user._id,
            moderatedAt: new Date()
          })
        }
      }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }
    
    res.json({
      success: true,
      message: `Comment ${status} successfully`
    });
  } catch (err) {
    next(err);
  }
};