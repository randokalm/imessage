import { ChevronLeft, LoaderIcon } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import { formatMessageTime } from "../../lib/utils";
import { useAuthStore } from "../../store/useAuthStore";
import { useChatStore } from "../../store/useChatStore";
import { MessageInput } from "./MessageInput";
import { UserAvatar } from "./UserAvatar";

function dayLabel(date) {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" });
}

function MessageBubble({ message, isMine }) {
  const hasMedia = message.image || message.video;

  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div className={`flex max-w-[78%] flex-col gap-1 ${isMine ? "items-end" : "items-start"}`}>
        {message.image ? (
          <a href={message.image} target="_blank" rel="noreferrer">
            <img
              src={message.image}
              alt="Shared image"
              className="max-h-72 rounded-2xl object-cover"
              loading="lazy"
            />
          </a>
        ) : null}

        {message.video ? (
          <video src={message.video} controls className="max-h-72 rounded-2xl" />
        ) : null}

        {message.text ? (
          <p
            className={[
              "whitespace-pre-wrap break-words rounded-[18px] px-3.5 py-2 text-[15px] leading-snug",
              isMine
                ? "bg-accent text-accent-foreground"
                : "bg-[#E9E9EB] text-black dark:bg-[#3A3A3C] dark:text-white",
              hasMedia ? "mt-0.5" : "",
            ].join(" ")}
          >
            {message.text}
          </p>
        ) : null}

        <span className="px-1 text-[11px] text-[#8E8E93]">{formatMessageTime(message.createdAt)}</span>
      </div>
    </div>
  );
}

export function ChatWindow() {
  const authUser = useAuthStore((s) => s.authUser);
  const onlineUsers = useAuthStore((s) => s.onlineUsers);
  const { selectedUser, setSelectedUser, messages, getMessages, isMessagesLoading } = useChatStore();
  const bottomRef = useRef(null);

  useEffect(() => {
    if (selectedUser?._id) getMessages(selectedUser._id);
  }, [selectedUser?._id, getMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const isOnline = onlineUsers.includes(selectedUser._id);

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
      <header className="flex shrink-0 items-center gap-2 border-b border-black/10 bg-[#F6F6F6]/95 px-2 py-2 backdrop-blur-md dark:border-white/10 dark:bg-[#1C1C1E]/95">
        <button
          type="button"
          onClick={() => setSelectedUser(null)}
          className="flex items-center text-accent md:hidden"
          aria-label="Back to chats"
        >
          <ChevronLeft className="size-7" />
        </button>

        <UserAvatar user={selectedUser} size="sm" isOnline={isOnline} />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold leading-tight">{selectedUser.fullName}</p>
          <p className="truncate text-xs text-[#8E8E93]">{isOnline ? "Online" : "Offline"}</p>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {isMessagesLoading && messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-[#8E8E93]">
            <LoaderIcon className="size-5 animate-spin" aria-label="Loading messages" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <UserAvatar user={selectedUser} size="lg" />
            <p className="text-sm text-[#8E8E93]">
              No messages yet. Say hi to {selectedUser.fullName.split(" ")[0]}!
            </p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-2">
            {messages.map((message, i) => {
              const prev = messages[i - 1];
              const newDay =
                !prev ||
                new Date(prev.createdAt).toDateString() !== new Date(message.createdAt).toDateString();

              return (
                <Fragment key={message._id}>
                  {newDay ? (
                    <p className="py-2 text-center text-[11px] font-medium text-[#8E8E93]">
                      {dayLabel(message.createdAt)}
                    </p>
                  ) : null}
                  <MessageBubble message={message} isMine={message.senderId === authUser?._id} />
                </Fragment>
              );
            })}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput key={selectedUser._id} />
    </section>
  );
}
