import {create} from "zustand";
import { AxiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import {io} from "socket.io-client"

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:5001" : "/";

export const useAuthStore = create((set,get)=>({
  authUser : null,
  isSigningUp : false,
  isLoggingIn : false,
  isUpdatingProfile : false,
  socket : null,

  isCheckingAuth : true,
  onlineUsers: [],

 checkAuth: async () => {
    try {
      const res = await AxiosInstance.get("/auth/check");

      set({ authUser: res.data });
      get().connectSocket()
    } catch (error) {
      console.log("Error in checkAuth:", error);
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },
 signup : async (data) =>{
      set({ isSigningUp: true });
  try {
    let res = await AxiosInstance.post("/auth/signup",data)
    set({authUser : res.data})
    get().connectSocket()
  } catch (error) {
    console.log(error);
  }
  finally {
      set({ isSigningUp: false });
  }
  },
  logout : async () => {
    try {
      await AxiosInstance.post("/auth/logout");
      set({authUser: null});
      toast.success("Logged Out Successfully")
      get().disconnectSocket()
    } catch (error) {
      console.log("Something went Wrong", error);
      toast.error("Something went Wrong")
    }
    
  },
  login : async (data) => {
    try {
      set({isLoggingIn : true})
      const res = await AxiosInstance.post("/auth/login",data);
      set({authUser : res.data})
      get().connectSocket()
    } catch (error) {
      console.log("Error in login:", error);
    } finally {
      set({isLoggingIn : false})
    }
  },
  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });
    try {
      const res = await AxiosInstance.put("/auth/updateProfile", data);
      set({ authUser: res.data });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.log("error in update profile:", error);
      toast.error(error.response.data.message);
    } finally {
      set({ isUpdatingProfile: false });
    }
  },
   connectSocket:() =>{
    const {authUser} = get()
    if (!authUser || get().socket?.connected) return
    const socket = io(BASE_URL,{
      query : {
      userId : authUser._id
      },
    })
    socket.connect()
    set({socket : socket})
    socket.on("getOnlineUsers",(userIds)=>{
  set({onlineUsers: userIds})
    })

   },
disconnectSocket: () => {
  if (get().socket?.connected) {
    get().socket.disconnect();
  }
  set({ socket: null });
}
}))