import { userModel } from "../Module/module.js";


export const userRegister = async (req, res) => {
    try {
        const { name, email, password, type } = req.body;
        const isExist = await userModel.findOne({ email });
        if (isExist) {
            res.json({
                code: 400,
                success: false,
                message: "User Already Exists",
                result: isExist,
                error: true
            })
        } else {
            const data = new userModel({ name, email, password, type });
            const result = await data.save();
            res.json({
                code: 200,
                success: true,
                message: "User registered successfully",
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

export const userLogin = async (req, res) => {
    try {
        const { email, password, type } = req.body;
        const isMatch = await userModel.findOne({ email, password });
        if (isMatch) {
            if (!isMatch.type && type) {
                isMatch.type = type;
                await isMatch.save();
            }
            res.json({
                code: 200,
                success: true,
                message: "user login Successfully",
                result: isMatch,
                error: false
            })
        } else {
            res.json({
                code: 400,
                success: false,
                message: "Internal Credentials",
                result: "",
                error: true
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