// models/comment.schema.js
export const createComment = ({
  targetId,        // ব্লগ বা প্রজেক্টের ID
  collection,      // 'blog' বা 'project'
  userId,
  userName,
  userRole,
  comment,
  parentId = null,
  status = "approved" // ডিফল্ট "approved", হতে পারে "pending", "rejected"
}) => ({
  targetId,       // MongoDB ObjectId - blogId বা projectId
  collection,     // string - 'blog' বা 'project'
  userId,         // ObjectId - কমেন্টকারীর ID
  userName,       // string - কমেন্টকারীর নাম
  userRole,       // string - user/admin
  comment,        // string - কমেন্ট টেক্সট
  parentId,       // ObjectId/null - রিপ্লির জন্য parent কমেন্টের ID
  status,         // string - কমেন্ট স্ট্যাটাস
  createdAt: new Date(),
  updatedAt: new Date(),  // আপডেট করার জন্য
});