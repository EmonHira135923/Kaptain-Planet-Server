export const createComment = ({
  blogId,
  userId,
  userName,
  userRole,
  comment,
  parentId = null,
}) => ({
  blogId,
  userId,
  userName,
  userRole,
  comment,
  parentId,
  status: "approved",
  createdAt: new Date(),
});
