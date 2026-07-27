import express from "express";
import cors from 'cors';  // used for communication between backend and frontend
import router from "./Router/router.js";
import database from "./Config/db.js";
const app = express();
const port = 9000;
app.use(cors())   // call cors after app
app.use(express.json());
database();
app.listen(port, () => {
    console.log(`Server is running on : ${port}`);

})
app.use(router)
