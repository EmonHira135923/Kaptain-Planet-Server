import dotenv from "dotenv";
dotenv.config();
import app from "./app/app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 3000;


// start server
// const StartServer = async () => {
//   try {
//     await connectDB();

//     // app.listen(port, () => {
//     //   console.log(`🚀 Kaptain Planet running on port ${port}`);
//     // });
//   } catch (err) {
//     console.error("❌ Server failed to start", err.message);
//     process.exit(1);
//   }
// };


// StartServer();
