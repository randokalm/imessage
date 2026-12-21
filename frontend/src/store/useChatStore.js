import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

function errorMessage(error, fallback) {
  return error?.response?.data?.error || error?.response?.data?.message || fallback;
}

export const useChatStore = create((set, get) => ({
  activeTab: "chats", // "chats" | "contacts"
  conversations: [],
  contacts: [],
  messages: [],
  selectedUser: null,
  isConversationsLoading: false,
  isContactsLoading: false,
  isMessagesLoading: false,
  isSending: false,

  setActiveTab: (tab) => set({ activeTab: tab }),

  setSelectedUser: (user) => {
    if (get().selectedUser?._id === user?._id) return;
    set({ selectedUser: user, messages: [] });
  },

  getConversations: async () => {
    set({ isConversationsLoading: true });
    try {
      const res = await axiosInstance.get("/messages/conversations");
      set({ conversations: res.data });
    } catch (error) {
      toast.error(errorMessage(error, "Could not load chats"));
    } finally {
      set({ isConversationsLoading: false });
    }
  },

  getContacts: async () => {
    set({ isContactsLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ contacts: res.data });
    } catch (error) {
      toast.error(errorMessage(error, "Could not load contacts"));
    } finally {
      set({ isContactsLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      // ignore the answer if the user switched to another chat meanwhile
      if (get().selectedUser?._id === userId) set({ messages: res.data });
    } catch (error) {
      toast.error(errorMessage(error, "Could not load messages"));
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  // Moves a user to the top of the chat list (or adds them if it's a new chat)
  bumpConversation: (user) => {
    if (!user) return;
    const rest = get().conversations.filter((c) => c._id !== user._id);
    set({ conversations: [user, ...rest] });
  },

  sendMessage: async ({ text, file }) => {
    const { selectedUser, messages } = get();
    if (!selectedUser) return false;

    const formData = new FormData();
    if (text) formData.append("text", text);
    if (file) formData.append("media", file);

    set({ isSending: true });
    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, formData);
      set({ messages: [...messages, res.data] });
      get().bumpConversation(selectedUser);
      return true;
    } catch (error) {
      toast.error(errorMessage(error, "Message could not be sent"));
      return false;
    } finally {
      set({ isSending: false });
    }
  },

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("newMessage");
    socket.on("newMessage", (message) => {
      const { selectedUser, messages, conversations, contacts } = get();

      if (selectedUser?._id === message.senderId) {
        set({ messages: [...messages, message] });
      }

      const sender =
        conversations.find((c) => c._id === message.senderId) ||
        contacts.find((c) => c._id === message.senderId);

      if (sender) get().bumpConversation(sender);
      else get().getConversations(); // first message from someone new
    });
  },

  unsubscribeFromMessages: () => {
    useAuthStore.getState().socket?.off("newMessage");
  },
}));
