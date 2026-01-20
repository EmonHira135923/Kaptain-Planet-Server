import dotenv from "dotenv";
dotenv.config();
import { MongoClient, ServerApiVersion } from "mongodb";

// uri
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@kaptain-planet.d6qbtlr.mongodb.net/?appName=kaptain-planet`;

// client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let db;
let userCollection;
let postCollection;
let commentCollection;
let projectCollection;
let imageCollection;
let latestProjectImageCollection;

export const connectDB = async () => {
  try {
    // await client.connect();
    db = client.db("Kaptain-Planet-Management");
    userCollection = db.collection("users");
    postCollection = db.collection("posts");
    commentCollection = db.collection("comments");
    projectCollection = db.collection("projects");
    imageCollection = db.collection("projectsImage");
    projectCollection = db.collection("projectsImage");
    latestProjectImageCollection = db.collection("latestProjectImage");
    console.log("MongoDB Connection Successfully");
  } catch (err) {
    console.error("DB Connection Failed", err.message);
    // process.exit(1);
  }
};

export const getUsers = () => {
  if (!userCollection) {
    throw new Error("DB not connected: users");
  }
  return userCollection;
};

export const getPosts = () => {
  if (!postCollection) {
    throw new Error("DB not connected: posts");
  }
  return postCollection;
};
export const getComments = () => {
  if (!commentCollection) {
    throw new Error("DB not connected: posts");
  }
  return commentCollection;
};
export const getProjects = () => {
  if (!projectCollection) {
    throw new Error("DB not connected: projects");
  }
  return projectCollection;
};
export const getImage = () => {
  if (!imageCollection) {
    throw new Error("DB not connected: images");
  }
  return imageCollection;
};
export const getLatestProjectImages = () => {
  if (!latestProjectImageCollection) {
    throw new Error("DB not connected: LatestProjectImages ");
  }
  return latestProjectImageCollection;
};
