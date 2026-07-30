import express from "express";
import{ userRegister,userLogin }from "../Controller/controller.js";
import { adminUsersList } from "../Controller/admincontroller.js";
import { adminClientsList,adminProjectList , createMaterPlan , getMaterPlan, deleteMasterPlan,adminStats} from "../Controller/admincontroller.js";
import { postProject } from "../Controller/clientcontroller.js";
import { clientProjectList } from "../Controller/clientcontroller.js";
import { userPurchasePlan ,createUserBids,getUserBid} from "../Controller/usercontroller.js";

const router = express.Router()
router.post('/register',userRegister)
router.post('/login',userLogin)

// ADMIN KI API 
router.get('/admin-users-list',adminUsersList)
router.get('/admin-projects-list',adminProjectList)
router.get('/admin-clients-list',adminClientsList)
router.post('/admin-create-plans',createMaterPlan)
router.get('/admin-get-plans',getMaterPlan)
router.delete('/admin-delete-plan/:id',deleteMasterPlan)
router.get('/admin-stats',adminStats)

// CLIENT KI API

router.post('/client-post-project',postProject);

// CLIENT PROJECT LIST KI API

router.get('/client-project-list',clientProjectList);

// PLANS KI API

// USER KI API
router.post('/user-purchase-plan',userPurchasePlan)
router.post('/user-create-bids',createUserBids);
router.get('/user-get-bids',getUserBid);










export default router;




