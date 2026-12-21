import { UserButton } from "@clerk/react";
import { MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { APP_NAME, AppLogo } from "../components/AppLogo";
import { ChatSidebar } from "../components/chat/ChatSidebar";
import { ChatWindow } from "../components/chat/ChatWindow";
import { ThemePresetPicker } from "../components/ThemePresetPicker";
import { ThemeToggle } from "../components/ThemeToggle";
import { WallpaperPicker } from "../components/WallpaperPicker";
import { useWallpaper } from "../context/wallpaper";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

function NoChatSelected() {
  return (
    <section className="hidden flex-1 flex-col items-center justify-center gap-3 bg-background p-8 text-center md:flex">
      <span className="flex size-16 items-center justify-center rounded-full bg-accent/15 text-accent">
        <MessageCircle className="size-8" />
      </span>
      <h2 className="text-lg font-semibold">Welcome to {APP_NAME}</h2>
      <p className="max-w-xs text-sm text-[#8E8E93]">
        Pick a chat on the left, or open Contacts to start a new conversation.
      </p>
    </section>
  );
}

function ChatPage() {
  const { frameStyle } = useWallpaper();
  const socket = useAuthStore((s) => s.socket);
  const authUser = useAuthStore((s) => s.authUser);
  const selectedUser = useChatStore((s) => s.selectedUser);
  const subscribeToMessages = useChatStore((s) => s.subscribeToMessages);
  const unsubscribeFromMessages = useChatStore((s) => s.unsubscribeFromMessages);

  useEffect(() => {
    if (!socket) return;
    subscribeToMessages();
    return () => unsubscribeFromMessages();
  }, [socket, subscribeToMessages, unsubscribeFromMessages]);

  return (
    <div className="box-border flex h-dvh flex-col p-0 sm:p-5 md:p-8" style={frameStyle}>
      <div className="mx-auto flex min-h-0 w-full max-w-368 flex-1 flex-col overflow-hidden border-border bg-background text-foreground sm:rounded-3xl sm:border">
        <header className="flex shrink-0 items-center gap-2 border-b border-black/10 bg-[#F6F6F6]/95 px-3 py-2 backdrop-blur-md dark:border-white/10 dark:bg-[#1C1C1E]/95">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1">
            <AppLogo size={30} className="rounded-[7px]" alt="" />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold leading-tight">{APP_NAME}</p>
              <p className="truncate text-xs text-[#8E8E93] dark:text-[#98989D]">
                {authUser?.fullName ?? "Messages"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <WallpaperPicker />
            <ThemePresetPicker />
            <ThemeToggle />
            <span className="ml-1 flex items-center">
              <UserButton />
            </span>
          </div>
        </header>

        <main className="flex min-h-0 flex-1">
          <ChatSidebar />
          {selectedUser ? <ChatWindow /> : <NoChatSelected />}
        </main>
      </div>
    </div>
  );
}

export default ChatPage;
