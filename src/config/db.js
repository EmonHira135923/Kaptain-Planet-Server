import dotenv from "dotenv";
dotenv.config();
import {MongoClient,ServerApiVersion} from "mongodb";

// uri
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@kaptain-planet-server.f8w4whl.mongodb.net/?appName=Kaptain-Planet-Server`;



const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


const connectDB = async () => {
  try {
    await client.connect();
    const db = client.db("blogDB");
    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.error("MongoDB connection failed", error);
    process.exit(1);
  }
};

export default connectDB;
