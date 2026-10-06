import bcrypt from "bcryptjs";
import { userModel } from "../Module/module.js";

export const userRegister = async (req, res) => {
    try {
        const { name, email, password, type } = req.body;
        const isExist = await userModel.findOne({ email });
        if (isExist) {
            return res.json({
                code: 400,
                success: false,
                message: "User Already Exists",
                result: null,
                error: true
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const data = new userModel({ name, email, password: hashedPassword, type });
        const savedUser = await data.save();
        const userObj = savedUser.toObject();
        delete userObj.password;

        return res.json({
            code: 200,
            success: true,
            message: "User registered successfully",
            result: userObj,
            error: false
        });
    } catch (err) {
        console.error("userRegister error:", err);
        return res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: null,
            error: true
        });
    }
};

export const userLogin = async (req, res) => {
    try {
        const { email, password, type } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({
                code: 400,
                success: false,
                message: "Invalid Credentials",
                result: null,
                error: true
            });
        }

        let isMatch = false;
        if (user.password && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'))) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            isMatch = (user.password === password);
            if (isMatch) {
                user.password = await bcrypt.hash(password, 10);
                await user.save();
            }
        }

        if (isMatch) {
            if (!user.type && type) {
                user.type = type;
                await user.save();
            }
            const userObj = user.toObject();
            delete userObj.password;

            return res.json({
                code: 200,
                success: true,
                message: "User login successful",
                result: userObj,
                error: false
            });
        } else {
            return res.json({
                code: 400,
                success: false,
                message: "Invalid Credentials",
                result: null,
                error: true
            });
        }
    } catch (err) {
        console.error("userLogin error:", err);
        return res.json({
            code: 500,
            success: false,
            message: "Internal Server Error",
            result: null,
            error: true
        });
    }
};






















//  try {
//         const { name, email, password } = req.body;
//         const ifExist = await userModel.findOne({ email });
//         if (ifExist) {
//               res.json({
//                 code: 400,
//                 success: false,
//                 message: "user with this email already exists",
//                 error: true
//             });
//         }
//         const data = new userModel({ name, email, password });
//         const result = await data.save();
//           res.json({
//             code: 201,
//             success: true,
//             message: "user added successfully",
//             data: result
//         });
//     } catch (err) {
//           res.json({
//             code: 500,
//             success: false,
//             message: err.message,
//             error: true
//         });
//     }