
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

