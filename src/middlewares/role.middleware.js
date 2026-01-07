export const validateBlogCreate = (req, res, next) => {
  const { title, shortDescription } = req.body;

  if (!title || !shortDescription) {
    return res.status(400).json({
      success: false,
      message: "Title & shortDescription required",
    });
  }
  next();
};
