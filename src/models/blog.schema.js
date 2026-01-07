/**
 * BLOG / PROJECT SCHEMA (Block Based)
 * Used for:
 *  - Blog
 *  - NGO Project
 *  - Portfolio Content
 */

export const createBlogPost = (data) => {
  return {
    title: data.title,        
    slug: data.slug,                           
    type: data.type || "blog",                 
    status: data.status || "draft",  
    category: data.category || null,  
    location: data.location || null,          
    date: data.date || null,                   

    coverImage: {
      url: data.coverImage?.url || null,
      public_id: data.coverImage?.public_id || null
    },

    shortDescription: data.shortDescription || "",

    content: Array.isArray(data.content) ? data.content : [],

    createdBy: data.createdBy || null,
    createdAt: new Date(),
    updatedAt: null
  };
};
