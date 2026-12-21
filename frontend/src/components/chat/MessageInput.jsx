import { Button } from "@heroui/react";
import { ArrowUp, ImagePlus, LoaderIcon, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useChatStore } from "../../store/useChatStore";

// Same limits as backend/src/middleware/upload.middleware.js
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/gif", "video/mp4"];

const KEY_SOUNDS = [1, 2, 3, 4].map((n) => `/sounds/keystroke${n}.mp3`);
const SOUND_STORAGE_KEY = "chat-keyboard-sound";

function readSoundSetting() {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

// Rendered with key={selectedUser._id}, so the draft resets when switching chats
export function MessageInput() {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [soundOn, setSoundOn] = useState(readSoundSetting);
  const fileInputRef = useRef(null);
  const textInputRef = useRef(null);
  const { sendMessage, isSending } = useChatStore();

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, next ? "on" : "off");
    } catch {
      // storage unavailable, keep the setting for this session only
    }
  };

  const playKeySound = () => {
    if (!soundOn) return;
    const audio = new Audio(KEY_SOUNDS[Math.floor(Math.random() * KEY_SOUNDS.length)]);
    audio.volume = 0.25;
    audio.play().catch(() => {});
  };

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;

    if (!ACCEPTED_TYPES.includes(picked.type)) {
      toast.error("Only JPEG, PNG, GIF images and MP4 videos are allowed");
      return;
    }
    if (picked.size > MAX_FILE_SIZE) {
      toast.error("File is too large (max 25 MB)");
      return;
    }
    setFile(picked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if ((!trimmed && !file) || isSending) return;

    const ok = await sendMessage({ text: trimmed, file });
    if (ok) {
      setText("");
      setFile(null);
      textInputRef.current?.focus();
    }
  };

  const canSend = (text.trim() || file) && !isSending;

  return (
    <div className="border-t border-black/10 bg-[#F6F6F6]/95 px-3 py-2 backdrop-blur-md dark:border-white/10 dark:bg-[#1C1C1E]/95">
      {previewUrl ? (
        <div className="relative mb-2 inline-block">
          {file?.type.startsWith("video/") ? (
            <video src={previewUrl} className="h-24 rounded-xl object-cover" muted />
          ) : (
            <img src={previewUrl} alt="Attachment preview" className="h-24 rounded-xl object-cover" />
          )}
          <button
            type="button"
            onClick={() => setFile(null)}
            className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-[#636366] text-white shadow"
            aria-label="Remove attachment"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          isIconOnly
          aria-label="Attach photo or video"
          onPress={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="size-5 text-[#8E8E93]" />
        </Button>

        <input
          ref={textInputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key.length === 1 || e.key === "Backspace") playKeySound();
          }}
          placeholder="iMessage"
          autoFocus
          className="min-w-0 flex-1 rounded-full border border-black/15 bg-background px-4 py-1.5 text-[15px] outline-none focus:border-accent dark:border-white/20"
        />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          isIconOnly
          aria-label={soundOn ? "Turn keyboard sound off" : "Turn keyboard sound on"}
          onPress={toggleSound}
        >
          {soundOn ? (
            <Volume2 className="size-5 text-[#8E8E93]" />
          ) : (
            <VolumeX className="size-5 text-[#8E8E93]" />
          )}
        </Button>

        <button
          type="submit"
          disabled={!canSend}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition-opacity disabled:opacity-40"
          aria-label="Send"
        >
          {isSending ? (
            <LoaderIcon className="size-4 animate-spin" />
          ) : (
            <ArrowUp className="size-4" strokeWidth={3} />
          )}
        </button>
      </form>
    </div>
  );
}
