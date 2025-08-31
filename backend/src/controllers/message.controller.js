import cloudinary from "../lib/cloudinary.js";
import User from "../models/user.model.js";
import Message from "../models/message.model.js"
import { io } from "../lib/socket.js";
import {getRecieverSocket} from "../lib/socket.js"

export const getUsersBySidebar = async (req, res) => {
  try {
    const LoggedInUserId = req.user._id;
    const filteredUser = await User.find({
      _id: { $ne: LoggedInUserId },
    }).select("-password");
    res.status(200).json(filteredUser);
  } catch (error) {
    console.log("Error to fetching the user for sidebar");
  }
};

export const getUserbyId = async (req,res) => {
  try {
  const {id : usertoChatId} = req.params;
  const senderId = req.user._id;
  const getUserMessages  = await Message.find({
    $or : [
      {senderId : senderId,receiverId : usertoChatId},
      {senderId : usertoChatId,receiverId : senderId}
    ]
  })
  res.status(200).json(getUserMessages);
  } catch (error) {
    console.log("Error to fetching the user messages");
    res.status(500).json({ message: "Failed to fetch messages" });
  }
}

export const sendMessage = async (req,res) => {
  const {id : receiverId} = req.params;
  const senderId = req.user._id;
  const {text,image} = req.body;

  let imageUrl = null;
  
  // Only upload if image exists
  if (image) {
    try {
      const UploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = UploadResponse.secure_url;
    } catch (uploadError) {
      console.log("Error uploading image:", uploadError);
      return res.status(400).json({ message: "Failed to upload image" });
    }
  }

  try {
    const newMessage = await Message.create({
      senderId,
      receiverId,
      text: text, // Fixed: use 'text' field as per schema
      image: imageUrl
    });
    res.status(200).json(newMessage);
    const recieversocketId = getRecieverSocket(receiverId)
    if (recieversocketId) {
       io.to(recieversocketId).emit("newMessage",newMessage)
    }
  } catch (error) {
    console.log("Error to sending the message");
    res.status(500).json({ message: "Failed to send message" });
  }
}