import express from "express";

const router = express.Router();


// all routes
router.get("/",async(req,res)=>{
    res.send("Hello World!!!");
})

export default router;
