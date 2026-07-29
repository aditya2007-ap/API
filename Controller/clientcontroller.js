import mongoose from "mongoose";
import { projectModel } from "../Module/module.js";

export const postProject = async (req, res) => {
    try {
        const { clientId, title, desc, budget, duration } = req.body;
        const isExist = await projectModel.findOne({ clientId, title })
        if (isExist) {
            res.json({
                code: 400,
                success: false,
                message: "project already exists",
                result: "",
                error: true
            })
        } else {
         const data =    new projectModel({ clientId, title, desc, budget, duration })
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
        const { clientId, title, desc, budget, duration } = req.body;
        const isExist = await projectModel.findOne({ clientId, title })
        if (isExist) {
            res.json({
                code: 400,
                success: false,
                message: "project already exists",
                result: "",
                error: true
            })
        } else {
         const data =    new projectModel({ clientId, title, desc, budget, duration })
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