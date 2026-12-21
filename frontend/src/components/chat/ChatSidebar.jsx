import { LoaderIcon, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/useAuthStore";
import { useChatStore } from "../../store/useChatStore";
import { UserAvatar } from "./UserAvatar";

const TABS = [
  { id: "chats", label: "Chats" },
  { id: "contacts", label: "Contacts" },
];

function UserRow({ user, isSelected, isOnline, onSelect }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(user)}
        className={[
          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
          isSelected
            ? "bg-accent text-accent-foreground"
            : "hover:bg-black/5 dark:hover:bg-white/8",
        ].join(" ")}
      >
        <UserAvatar user={user} isOnline={isOnline} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{user.fullName}</span>
          <span
            className={[
              "block truncate text-xs",
              isSelected ? "text-accent-foreground/80" : "text-[#8E8E93] dark:text-[#98989D]",
            ].join(" ")}
          >
            {isOnline ? "Online" : user.email}
          </span>
        </span>
      </button>
    </li>
  );
}

export function ChatSidebar() {
  const [query, setQuery] = useState("");
  const onlineUsers = useAuthStore((s) => s.onlineUsers);
  const {
    activeTab,
    setActiveTab,
    conversations,
    contacts,
    getConversations,
    getContacts,
    isConversationsLoading,
    isContactsLoading,
    selectedUser,
    setSelectedUser,
  } = useChatStore();

  useEffect(() => {
    if (activeTab === "chats") getConversations();
    else getContacts();
  }, [activeTab, getConversations, getContacts]);

  const list = activeTab === "chats" ? conversations : contacts;
  const isLoading = activeTab === "chats" ? isConversationsLoading : isContactsLoading;
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? list.filter(
        (u) =>
          u.fullName?.toLowerCase().includes(normalizedQuery) ||
          u.email?.toLowerCase().includes(normalizedQuery),
      )
    : list;

  return (
    <aside
      className={[
        "flex min-h-0 w-full flex-col border-black/10 bg-[#F6F6F6] dark:border-white/10 dark:bg-[#1C1C1E] md:w-80 md:border-r",
        selectedUser ? "hidden md:flex" : "flex",
      ].join(" ")}
    >
      <div className="space-y-3 p-3">
        <label className="flex items-center gap-2 rounded-lg bg-black/6 px-2.5 py-1.5 text-sm dark:bg-white/10">
          <Search className="size-4 text-[#8E8E93]" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="w-full bg-transparent outline-none placeholder:text-[#8E8E93]"
          />
        </label>

        <div className="grid grid-cols-2 rounded-lg bg-black/6 p-0.5 text-sm font-medium dark:bg-white/10">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={[
                "rounded-md py-1 transition-colors",
                activeTab === tab.id
                  ? "bg-white shadow-sm dark:bg-[#636366]"
                  : "text-[#8E8E93] hover:text-foreground",
              ].join(" ")}
              aria-pressed={activeTab === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {isLoading && list.length === 0 ? (
          <div className="flex justify-center py-10 text-[#8E8E93]">
            <LoaderIcon className="size-5 animate-spin" aria-label="Loading" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[#8E8E93]">
            {normalizedQuery
              ? "No matches."
              : activeTab === "chats"
                ? "No chats yet. Pick someone from Contacts to start one."
                : "No other users yet."}
          </p>
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((user) => (
              <UserRow
                key={user._id}
                user={user}
                isSelected={selectedUser?._id === user._id}
                isOnline={onlineUsers.includes(user._id)}
                onSelect={setSelectedUser}
              />
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
