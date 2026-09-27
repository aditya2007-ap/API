import express from "express";
import { userRegister, userLogin } from "../Controller/controller.js";
import { adminUsersList } from "../Controller/admincontroller.js";
import { adminClientsList, adminProjectList, createMaterPlan, getMaterPlan, deleteMasterPlan, adminStats, adminBidsList, adminBidAction } from "../Controller/admincontroller.js";
import { postProject } from "../Controller/clientcontroller.js";
import { clientProjectList, clientBidingList, clientBidingActions, clientStats } from "../Controller/clientcontroller.js";
import { userPurchasePlan, createUserBids, getUserBid, userStats, getFeaturedFreelancers, getProfile, updateProfile } from "../Controller/usercontroller.js";
import { getAllTestimonials, addTestimonial, deleteTestimonial } from '../Controller/testimonialcontroller.js';


const router = express.Router()
router.post('/register', userRegister)
router.post('/login', userLogin)

// ADMIN KI API 
router.get('/admin-users-list', adminUsersList)
router.get('/admin-projects-list', adminProjectList)
router.get('/admin-clients-list', adminClientsList)
router.post('/admin-create-plans', createMaterPlan)
router.get('/admin-get-plans', getMaterPlan)
router.delete('/admin-delete-plan/:id', deleteMasterPlan)
router.get('/admin-stats', adminStats)
router.get('/admin-bids-list', adminBidsList)
router.put('/admin-bid-action', adminBidAction)

// CLIENT KI API
router.get('/client-stats', clientStats)
router.post('/client-post-project', postProject);
router.get('/client-project-list', clientProjectList);
router.get('/client-biding-list', clientBidingList);
router.put('/client-biding-action', clientBidingActions);


// USER KI API
router.post('/user-purchase-plan', userPurchasePlan)
router.post('/user-create-bids', createUserBids);
router.get('/user-get-bids', getUserBid);
router.get('/user-stats', userStats)


// TESTIMONIAL ROUTES
router.get('/testimonials', getAllTestimonials)
router.post('/testimonials', addTestimonial)
router.delete('/testimonials/:id', deleteTestimonial)

// PUBLIC FREELANCERS
router.get('/freelancers', getFeaturedFreelancers)

// PROFILE ROUTES (shared for user + client)
router.get('/get-profile', getProfile)
router.put('/update-profile', updateProfile)

export default router;




