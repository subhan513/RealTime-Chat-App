import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cloudinary from "../lib/cloudinary.js";

export const singup = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;
        
        if (!fullName || !email || !password) {
            return res.status(400).json({ Message: "All Fields are required" });
        }
        
        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ Message: "User Already exists" });
        }
        
        const hashed_password = await bcrypt.hash(password, 10);
        
        const newUser = new User({ fullName, email, password: hashed_password });
        await newUser.save();
        
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "7d" });
        
        // Set cookie first
        res.cookie("jwt", token, { 
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            maxAge: 7 * 24 * 60 * 60 * 1000 
        });
        
        // Then send response
        return res.status(201).json({
            Message: "User Created Successfully",
            _id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
            profilePic: newUser.profilePic,
            token: token
        });
        
    } catch (error) {
        console.error("Signup error:", error);
        return res.status(500).json({ Message: "Internal server error" });
    }
}

export const login =async(req, res) => {
    const{email, password}   = req.body;
    try {
        const user = await User.findOne({email})
        if (!user) {
            return res.status(400).json({message : "User not Found"}) 
        }
        const userpassword = await  bcrypt.compare(password,user.password);
        if (!userpassword) {
            return  res.status(400).json({message : "Inavlid Credentails"})
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "7d" });
        res.cookie("jwt", token, { 
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            maxAge: 7 * 24 * 60 * 60 * 1000 
        });
         return res.status(200).json({
            token,
            _id : user._id,
            fullName : user.fullName,
            email : user.email,
            profilePic : user.profilePic
         })

    } catch (error) {
        console.error("Login Error",error)
        return res.status(500).json({message : "Internal Server Error"})
    }
}

export const logout = (req, res) => {
    res.cookie("jwt", "", { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production', 
        maxAge: 1 
    });
    return res.status(200).json({ message: "User Logout Successfully" });
}
export const updateProfile = async (req, res) => {
    try {
        const { profilePic } = req.body;
        const userId = req.user._id;  // Fixed: direct assignment, not destructuring
        
        if (!profilePic) {
            return res.status(400).json({ message: "Profile Picture is required" });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        const uploadResponse = await cloudinary.uploader.upload(profilePic);
        const UpdatedUser = await User.findByIdAndUpdate(
            userId, 
            { profilePic: uploadResponse.secure_url }, 
            { new: true }
        );
        
        if (!UpdatedUser) {
            return res.status(500).json({ message: "Failed to update profile picture" });
        }
        
        return res.status(200).json({ 
            message: "Profile Picture updated successfully",
         UpdatedUser
        });
        
    } catch (error) {
        console.error("Update Profile Error", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
} 
export const CheckAuth = async (req, res) => {
    try {
        return res.status(200).json(req.user);
    } catch (error) {
        console.error("CheckAuth error:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
}
