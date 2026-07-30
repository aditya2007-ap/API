import mongoose from "mongoose";
import { projectModel } from "../Module/module.js";

export const postProject = async (req, res) => {
    try {
        const { clientId, title, desc,  budget, duration, time } = req.body;
        const id = clientId ;
        const projectDesc =  desc;
        const projectDuration =  duration || time;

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
        const id = clientId ;
        const result = await projectModel.find({clientId});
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