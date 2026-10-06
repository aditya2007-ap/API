import bcrypt from "bcryptjs";
import { masterPlansModel, subscriptionModel, userModel, bidsModel, projectModel } from "../Module/module.js";

export const userPurchasePlan = async (req, res) => {
    try {
        const { planId, userId } = req.body;
        const plan = await masterPlansModel.findOne({ _id: planId });
        const user = await userModel.findOne({ _id: userId });
        const puranaCredit = user?.credit ? user?.credit : 0;
        const planCredit = plan?.credits;
        const finalCredit = parseInt(puranaCredit) + parseInt(planCredit)
        await userModel.updateOne({ _id: userId }, { $set: { credit: finalCredit } })
        const data = new subscriptionModel({ userId, planId });
        const result = await data.save()
        res.json({
            code: 200,
            success: true,
            message: "Plan Purchased Successfully",
            result: result,
            error: false
        })
    } catch (err) {
        console.log(err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: "",
            error: true
        })

    }

}

export const createUserBids = async (req, res) => {
    try {
        const { userId, projectId, amount, message } = req.body;

        // Check if project exists and is eligible for bidding
        const project = await projectModel.findById(projectId);
        if (!project) {
            return res.json({
                code: 404,
                success: false,
                message: "Project not found",
                result: "",
                error: true
            });
        }

        if (project.status === 'rejected' || project.status === 'rejected by admin') {
            return res.json({
                code: 400,
                success: false,
                message: "This project has been rejected by admin. Bidding is not allowed.",
                result: "",
                error: true
            });
        }

        if (project.status === 'closed' || project.status === 'completed' || project.status === true) {
            return res.json({
                code: 400,
                success: false,
                message: "This project has already been awarded and is closed for bidding.",
                result: "",
                error: true
            });
        }

        const isExists = await bidsModel.findOne({ userId, projectId });
        if (isExists) {
            return res.json({
                code: 400,
                success: false,
                message: "You have already placed a bid on this project",
                result: "",
                error: true
            });
        }

        const user = await userModel.findOne({ _id: userId });
        if (!user) {
            return res.json({
                code: 404,
                success: false,
                message: "User account not found.",
                result: "",
                error: true
            });
        }

        const isBlocked = user.status === 'blocked' || user.status === false || user.status === 'false';
        if (isBlocked) {
            return res.json({
                code: 403,
                success: false,
                message: "Your account has been blocked by the admin. You cannot place bids.",
                result: "",
                error: true
            });
        }

        const currentCredits = parseInt(user?.credit) || 0;
        if (currentCredits <= 0) {
            return res.json({
                code: 403,
                success: false,
                redirectToPlans: true,
                message: "You do not have bidding credits. Please purchase a credit plan to place bids on projects.",
                result: "",
                error: true
            });
        }

        const data = new bidsModel({
            userId,
            projectId,
            amount,
            message: message ? message.trim() : ''
        });
        const result = await data.save();
        const remCredits = currentCredits - 1;
        await userModel.updateOne({ _id: userId }, { $set: { credit: remCredits } });
        res.json({
            code: 200,
            success: true,
            message: "Bid Placed Successfully",
            remainingCredits: remCredits,
            result: result,
            error: false
        });

    } catch (err) {
        console.log(err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: "",
            error: true
        });
    }
};

export const getUserBid = async (req, res) => {
    try {
        const { userId } = req.query;
        const rawData = await bidsModel.find({ userId }).sort({ createdAt: -1 });
        const finalData = (await Promise.all(
            rawData?.map(async (item) => {
                const projectData = await projectModel.findOne({ _id: item?.projectId });
                // If project is rejected by admin or deleted, hide it from user's active proposals
                if (!projectData || projectData.status === 'rejected' || projectData.status === 'rejected by admin') {
                    return null;
                }
                const clientId = projectData?.clientId || projectData?.client;
                const clientUser = clientId ? await userModel.findById(clientId) : null;
                const rawStatus = (item?.status || 'pending').toLowerCase();
                let formattedStatus = 'Pending';
                if (rawStatus === 'accept' || rawStatus === 'accepted') {
                    formattedStatus = 'Accepted';
                } else if (rawStatus === 'reject' || rawStatus === 'rejected') {
                    formattedStatus = 'Rejected';
                }

                return {
                    _id: item?._id,
                    projectId: projectData?._id,
                    title: projectData?.title,
                    budget: projectData?.budget,
                    amount: item?.amount,
                    message: item?.message || '',
                    status: formattedStatus,
                    rawStatus: item?.status,
                    projectStatus: projectData?.status || 'open',
                    createdAt: item?.createdAt,
                    clientId: clientId,
                    clientName: clientUser?.name || clientUser?.email || 'Client',
                    clientProfile: clientUser?.profile || ''
                };
            })
        )).filter(Boolean);

        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
            result: finalData,
            error: false
        });

    } catch (err) {
        console.log(err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: [],
            error: true
        });
    }
};

export const userStats = async (req, res) => {
    try {
        const { userId } = req.query;
        const user = await userModel.findOne({ _id: userId });
        
        // Find user bids
        const rawBids = await bidsModel.find({ userId });
        let validBidsCount = 0;
        let acceptedCount = 0;
        let earning = 0;

        for (const bid of rawBids) {
            const project = await projectModel.findById(bid.projectId);
            // Ignore bids on projects that were rejected by admin
            if (project && project.status !== 'rejected' && project.status !== 'rejected by admin') {
                validBidsCount++;
                if (bid.status === 'accept' || bid.status === 'accepted') {
                    acceptedCount++;
                    earning += (parseInt(bid?.amount) || 0);
                }
            }
        }

        const result = {
            credits: user?.credit || 0,
            totalBids: validBidsCount,
            acceptedBids: acceptedCount,
            projectsCompleted: acceptedCount,
            Earning: earning
        };

        res.json({
            code: 200,
            success: true,
            message: "Data Fetched",
            result: result,
            error: false
        });

    } catch (err) {
        console.log(err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: "",
            error: true
        });
    }
};

export const userProjectsList = async (req, res) => {
    try {
        // Exclude only projects rejected by admin; return active and closed projects so users see closed status
        const raw = await projectModel.find({
            status: { $nin: ['rejected', 'rejected by admin'] }
        }).sort({ createdAt: -1 });

        const result = await Promise.all(
            raw.map(async (project) => {
                const p = project.toObject ? project.toObject() : { ...project._doc };
                const cId = p.clientId || p.client;
                if (cId) {
                    const clientUser = await userModel.findById(cId).select('name email company profile');
                    if (clientUser) {
                        p.clientName = clientUser.name || clientUser.company || 'Client';
                        p.clientProfile = clientUser.profile || '';
                        p.clientCompany = clientUser.company || '';
                    }
                }
                return p;
            })
        );

        res.json({
            code: 200,
            success: true,
            message: "Projects fetched",
            result: result,
            error: false
        });
    } catch (err) {
        console.error(err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: [],
            error: true
        });
    }
};


// GET all freelancers (type=user) for public featured section
export const getFeaturedFreelancers = async (req, res) => {
    try {
        const freelancers = await userModel.find({
            type: 'user',
            name: { $exists: true, $ne: '' },
            status: { $ne: 'false', $ne: false }
        })
            .select('name email phone headline skill rate location bio profile createdAt')
            .sort({ createdAt: -1 })
            .limit(3);
        res.json({
            code: 200,
            success: true,
            message: "Freelancers fetched",
            result: freelancers,
            error: false
        });
    } catch (err) {
        res.json({ code: 500, success: false, message: "Internal Server Error", result: [], error: true });
    }
};


// GET user/client profile by ID
export const getProfile = async (req, res) => {
    try {
        const { userId } = req.query;
        const user = await userModel.findById(userId).select('-password');
        if (!user) {
            return res.json({ code: 404, success: false, message: "User not found", result: "", error: true });
        }
        res.json({ code: 200, success: true, message: "Profile fetched", result: user, error: false });
    } catch (err) {
        res.json({ code: 500, success: false, message: "Internal Server Error", result: "", error: true });
    }
};

// UPDATE user/client/admin profile
export const updateProfile = async (req, res) => {
    try {
        const { userId, name, email, phone, company, location, bio, headline, rate, skill, department, profile, currentPassword, newPassword } = req.body;
        
        if (!userId) {
            return res.json({ code: 400, success: false, message: "User ID is required", result: "", error: true });
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ code: 404, success: false, message: "User not found", result: "", error: true });
        }

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        if (phone !== undefined) updateData.phone = phone;
        if (company !== undefined) updateData.company = company;
        if (location !== undefined) updateData.location = location;
        if (bio !== undefined) updateData.bio = bio;
        if (headline !== undefined) updateData.headline = headline;
        if (rate !== undefined) updateData.rate = rate;
        if (skill !== undefined) updateData.skill = skill;
        if (department !== undefined) updateData.department = department;
        if (profile !== undefined) updateData.profile = profile;

        if (newPassword && newPassword.trim()) {
            if (!currentPassword) {
                return res.json({ code: 400, success: false, message: "Current password is required to set a new password", result: "", error: true });
            }
            let isCurrentMatch = false;
            if (user.password && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'))) {
                isCurrentMatch = await bcrypt.compare(currentPassword, user.password);
            } else {
                isCurrentMatch = (user.password === currentPassword);
            }
            if (!isCurrentMatch) {
                return res.json({ code: 400, success: false, message: "Current password does not match", result: "", error: true });
            }
            updateData.password = await bcrypt.hash(newPassword.trim(), 10);
        }

        const updated = await userModel.findByIdAndUpdate(userId, { $set: updateData }, { new: true }).select('-password');
        res.json({ code: 200, success: true, message: "Profile updated successfully", result: updated, error: false });
    } catch (err) {
        console.error("updateProfile error:", err);
        res.json({ code: 500, success: false, message: "Internal Server Error", result: "", error: true });
    }
};
