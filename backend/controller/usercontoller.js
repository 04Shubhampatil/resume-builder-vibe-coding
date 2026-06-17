
import User from "../models/usermodel.js";

const generateAccessTokenAndRefreshToken = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new Error("user not found");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;//update refreshToken
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken }
}

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        console.log(name, email, password);

        if (!name || !email || !password) {
            return res.
                status(400)
                .json({
                    message: "Name, email, and password are required"
                });
        }

        const existUser = await User.findOne({ $or: [{ email }, { name }] });



        if (existUser) {
            return res.status(404).json({
                "message": "user alredy exits",
                "success": false
            })
        }



        const user = await User.create({
            name,
            email,
            password
        })

        const createdUser = await User.findById(user._id).select("-password -refreshToken");


        if (!createdUser) {
            return res.status(404).json({
                "message": "user not found",
                "success": false
            })

        }

        return res.status(201).json({
            "message": "user created successfully",
            "success": true,
            "user": createdUser
        })



    } catch (error) {
        console.log(error);
        return res.status(500).json({
            "message": error.message || "server error",
            "success": false
        });
    }
}

const login = async (req, res) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.
                status(400)
                .json({
                    message: "Email and password are required"
                });
        }

        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return res.status(404).json({
                "message": "user not found",
                "success": false
            })
        }

        if (!user.password) {
            return res.status(400).json({
                "message": "Please login with Google for this account",
                "success": false
            })
        }
        const isMatch = await user.comparePassword(password);



        if (!isMatch) {
            return res.status(400).json({
                "message": "incorrect password",
                "success": false
            })
        }

        const { accessToken, refreshToken } = await generateAccessTokenAndRefreshToken(user._id);


        const loggedInUser = await User.findById(user._id).select("-password -refreshToken");


        if (!loggedInUser) {
            return res.status(404).json({
                "message": "user not found",
                "success": false
            })
        }

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000
        };

        return res.status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json({
                "message": `welcome back ${user.name}`,
                user: loggedInUser,
                accessToken,
                refreshToken,
                "success": true,

            });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            "message": error.message || "server error",
            "success": false
        })
    }
}

const logout = async (req, res) => {
    try {

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        };

        res.clearCookie("accessToken", options);
        res.clearCookie("refreshToken", options);
        return res.status(200).json({
            "message": "logout successfully",
            "success": true
        })

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}

const getMe = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized",
                success: false
            });
        }

        const user = await User.findById(userId).select("-password -refreshToken");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message || "Failed to load user",
            success: false
        });
    }
};

    export {
        register,
        login,
        generateAccessTokenAndRefreshToken,
        logout,
        getMe
    }
