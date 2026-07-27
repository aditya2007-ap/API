import express from "express";
import{ userRegister,userLogin }from "../Controller/controller.js";
import { adminUsersList } from "../Controller/admincontroller.js";
import { adminClientsList } from "../Controller/admincontroller.js";
const router = express.Router()
router.post('/register',userRegister)
router.post('/login',userLogin)

// ADMIN KI API 
router.get('/admin-users-list',adminUsersList)
router.get('/admin-clients-list',adminClientsList)

export default router