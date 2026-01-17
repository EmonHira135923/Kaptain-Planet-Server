export const validateBlogCreate = (req, res, next) => {
  if (!req.body) {
    return res.status(400).json({
      success: false,
      message: "Request body missing",
    });
  }

  const { title, shortDescription } = req.body;
  

  if (!title || !shortDescription) {
    return res.status(400).json({
      success: false,
      message: "title & shortDescription required",
    });
  }



  next();
};
