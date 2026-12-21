import { useState } from "react";

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

const SIZES = {
  sm: "size-8 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-lg",
};

export function UserAvatar({ user, size = "md", isOnline = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = user?.profilePic && !imageFailed;

  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={`${SIZES[size]} flex items-center justify-center overflow-hidden rounded-full bg-linear-to-b from-[#A5A5AA] to-[#8E8E93] font-semibold text-white`}
      >
        {showImage ? (
          <img
            src={user.profilePic}
            alt=""
            className="size-full object-cover"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          initials(user?.fullName) || "?"
        )}
      </span>

      {isOnline ? (
        <span
          className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-background bg-[#34C759]"
          aria-label="Online"
        />
      ) : null}
    </span>
  );
}
