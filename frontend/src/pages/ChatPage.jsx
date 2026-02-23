import { useEffect, useMemo, useRef, useState } from "react";
import { Paperclip, Send, Smile } from "lucide-react";
import { getSocket } from "../utils/socket.js";
import { useAuth } from "../components/AuthProvider.jsx";
import api from "../utils/api.js";
import { useToast } from "../components/ToastProvider.jsx";

const EMOJIS = ["😀", "😁", "😂", "😊", "😍", "😎", "👍", "🔥", "🎉", "✅", "🙏", "💬"];

export default function ChatPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [activeUserId, setActiveUserId] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const fileRef = useRef(null);

  const loadUsers = async () => {
    if (!user) return;
    try {
      const usersRes = await api.get(`/users/company/${user.companyId}`);
      const list = usersRes.data || [];
      setUsers(list);
      if (!activeUserId && list.length > 0) {
        setActiveUserId(list[0]._id);
      }
    } catch {
      addToast("Failed to load team members.", "error");
    }
  };

  const loadMessages = async (peerId) => {
    if (!user || !peerId) return;
    try {
      const msgRes = await api.get(`/messages/company/${user.companyId}?peerId=${peerId}`);
      setMessages(msgRes.data || []);
      await api.put(`/messages/read/${peerId}`);
      setUsers((prev) => prev.map((u) => (u._id === peerId ? { ...u, unread: 0 } : u)));
    } catch {
      addToast("Failed to load messages.", "error");
    }
  };

  useEffect(() => {
    loadUsers();
  }, [user]);

  useEffect(() => {
    if (activeUserId) loadMessages(activeUserId);
  }, [activeUserId, user]);

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();

    const handleMessage = (payload) => {
      const isThisThread =
        (payload.senderId === activeUserId && payload.receiverId === user._id) ||
        (payload.senderId === user._id && payload.receiverId === activeUserId);

      if (isThisThread) {
        setMessages((prev) => [...prev, payload]);
      }

      if (payload.senderId !== user._id) {
        setUsers((prev) =>
          prev.map((u) =>
            u._id === payload.senderId
              ? { ...u, unread: isThisThread ? 0 : (u.unread || 0) + 1 }
              : u
          )
        );
      }
    };

    const handlePresence = (payload) => {
      setUsers((prev) =>
        prev.map((u) =>
          u._id === payload.userId ? { ...u, isOnline: payload.isOnline, lastSeen: payload.lastSeen } : u
        )
      );
    };

    socket.on("receiveMessage", handleMessage);
    socket.on("presence:update", handlePresence);

    return () => {
      socket.off("receiveMessage", handleMessage);
      socket.off("presence:update", handlePresence);
    };
  }, [user, activeUserId]);

  const handleSearch = async () => {
    await loadUsers();
  };

  const filteredUsers = useMemo(() => {
    if (!query.trim()) return users;
    return users.filter((u) => u.name.toLowerCase().includes(query.toLowerCase()));
  }, [query, users]);

  const activeUser = users.find((u) => u._id === activeUserId);

  const sendPayload = (payload) => {
    const socket = getSocket();
    socket.emit("sendMessage", payload);
  };

  const handleSend = (event) => {
    event.preventDefault();
    if (!message.trim() || !user || !activeUserId) return;
    sendPayload({
      companyId: user.companyId,
      receiverId: activeUserId,
      message: message.trim(),
      type: "text"
    });
    setMessage("");
  };

  const handleAttach = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !user || !activeUserId) return;
    try {
      const form = new FormData();
      form.append("attachment", file);
      const { data } = await api.post("/messages/upload", form, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      sendPayload({
        companyId: user.companyId,
        receiverId: activeUserId,
        message: data.attachmentName,
        type: data.type,
        attachmentUrl: data.attachmentUrl,
        attachmentName: data.attachmentName,
        attachmentMimeType: data.attachmentMimeType,
        attachmentSize: data.attachmentSize
      });
    } catch {
      addToast("Attachment upload failed.", "error");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Team Chat</h2>
        <p className="text-sm text-slate-500">Collaborate with your team in real time.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="card p-4">
          <h3 className="px-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Team</h3>
          <div className="mt-3 flex items-center gap-2 px-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search member"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button onClick={handleSearch} className="rounded-xl bg-blue-600 px-3 py-2 text-xs text-white">
              Search
            </button>
          </div>
          <ul className="mt-4 space-y-2">
            {filteredUsers.map((person) => (
              <li
                key={person._id}
                onClick={() => setActiveUserId(person._id)}
                className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-900 ${
                  activeUserId === person._id ? "bg-slate-100 dark:bg-slate-900" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  {person.avatar ? (
                    <img
                      src={person.avatar}
                      alt={person.name}
                      className={`h-8 w-8 rounded-full object-cover ${person.isOnline ? "ring-2 ring-emerald-500" : "ring-2 ring-slate-300"}`}
                    />
                  ) : (
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white ${person.isOnline ? "bg-emerald-500" : "bg-slate-400"}`}>
                      {person.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{person.name}</p>
                    <p className="text-xs text-slate-400">
                      {person.isOnline ? "Online" : person.lastSeen ? `Last seen ${new Date(person.lastSeen).toLocaleString()}` : "Offline"}
                    </p>
                  </div>
                </div>
                {person.unread > 0 && (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">{person.unread}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="card flex h-[520px] flex-col">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{activeUser ? activeUser.name : "Select a member"}</p>
            <p className="text-xs text-slate-500">{activeUser?.isOnline ? "Online" : activeUser?.lastSeen ? `Last seen ${new Date(activeUser.lastSeen).toLocaleString()}` : "Offline"}</p>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
            {messages.length === 0 && (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">No messages yet.</div>
            )}
            {messages.map((msg) => {
              const mine = msg.senderId === user?._id;
              return (
                <div key={msg._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${mine ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}>
                    <p className="font-medium">{msg.senderName || ""}</p>
                    {msg.type === "image" && msg.attachmentUrl ? (
                      <img src={msg.attachmentUrl} alt={msg.attachmentName || "image"} className="mt-2 max-h-56 rounded-lg" />
                    ) : null}
                    {msg.attachmentUrl && msg.type !== "image" ? (
                      <a href={msg.attachmentUrl} target="_blank" rel="noreferrer" className="underline">
                        {msg.attachmentName || msg.message}
                      </a>
                    ) : (
                      <p>{msg.message}</p>
                    )}
                    <p className="mt-1 text-[10px] opacity-70">{new Date(msg.createdAt).toLocaleTimeString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <form onSubmit={handleSend} className="border-t border-slate-200 p-4 dark:border-slate-800">
            <div className="relative flex items-center gap-2">
              <button type="button" onClick={() => setEmojiOpen((v) => !v)} className="rounded-xl border border-slate-200 p-2 dark:border-slate-800">
                <Smile className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
              </button>
              {emojiOpen && (
                <div className="absolute bottom-12 left-0 z-20 flex max-w-xs flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        setMessage((prev) => `${prev}${emoji}`);
                        setEmojiOpen(false);
                      }}
                      className="text-lg"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
              <button type="button" onClick={() => fileRef.current?.click()} className="rounded-xl border border-slate-200 p-2 dark:border-slate-800">
                <Paperclip className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
              </button>
              <input ref={fileRef} type="file" className="hidden" accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={handleAttach} />
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Type your message..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
              />
              <button type="submit" disabled={!activeUserId} className="rounded-xl bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">
                <Send className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}