import "dotenv/config";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import { projectModel, bidsModel, userModel, chatMessageModel } from "../Module/module.js";

// Helper: create nodemailer transporter
const getEmailTransporter = () => {
    const user = process.env.EMAIL_USER || process.env.GMAIL_USER;
    const pass = process.env.EMAIL_PASS || process.env.GMAIL_PASS;

    if (user && pass) {
        return nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: user.trim(),
                pass: pass.trim(),
            },
        });
    }

    return nodemailer.createTransport({
        jsonTransport: true,
    });
};

// Send email notification to freelancer on bid acceptance
export const sendAcceptanceEmail = async ({ freelancer, client, project, bid }) => {
    try {
        const recipientEmail = freelancer?.email;
        if (!recipientEmail) {
            console.warn("[Notification] No freelancer email found for bid acceptance notification.");
            return { success: false, reason: "No freelancer email found" };
        }

        const transporter = getEmailTransporter();
        const emailUser = process.env.EMAIL_USER || process.env.GMAIL_USER || "zentora.freelance@gmail.com";

        const freelancerName = freelancer?.name || "Freelancer";
        const clientName = client?.name || "Client";
        const clientEmail = client?.email || "Not specified";
        const clientPhone = client?.phone || "Not provided";
        const clientCompany = client?.company || "Individual Client";
        const clientLocation = client?.location || "Not specified";

        const projectTitle = project?.title || "Freelance Project";
        const projectDesc = project?.desc || project?.description || "Project details accepted by client.";
        const projectBudget = bid?.amount || project?.budget || "Agreed upon";
        const projectDuration = project?.duration || project?.time || project?.timeline || "Standard timeline";

        const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Proposal Accepted</title>
  <style>
    body { margin: 0; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f5f7; color: #1e293b; }
    .email-wrapper { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; }
    .email-header { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 36px 28px; text-align: center; color: #ffffff; }
    .badge-status { display: inline-block; background: #10b981; color: #ffffff; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; padding: 6px 18px; border-radius: 9999px; margin-bottom: 14px; box-shadow: 0 4px 10px rgba(16,185,129,0.35); }
    .email-header h1 { margin: 0 0 8px; font-size: 26px; font-weight: 800; letter-spacing: -0.5px; }
    .email-header p { margin: 0; font-size: 15px; opacity: 0.95; }
    .email-body { padding: 32px 28px; }
    .greeting { font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 14px; }
    .intro-p { font-size: 15px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
    .section-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px 22px; margin-bottom: 20px; }
    .section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #4f46e5; margin-bottom: 14px; display: flex; align-items: center; gap: 8px; }
    .info-table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .info-table tr td { padding: 8px 0; border-bottom: 1px dashed #e2e8f0; vertical-align: top; }
    .info-table tr:last-child td { border-bottom: none; }
    .label { color: #64748b; font-weight: 600; width: 38%; }
    .val { color: #0f172a; font-weight: 600; }
    .budget-val { color: #059669; font-size: 16px; font-weight: 800; }
    .status-val { color: #16a34a; font-weight: 800; text-transform: uppercase; }
    .cta-box { text-align: center; margin: 32px 0 12px; }
    .cta-btn { display: inline-block; background: #4f46e5; color: #ffffff !important; text-decoration: none; font-weight: 700; font-size: 15px; padding: 14px 34px; border-radius: 10px; box-shadow: 0 4px 14px rgba(79,70,229,0.35); }
    .email-footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 24px; text-align: center; font-size: 12px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="email-header">
      <div class="badge-status">&#10003; STATUS: ACCEPTED</div>
      <h1>Congratulations, ${freelancerName}!</h1>
      <p>Your proposal has been accepted by the client.</p>
    </div>
    <div class="email-body">
      <div class="greeting">Hello ${freelancerName},</div>
      <p class="intro-p">
        We have great news! The client <strong>${clientName}</strong> has reviewed your bid proposal and officially accepted it. You can now begin collaborating with the client on Zentora.
      </p>

      <!-- Project Details -->
      <div class="section-card">
        <div class="section-title">&#128188; Project Details</div>
        <table class="info-table">
          <tr>
            <td class="label">Project Title:</td>
            <td class="val"><strong>${projectTitle}</strong></td>
          </tr>
          <tr>
            <td class="label">Proposal Status:</td>
            <td class="val status-val">Accepted</td>
          </tr>
          <tr>
            <td class="label">Agreed Budget:</td>
            <td class="val budget-val">&#8377; ${projectBudget}</td>
          </tr>
          <tr>
            <td class="label">Estimated Timeline:</td>
            <td class="val">${projectDuration}</td>
          </tr>
          <tr>
            <td class="label">Project Scope:</td>
            <td class="val" style="color: #475569; font-weight: normal;">${projectDesc}</td>
          </tr>
        </table>
      </div>

      <!-- Client Details -->
      <div class="section-card">
        <div class="section-title">&#128100; Client Contact Details</div>
        <table class="info-table">
          <tr>
            <td class="label">Client Name:</td>
            <td class="val">${clientName}</td>
          </tr>
          <tr>
            <td class="label">Client Gmail / Email:</td>
            <td class="val"><a href="mailto:${clientEmail}" style="color: #4f46e5; text-decoration: none;">${clientEmail}</a></td>
          </tr>
          <tr>
            <td class="label">Contact Phone:</td>
            <td class="val">${clientPhone}</td>
          </tr>
          <tr>
            <td class="label">Company / Org:</td>
            <td class="val">${clientCompany}</td>
          </tr>
          <tr>
            <td class="label">Location:</td>
            <td class="val">${clientLocation}</td>
          </tr>
        </table>
      </div>

      <div class="cta-box">
        <a href="http://localhost:5173/user-bids" class="cta-btn">View Proposal &amp; Chat with Client</a>
      </div>
    </div>
    <div class="email-footer">
      <p style="margin: 0 0 6px;">You received this email because you placed a proposal on Zentora Freelance Marketplace.</p>
      <p style="margin: 0;">&copy; ${new Date().getFullYear()} Zentora. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

        const mailOptions = {
            from: process.env.EMAIL_USER ? `"Zentora Marketplace" <${process.env.EMAIL_USER}>` : `"Zentora Marketplace" <${emailUser}>`,
            to: recipientEmail,
            subject: `🎉 Proposal Accepted: "${projectTitle}" - Zentora`,
            text: `Congratulations ${freelancerName}! Your proposal for "${projectTitle}" has been accepted by ${clientName}. Agreed budget: ₹${projectBudget}. Client Email: ${clientEmail}, Phone: ${clientPhone}. View your proposal and chat with client on Zentora: http://localhost:5173/user-bids`,
            html: htmlTemplate,
        };

        const result = await transporter.sendMail(mailOptions);
        console.log(`[Email Success] Acceptance notification sent to ${recipientEmail}`);
        return { success: true, result };
    } catch (err) {
        console.error("[Email Error] Failed to send acceptance email:", err);
        return { success: false, error: err.message };
    }
};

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
        const raw = await bidsModel.find({ projectId }).sort({ createdAt: -1 });
        const finalData = await Promise.all(
            raw?.map(async (item) => {
                const user = await userModel.findOne({ _id: item?.userId });
                const rawStatus = (item?.status || 'pending').toLowerCase();
                let normalizedStatus = 'pending';
                if (rawStatus === 'accept' || rawStatus === 'accepted') {
                    normalizedStatus = 'accepted';
                } else if (rawStatus === 'reject' || rawStatus === 'rejected') {
                    normalizedStatus = 'rejected';
                }
                return {
                    _id: item?._id,
                    amount: item?.amount,
                    message: item?.message || '',
                    status: normalizedStatus,
                    rawStatus: item?.status,
                    createdAt: item?.createdAt,
                    userId: user?._id,
                    user_name: user?.name,
                    user_email: user?.email,
                    user_phone: user?.phone,
                    user_skill: user?.skill,
                    user_headline: user?.headline,
                    user_rate: user?.rate || '',
                    user_location: user?.location || '',
                    user_bio: user?.bio || '',
                    user_profile: user?.profile || '',
                };
            })
        );
        res.json({
            code: 200,
            success: true,
            message: "Data fetched",
            result: finalData,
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

export const clientBidingActions = async (req, res) => {
    try {
        const { projectId, status, userId } = req.body;
        const rawStatus = (status || '').toLowerCase().trim();
        const normalizedStatus = (rawStatus === 'accept' || rawStatus === 'accepted') ? 'accepted' : 'rejected';

        // Persist status as 'accepted' or 'rejected'
        const result = await bidsModel.updateOne({ projectId, userId }, { $set: { status: normalizedStatus } });

        let emailSent = false;
        if (normalizedStatus === 'accepted') {
            // 1. Mark the project as closed to other users and record assigned freelancer
            await projectModel.findByIdAndUpdate(projectId, {
                $set: {
                    status: 'closed',
                    assignedTo: userId,
                    closedAt: new Date()
                }
            });

            // 2. Close out other pending bids on this project so they are marked as rejected/closed
            await bidsModel.updateMany(
                { projectId, userId: { $ne: userId }, status: { $in: ['pending', '', null] } },
                { $set: { status: 'rejected' } }
            );

            try {
                // Fetch Freelancer Details
                const freelancer = await userModel.findById(userId);

                // Fetch Project Details
                const project = await projectModel.findById(projectId);

                // Fetch Client Details
                let client = null;
                const clientId = project?.clientId || project?.client;
                if (clientId) {
                    client = await userModel.findById(clientId);
                }

                // Fetch Bid Details
                const bid = await bidsModel.findOne({ projectId, userId });

                if (freelancer && freelancer.email) {
                    console.log(`[Bid Accepted] Triggering email dispatch to freelancer: ${freelancer.email}`);
                    const mailRes = await sendAcceptanceEmail({ freelancer, client, project, bid });
                    emailSent = Boolean(mailRes?.success);
                } else {
                    console.log(`[Bid Accepted] Freelancer with ID ${userId} has no email registered.`);
                }
            } catch (mailErr) {
                console.error("[Bid Accepted] Error processing acceptance email:", mailErr);
            }
        } else if (normalizedStatus === 'rejected') {
            // Check if there is still any other accepted bid on this project
            const otherAccepted = await bidsModel.findOne({ projectId, status: { $in: ['accept', 'accepted'] } });
            if (!otherAccepted) {
                // Re-open project if no accepted bids remain
                await projectModel.findByIdAndUpdate(projectId, {
                    $set: {
                        status: false,
                        assignedTo: null
                    }
                });
            }
        }

        res.json({
            code: 200,
            success: true,
            status: normalizedStatus,
            message: normalizedStatus === 'accepted'
                ? "Bid accepted! Notification email with project and client details sent to freelancer."
                : "Bid rejected successfully.",
            result: result,
            emailSent: emailSent,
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

export const clientStats = async (req, res) => {
    try {
        const { clientId } = req.query;
        const totalProjects = await projectModel.countDocuments({ clientId });
        const projects = await projectModel.find({ clientId });
        const projectIds = projects.map(item => item._id);
        const totalBids = await bidsModel.countDocuments({ projectId: { $in: projectIds } });
        const acceptedBids = await bidsModel.countDocuments({ projectId: { $in: projectIds }, status: { $in: ["accept", "accepted"] } });
        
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

export const clientDeleteProject = async (req, res) => {
    try {
        const { id } = req.params;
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
        res.json({
            code: 200,
            success: true,
            message: "Project deleted successfully",
            result: result,
            error: false
        });
    } catch (err) {
        console.error("clientDeleteProject error:", err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: null,
            error: true
        });
    }
};

// Send a chat message for an accepted project/bid
export const sendChatMessage = async (req, res) => {
    try {
        const { projectId, bidId, senderId, senderName, senderRole, receiverId, message } = req.body;

        if (!projectId || !senderId || !message || !message.trim()) {
            return res.json({
                code: 400,
                success: false,
                message: "Project ID, sender ID, and message text are required",
                result: null,
                error: true
            });
        }

        const newMsg = new chatMessageModel({
            projectId: String(projectId),
            bidId: bidId ? String(bidId) : '',
            senderId: String(senderId),
            senderName: senderName || 'User',
            senderRole: senderRole || 'user',
            receiverId: receiverId ? String(receiverId) : '',
            message: message.trim(),
            createdAt: new Date()
        });

        const savedMsg = await newMsg.save();

        res.json({
            code: 200,
            success: true,
            message: "Message sent successfully",
            result: savedMsg,
            error: false
        });
    } catch (err) {
        console.error("sendChatMessage error:", err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: null,
            error: true
        });
    }
};

// Get chat messages for a specific project
export const getChatMessages = async (req, res) => {
    try {
        const { projectId, bidId } = req.query;

        if (!projectId) {
            return res.json({
                code: 400,
                success: false,
                message: "Project ID is required",
                result: [],
                error: true
            });
        }

        const messages = await chatMessageModel.find({ projectId: String(projectId) }).sort({ createdAt: 1 });

        res.json({
            code: 200,
            success: true,
            message: "Messages fetched successfully",
            result: messages,
            error: false
        });
    } catch (err) {
        console.error("getChatMessages error:", err);
        res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: [],
            error: true
        });
    }
};
