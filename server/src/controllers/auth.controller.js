import User from "../models/user.model.js";



const genrateAccessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = await user.genrateAccessToken();
        const refreshToken = await user.genrateRefreshToken();

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })
        return { accessToken, refreshToken }

    } catch (error) {
        console.log(`error while genrating token`, error)
    }
}



export const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name?.trim() || !email?.trim() || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existedUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (existedUser) {
            return res.status(409).json({ message: "User already registered" });
        }


        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password,
        });

        const createdUser = {
            _id: user._id,
            name: user.name,
            email: user.email,
        };

        return res.status(201).json({
            message: "User registered successfully",
            user: createdUser,
        });
    } catch (error) {
        console.error("Signup error:", error);
        return res.status(500).json({ message: "User registration error" });
    }
};


export const signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existedUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (!existedUser) {
            return res.status(409).json({ message: "User not registered" });
        }

        const isMatchPassword = await existedUser.isCompresion(password);
        if (!isMatchPassword) {
            return res.status(209).json({ message: "Invalid Password" })
        }


        const { accessToken, refreshToken } = await genrateAccessAndRefreshToken(existedUser._id)

        const loggedInUser = await User.findById(existedUser._id).select("-password -refreshToken")

        const options = {
            httpOnly: true,
            sameSite: 'strict',
            secure: false
        }

        return res.status(200)
            .cookie('accessToken', accessToken, options)
            .cookie('refreshToken', refreshToken, options)
            .json({ message: "user login successfully", user: loggedInUser })

    } catch (error) {
        console.error("Signin error:", error);
        return res.status(500).json({ message: "User signin error" });
    }
}


export const logout = async (req, res) => {

    await User.findByIdAndUpdate(
        req.user?._id,
        {
            $unset: {
                refreshToken: 1
            }
        },
        {
            new: true
        }
    )
    const options = {
        httpOnly: true,
        sameSite: 'strict',
        secure: false
    }

    return res.status(200)
        .clearCookie('accessToken', options)
        .clearCookie('refreshToken', options)
        .json({ message: "user logged Out successfully !" })

}


