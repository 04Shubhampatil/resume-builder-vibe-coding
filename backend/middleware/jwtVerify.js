
import jwt from "jsonwebtoken";
const jwtVerify = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.cookies?.token || req.header("Authorization")?.replace("Bearer ", "");

  
     


        if (!token) {
            return res.status(401).json({
                message: "Unauthorized",
                success: false,
            });
        }
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, { algorithms: ["HS256"] });
        req.user = decoded;

        next();
    } catch (error) {
        console.log("JWT verification failed:", error.message);
        return res.status(401).json({
            message: "Invalid or expired token",
            success: false,
        });

    }
}

export{
    jwtVerify
}
