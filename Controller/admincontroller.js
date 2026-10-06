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
        const result = await userModel.find({ type: "user" }).select('-password');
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
        });
    }
};

export const adminProjectList = async (req, res) => {
    try {
        const raw = await projectModel.find().sort({ createdAt: -1 });
        const result = await Promise.all(
            raw.map(async (project) => {
                const p = project.toObject ? project.toObject() : { ...project._doc };
                const cId = p.clientId || p.client;
                if (cId) {
                    const clientUser = await userModel.findById(cId).select('name email company profile');
                    if (clientUser) {
                        p.clientName = clientUser.name || clientUser.company || 'Client';
                        p.clientProfile = clientUser.profile || '';
                    }
                }
                return p;
            })
        );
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
        });
    }
};


export const adminClientsList = async (req, res) => {
    try {
        const result = await userModel.find({ type: "client" }).select('-password');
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
        });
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
                    freelancerProfile: freelancer?.profile || '',
                    projectTitle: project?.title || 'Unknown Project',
                    projectId: project?._id,
                    clientName: client?.name || client?.email || 'Client',
                    clientProfile: client?.profile || ''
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

export const adminDeleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        const { permanent } = req.query;

        if (permanent === 'true') {
            const result = await projectModel.findByIdAndDelete(id);
            if (!result) {
                return res.json({
                    code: 404,
                    success: false,
                    message: "Project not found",
                    result: null,
                    error: true
                });
            }
            await bidsModel.deleteMany({ projectId: id });
            return res.json({
                code: 200,
                success: true,
                message: "Project permanently deleted",
                result: result,
                error: false
            });
        }

        // Soft reject so client and admin see 'Rejected by Admin'
        const result = await projectModel.findByIdAndUpdate(
            id,
            { status: 'rejected by admin' },
            { new: true }
        );

        if (!result) {
            return res.json({
                code: 404,
                success: false,
                message: "Project not found",
                result: null,
                error: true
            });
        }

        res.json({
            code: 200,
            success: true,
            message: "Project rejected by admin successfully",
            result: result,
            error: false
        });
    } catch (err) {
        console.error("adminDeleteProject error:", err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: null,
            error: true
        });
    }
};

export const adminRejectProject = adminDeleteProject;

export const adminToggleUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userModel.findById(id);
        if (!user) {
            return res.json({ code: 404, success: false, message: "User not found", error: true });
        }
        const isCurrentlyActive = user.status === 'active' || user.status === true || user.status === 'true';
        const newStatus = isCurrentlyActive ? 'blocked' : 'active';
        const updated = await userModel.findByIdAndUpdate(id, { status: newStatus }, { new: true });
        res.json({
            code: 200,
            success: true,
            message: `User has been ${newStatus === 'blocked' ? 'blocked' : 'activated'} successfully`,
            result: updated,
            error: false
        });
    } catch (err) {
        console.error("adminToggleUserStatus error:", err);
        res.json({ code: 500, success: false, message: "Internal Server Error", error: true });
    }
};

export const adminDeleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await userModel.findByIdAndDelete(id);
        if (!result) {
            return res.json({ code: 404, success: false, message: "User not found", error: true });
        }
        await bidsModel.deleteMany({ userId: id });
        res.json({
            code: 200,
            success: true,
            message: "User deleted successfully",
            result: result,
            error: false
        });
    } catch (err) {
        console.error("adminDeleteUser error:", err);
        res.json({ code: 500, success: false, message: "Internal Server Error", error: true });
    }
};
