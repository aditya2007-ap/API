import { userModel } from "../Module/module.js";

export const adminUsersList = async (req, res) => {
    try {
   const result =    await userModel.find({type:"user"});
   res.json({
            code: 200,
            success: true,
            message: "data fetched",
            result:result,
            error: false
        });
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

export const adminClientsList = async (req, res) => {
    try {
   const result =    await userModel.find({type:"client"});
   res.json({
            code: 200,
            success: true,
            message: "data fetched",
            result:result,
            error: false
        });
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