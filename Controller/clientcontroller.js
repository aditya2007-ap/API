import mongoose from "mongoose";
import { projectModel, bidsModel, userModel } from "../Module/module.js";

export const postProject = async (req, res) => {
    try {
        const { clientId, title, desc, budget, duration, time } = req.body;
        const id = clientId;
        const projectDesc = desc;
        const projectDuration = duration || time;

        const isExist = await projectModel.findOne({ clientId, title });

        if (isExist) {
            res.json({
                code: 400,
                success: false,
                message: "project already exists",
                result: "",
                error: true
            })
        } else {
            const data = new projectModel({
                clientId: id,

                title,
                desc: projectDesc,
                budget,
                duration: projectDuration,

                time: projectDuration
            });
            const result = await data.save();
            res.json({
                code: 200,
                success: true,
                message: "project posted Successfully",
                result: result,
                error: false
            })
        }

    } catch (err) {
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: "",
            error: true
        })
    }
};

export const clientProjectList = async (req, res) => {
    try {
        const { clientId } = req.query;
        const id = clientId;
        const result = await projectModel.find({ clientId });
        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
            result: result,
            error: false
        })

    } catch (err) {
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: "",
            error: true
        })
    }
};

export const clientBidingList = async (req, res) => {
    try {
        const { projectId } = req.query;
        const raw = await bidsModel.find({ projectId })
        const finalData = await Promise.all(
            raw?.map(async (item) => {
                const user = await userModel.findOne({ _id: item?.userId })
                return {
                    _id: item?._id,
                    amount: item?.amount,
                    status: item?.status,
                    userId: user?._id,
                    user_name: user?.name,
                    user_email: user?.email,

                }
            })
        )
        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
            result: finalData,
            error: false
        })

    } catch (err) {
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: "",
            error: true
        })
    }
};

export const clientBidingActions = async (req, res) => {
    try {

        const { projectId, status, userId } = req.body;
        const result = await bidsModel.updateOne({ projectId, userId }, { $set: { status } });
        res.json({
            code: 200,
            success: true,
            message: "Status Updated",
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


export const clientStats = async (req, res) => {
    try {
        const { clientId } = req.query;
        const totalProjects = await projectModel.countDocuments({ clientId });
        const projects = await projectModel.find({ clientId });
        const projectIds = projects.map(item => item._id);
        const totalBids = await bidsModel.countDocuments({ projectId: { $in: projectIds } });
        const acceptedBids = await bidsModel.countDocuments({ projectId: { $in: projectIds }, status: "accept" });
        
        const result = { 
            totalProjects: totalProjects || 0, 
            totalBids: totalBids || 0, 
            acceptedBids: acceptedBids || 0 
        };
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

