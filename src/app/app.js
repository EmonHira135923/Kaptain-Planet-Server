import express from "express";
import cors from "cors";
import projectsStart from "../routes/ProjectStart.routes.js"


const app = express();

// Middlewares
app.use(cors());
app.use(express.json());



// Routes
app.use("/",projectsStart);




export default app;
