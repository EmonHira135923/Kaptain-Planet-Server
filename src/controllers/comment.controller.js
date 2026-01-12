// controllers/comment.controller.js
import { ObjectId } from "mongodb";
import { getComments, getPosts, getProjects } from "../config/db.js";
import { createComment } from "../models/comment.schema.js";

// Add comment for both blog and project
export const addComment = async (req, res, next) => {
  try {
    const { blogId, projectId, targetId, collection, slug, comment } = req.body;

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: "Comment is required",
      });
    }

    let blogObjectId = null;
    let projectObjectId = null;
    let actualCollection = collection;

    // Handle blog comments - accept either blogId or slug
    if (blogId || slug) {
      const postCollection = getPosts();
      let blog;
      
      if (blogId) {
        // Find by ID
        blog = await postCollection.findOne({
          _id: new ObjectId(blogId),
          status: "published",
        });
      } else if (slug) {
        // Find by slug
        blog = await postCollection.findOne({
          slug: slug,
          status: "published",
        });
      }

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: "Blog not found",
        });
      }
      
      blogObjectId = blog._id;
      actualCollection = 'blog';
      
    } else if (projectId) {
      // Handle project comments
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
      
      projectObjectId = new ObjectId(projectId);
      actualCollection = 'project';
      
    } else if (targetId && collection) {
      // Legacy support
      if (!['blog', 'project'].includes(collection)) {
        return res.status(400).json({
          success: false,
          message: "Collection must be 'blog' or 'project'",
        });
      }
      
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
        blogObjectId = new ObjectId(targetId);
      } else {
        projectObjectId = new ObjectId(targetId);
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "Either blogId, projectId, or slug is required",
      });
    }

    const commentCollection = getComments();

    const commentData = createComment({
      ...(blogObjectId && { 
        blogId: blogObjectId,
        targetId: blogObjectId,
        collection: 'blog'
      }),
      ...(projectObjectId && { 
        projectId: projectObjectId,
        targetId: projectObjectId,
        collection: 'project'
      }),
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

// Update replyToComment similarly
export const replyToComment = async (req, res, next) => {
  try {
    const { blogId, projectId, slug, parentId, comment } = req.body;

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

    let blogObjectId = null;
    let projectObjectId = null;

    // Handle blog replies
    if (blogId || slug) {
      const postCollection = getPosts();
      let blog;
      
      if (blogId) {
        blog = await postCollection.findOne({
          _id: new ObjectId(blogId),
          status: "published",
        });
      } else if (slug) {
        blog = await postCollection.findOne({
          slug: slug,
          status: "published",
        });
      }

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: "Blog not found",
        });
      }
      
      blogObjectId = blog._id;
    } else if (projectId) {
      projectObjectId = new ObjectId(projectId);
    }

    const replyData = createComment({
      ...(blogObjectId && { 
        blogId: blogObjectId,
        targetId: blogObjectId,
        collection: 'blog'
      }),
      ...(projectObjectId && { 
        projectId: projectObjectId,
        targetId: projectObjectId,
        collection: 'project'
      }),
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
// For backward compatibility - get comments by blog slug
export const getNestedCommentsByBlog = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const commentCollection = getComments();
    const postCollection = getPosts();

    // First, find the blog by slug to get its ID
    const blog = await postCollection.findOne({
      slug: slug,
      status: "published",
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Now find comments using the blog's ID
    // Check both possible field names (blogId and targetId) for backward compatibility
    const comments = await commentCollection
      .find({
        $or: [
          { blogId: blog._id },
          { targetId: blog._id, collection: 'blog' }
        ],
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