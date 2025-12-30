import express from "express";



const app = express();

// Middleware used
app.use(express.json());

// test rotutes
app.get('/', (req, res) => {
  res.send('Hello World!')
})

export default app;
