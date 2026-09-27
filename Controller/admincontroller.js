import { userModel, projectModel, masterPlansModel, bidsModel } from "../Module/module.js";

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
};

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
};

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
};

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

export const adminBidsList = async (req, res) => {
    try {
        const rawBids = await bidsModel.find().sort({ createdAt: -1 });
        const result = await Promise.all(
            rawBids.map(async (bid) => {
                const freelancer = await userModel.findById(bid?.userId);
                const project = await projectModel.findById(bid?.projectId);
                let client = null;
                if (project && (project.clientId || project.client)) {
                    client = await userModel.findById(project.clientId || project.client);
                }
                return {
                    _id: bid._id,
                    amount: bid.amount,
                    status: bid.status || 'pending',
                    createdAt: bid.createdAt,
                    freelancerName: freelancer?.name || freelancer?.email || 'N/A',
                    freelancerId: freelancer?._id,
                    projectTitle: project?.title || 'Unknown Project',
                    projectId: project?._id,
                    clientName: client?.name || client?.email || 'Client'
                };
            })
        );
        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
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

export const adminBidAction = async (req, res) => {
    try {
        const { bidId, status } = req.body;
        const result = await bidsModel.findByIdAndUpdate(bidId, { status }, { new: true });
        res.json({
            code: 200,
            success: true,
            message: `Bid status updated to ${status}`,
            result,
            error: false
        });
    } catch (err) {
        console.error(err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            error: true
        });
    }
};
