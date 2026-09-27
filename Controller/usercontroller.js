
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
        const { userId, projectId, amount } = req.body;
        const isExists = await bidsModel.findOne({ userId, projectId });
        if (isExists) {
            res.json({
                code: 500,
                success: false,
                message: "You have Already Placed",
                result: "",
                error: true
            })
        } else {
            const user = await userModel.findOne({ _id: userId });
            if (user?.credit > 0) {
                const data = new bidsModel({ userId, projectId, amount });
                const result = await data.save();
                const remCredits = parseInt(user?.credit) - 1
                await userModel.updateOne({ _id: userId }, { $set: { credit: remCredits } })
                res.json({
                    code: 200,
                    success: true,
                    message: "Bids Placed Successfully",
                    result: "",
                    error: false
                })

            } else {
                res.json({
                    code: 400,
                    success: false,
                    message: "You have Not Sufficient Credits , Please Purchase Plan",
                    result: "",
                    error: true
                })
            }
        }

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

export const getUserBid = async (req, res) => {
    try {
        const { userId } = req.query;
        const rawData = await bidsModel.find({ userId });
        const finalData = await Promise.all(
            rawData?.map(async (item) => {
                const projectData = await projectModel.findOne({ _id: item?.projectId })
                return {
                    title: projectData?.title,
                    budget: projectData?.budget,
                    amount: item?.amount,
                    status: item?.status
                }
            })
        )
        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
            result: finalData,
            error: true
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

export const userStats = async (req, res) => {
    try {
        const { userId } = req.query;
        const user = await userModel.findOne({ _id: userId });
        const bids = await bidsModel.countDocuments({ userId });
        const acceptedBids = await bidsModel.countDocuments({ userId, status: "accept" });
        const raw = await bidsModel.find({ userId, status: "accept" });
        const earning = raw && raw.length > 0 
            ? raw.reduce((t, item) => t + (parseInt(item?.amount) || 0), 0) 
            : 0;
        const result = {
            credits: user?.credit || 0,
            totalBids: bids || 0,
            acceptedBids: acceptedBids || 0,
            Earning: earning || 0
        }
        res.json({
            code: 200,
            success: true,
            message: "Data Fetched",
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
};


// GET all freelancers (type=user) for public featured section
export const getFeaturedFreelancers = async (req, res) => {
    try {
        const freelancers = await userModel.find({ type: 'user' })
            .select('name headline skill rate location bio profile createdAt')
            .sort({ createdAt: -1 });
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

// UPDATE user/client profile
export const updateProfile = async (req, res) => {
    try {
        const { userId, name, phone, company, location, bio, headline, rate, skill } = req.body;
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (phone !== undefined) updateData.phone = phone;
        if (company !== undefined) updateData.company = company;
        if (location !== undefined) updateData.location = location;
        if (bio !== undefined) updateData.bio = bio;
        if (headline !== undefined) updateData.headline = headline;
        if (rate !== undefined) updateData.rate = rate;
        if (skill !== undefined) updateData.skill = skill;

        const updated = await userModel.findByIdAndUpdate(userId, { $set: updateData }, { new: true }).select('-password');
        if (!updated) {
            return res.json({ code: 404, success: false, message: "User not found", result: "", error: true });
        }
        res.json({ code: 200, success: true, message: "Profile updated successfully", result: updated, error: false });
    } catch (err) {
        res.json({ code: 500, success: false, message: "Internal Server Error", result: "", error: true });
    }
};
