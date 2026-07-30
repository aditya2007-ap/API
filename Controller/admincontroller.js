import { userModel, projectModel, masterPlansModel } from "../Module/module.js";

export const createMaterPlan = async (req, res) => {
    try {
        const { name, price, credits, tagline, features, popular } = req.body;
        const isExists = await masterPlansModel.findOne({ name, price });
        if (isExists) {
            res.json({
                code: 400,
                success: false,
                message: "Plan Already Exists",
                result: isExists,
                error: true
            })
        } else {
            const data = masterPlansModel({ name, price, credits, tagline, features, popular })
            const result = await data.save();
            res.json({
                code: 200,
                success: true,
                message: "Plan Added Successfully",
                result: result,
                error: false
            })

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

export const getMaterPlan = async (req, res) => {
    try {
        const result = await masterPlansModel.find().sort({ createdAt: -1 })
        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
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

export const deleteMasterPlan = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await masterPlansModel.findByIdAndDelete(id);
        res.json({
            code: 200,
            success: true,
            message: "Plan Deleted Successfully",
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

export const adminUsersList = async (req, res) => {
    try {
        const result = await userModel.find({ type: "user" });
        res.json({
            code: 200,
            success: true,
            message: "data fetched",
            result: result,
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


export const adminProjectList = async (req, res) => {
    try {
        const result = await projectModel.find();
        res.json({
            code: 200,
            success: true,
            message: "data fetched",
            result: result,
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
        const result = await userModel.find({ type: "client" });
        res.json({
            code: 200,
            success: true,
            message: "data fetched",
            result: result,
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

export const adminStats = async (req, res) => {
    try {
        // Use string literals for the type field values
        const users = await userModel.countDocuments({ type: "user" }) // or "user" based on your schema
        const clients = await userModel.countDocuments({ type: "client" }) // or "clients" based on your schema
        const projects = await projectModel.countDocuments()
        
        const result = { users, clients, projects }
        
        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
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
