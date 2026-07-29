import express from "express";
import{ userRegister,userLogin }from "../Controller/controller.js";
import { adminUsersList } from "../Controller/admincontroller.js";
import { adminClientsList } from "../Controller/admincontroller.js";
import { postProject } from "../Controller/clientcontroller.js";
import { clientProjectList } from "../Controller/clientcontroller.js";
const router = express.Router()
router.post('/register',userRegister)
router.post('/login',userLogin)

// ADMIN KI API 
router.get('/admin-users-list',adminUsersList)
router.get('/admin-clients-list',adminClientsList)

// CLIENT KI API

router.post('/client-post-project',postProject);

// CLIENT PROJECT LIST KI API

router.post('/client-post-project',postProject);
router.post('/client-project-list',clientProjectList);


export default router