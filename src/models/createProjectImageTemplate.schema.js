export const createProjectImageTemplate = (projectId) => {
  return {
    project_id: projectId,     // kon project er image
    url: "String",             // cloudinary url
    public_id: "String",       // cloudinary public_id
    created_at: new Date(),    // upload time
    updated_at: new Date()     // update time
  };
};
