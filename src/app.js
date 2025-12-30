import express from "express";
import test from "./routes/test.js";


const app = express();

// Middleware used
app.use(express.json());

// test rotutes
app.use("/",test);


export default app;
