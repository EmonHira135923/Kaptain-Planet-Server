import dotenv from "dotenv";
dotenv.config();
import app from "./src/app.js";
import connectDB from "./src/config/db.js";


// DB PORT
const port = process.env.PORT || "3000";

// DB Connected
connectDB();

console.log(process.env.DB_USER,"hello index.js");
console.log(process.env.DB_PASS);



// Project Running
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
