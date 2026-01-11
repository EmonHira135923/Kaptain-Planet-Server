// models/comment.schema.js
export const createComment = ({
  blogId,
  projectId,
  targetId,
  collection,
  userId,
  userName,
  userRole,
  comment,
  parentId = null,
}) => {
  // Determine the actual target ID based on provided fields
  let finalTargetId = targetId;
  let finalCollection = collection;
  
  if (blogId) {
    finalTargetId = blogId;
    finalCollection = 'blog';
  } else if (projectId) {
    finalTargetId = projectId;
    finalCollection = 'project';
  }

  return {
    targetId: finalTargetId,
    collection: finalCollection,
    userId,
    userName,
    userRole,
    comment,
    parentId,
    status: "approved",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};