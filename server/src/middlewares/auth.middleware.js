import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
const verifyAuth = async (req, res, next) => {
    try {
 
       const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "").trim();

        if (!token) {
            return res.status(401).json({ message: "Unauthorize request !" })
        }

        const decodedToken = await jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken")

        if (!user) {
            return res.status(401).json({ message: "Invalid Access Token" })
        }

        req.user = user
        next();


    } catch (error) {
        return res.status(500).json({ message: "Invalid Access Token Error", error })
    }
}

export default verifyAuth


 