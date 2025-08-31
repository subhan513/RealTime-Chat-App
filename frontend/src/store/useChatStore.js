import { create } from "zustand";
import { AxiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";
export const useChatStore = create((set, get) => ({
  users: [],
  messages: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,

  getUsers: async () => {
    try {
      set({ isUsersLoading: true });
      const response = await AxiosInstance.get("/message/users");
      if (response.status === 200) {
        set({ users: response.data });
        toast.success("Users fetched successfully");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      throw error;
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    try {
      set({ isMessagesLoading: true });
      const messages = await AxiosInstance.get(`/message/${userId}`);
      set({ messages: messages.data });
      toast.success("Messages fetched successfully");
    } catch (error) {
      console.error("Error fetching messages:", error);
      throw error;
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();
    try {
      const res = await AxiosInstance.post(`/message/send/${selectedUser._id}`, messageData);
      set({ messages: [...messages, res.data] });

    } catch (error) {
      toast.error(error.response.data.message);
    }
  },
  setSelectedUser: (user) => {
    set({ selectedUser: user });
  },
   subscribeToMessage: () => {
    const { selectedUser } = get();
    if (!selectedUser) {
      return;
    }
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.on("newMessage", (newMessage) => {
      if (newMessage.senderId !== selectedUser._id) {
        return 
      }
      set({ messages: [...get().messages, newMessage] });
    });
  },
  unSubscribeToMessage: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.off("newMessage");
  }
}));
