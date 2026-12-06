import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { AiOutlineSend } from "react-icons/ai";
import { server } from "../../server";

const SOCKET_ENDPOINT = server.replace(/\/api\/v2\/?$/, "");

const DEFAULT_AVATAR =
  "https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg";

const ChatBox = ({ currentUserId, role = "user" }) => {
  const [searchParams] = useSearchParams();
  const initialConvId = searchParams.get("conversationId");

  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);

  const socketRef = useRef(null);
  const activeChatIdRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    activeChatIdRef.current = activeChat?._id || null;
  }, [activeChat?._id]);

  // Connect Socket.IO
  useEffect(() => {
    if (!currentUserId) return;

    const socket = io(SOCKET_ENDPOINT, {
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketConnected(true);
      socket.emit("addUser", currentUserId);
    });

    socket.on("disconnect", () => {
      setSocketConnected(false);
    });

    socket.on("getUsers", (users) => {
      setOnlineUsers(users || []);
    });

    socket.on("getMessage", (incoming) => {
      if (incoming.conversationId === activeChatIdRef.current) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === incoming._id)) return prev;
          return [...prev, incoming];
        });
      }
      setConversations((prev) =>
        prev.map((c) =>
          c._id === incoming.conversationId
            ? { ...c, lastMessage: incoming.text }
            : c
        )
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [currentUserId]);

  // Load conversations list
  useEffect(() => {
    const fetchConversations = async () => {
      if (!currentUserId) return;
      try {
        const endpoint =
          role === "seller"
            ? `${server}/message/get-seller-conversations/${currentUserId}`
            : `${server}/message/get-user-conversations/${currentUserId}`;

        const { data } = await axios.get(endpoint, { withCredentials: true });
        const list = data.conversations || [];
        setConversations(list);

        if (initialConvId) {
          const matched = list.find((c) => c._id === initialConvId);
          if (matched) {
            setActiveChat(matched);
            return;
          }
        }
        if (list.length > 0) {
          setActiveChat((prev) => prev || list[0]);
        }
      } catch (err) {
        console.log(err);
      }
    };

    fetchConversations();
  }, [currentUserId, role, initialConvId]);

  // Load initial messages when active conversation changes + fallback poll if socket isn't connected
  useEffect(() => {
    if (!activeChat?._id) return;

    const fetchMessages = async () => {
      try {
        const { data } = await axios.get(
          `${server}/message/get-messages/${activeChat._id}`
        );
        setMessages(data.messages || []);
      } catch (err) {
        console.log(err);
      }
    };

    fetchMessages();
    if (socketConnected) return;

    const timer = setInterval(fetchMessages, 4000);
    return () => clearInterval(timer);
  }, [activeChat?._id, socketConnected]);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const isPartnerOnline = (conv) => {
    const partnerId = conv?.members?.find((m) => m !== currentUserId);
    return onlineUsers.some((u) => u.userId === partnerId);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat?._id || !currentUserId) return;

    try {
      setSending(true);
      const { data } = await axios.post(`${server}/message/send-message`, {
        conversationId: activeChat._id,
        sender: currentUserId,
        text: newMessage.trim(),
      });

      const savedMsg = data.message;
      setMessages((prev) => [...prev, savedMsg]);
      setConversations((prev) =>
        prev.map((c) =>
          c._id === activeChat._id ? { ...c, lastMessage: savedMsg.text } : c
        )
      );

      const receiverId = activeChat.members.find((m) => m !== currentUserId);
      socketRef.current?.emit("sendMessage", {
        _id: savedMsg._id,
        senderId: currentUserId,
        receiverId,
        text: savedMsg.text,
        conversationId: activeChat._id,
        createdAt: savedMsg.createdAt,
      });

      setNewMessage("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-sky-100 shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[75vh] md:h-[75vh]">
      {/* Conversations Sidebar */}
      <div className="border-b md:border-b-0 md:border-r border-sky-100 max-h-60 md:max-h-none overflow-y-auto">
        <div className="p-4 border-b border-sky-100 bg-sky-50/40">
          <h2 className="text-lg font-bold text-gray-900">
            {role === "seller" ? "Customer Messages" : "My Messages"}
          </h2>
        </div>

        {conversations.length === 0 ? (
          <p className="p-6 text-sm text-gray-500 text-center">
            No conversations yet.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {conversations.map((conv) => {
              const isSelected = activeChat?._id === conv._id;
              const online = isPartnerOnline(conv);
              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => setActiveChat(conv)}
                  className={`w-full text-left p-4 flex items-center gap-3 transition cursor-pointer ${
                    isSelected ? "bg-sky-50" : "hover:bg-sky-50/40"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={conv.partner?.avatar?.url || DEFAULT_AVATAR}
                      alt={conv.partner?.name || "Chat"}
                      className="w-10 h-10 rounded-full object-cover border border-sky-100"
                    />
                    {online && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {conv.partner?.name || "Chat"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {conv.lastMessage || "Start chatting..."}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Chat Messages */}
      <div className="md:col-span-2 flex flex-col h-full min-h-[420px] md:min-h-0">
        {!activeChat ? (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400 p-6">
            Select a conversation to view messages.
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-sky-100 flex items-center gap-3 bg-sky-50">
              <img
                src={activeChat.partner?.avatar?.url || DEFAULT_AVATAR}
                alt={activeChat.partner?.name}
                className="w-9 h-9 rounded-full object-cover border border-white shadow-sm"
              />
              <div>
                <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                  {activeChat.partner?.name || "Chat"}
                </h3>
                <p className="text-[11px] text-gray-500">
                  {isPartnerOnline(activeChat) ? (
                    <span className="text-green-600 font-semibold">Online</span>
                  ) : (
                    "Offline"
                  )}
                </p>
              </div>
            </div>

            {/* Messages List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/40">
              {messages.length === 0 ? (
                <p className="text-center text-xs text-gray-400 mt-10">
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender === currentUserId;
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                          isMine
                            ? "bg-sky-500 text-white rounded-br-none"
                            : "bg-white text-gray-800 border border-sky-100 rounded-bl-none"
                        }`}
                      >
                        <p className="break-words">{msg.text}</p>
                        {msg.createdAt && (
                          <p
                            className={`text-[10px] mt-1 ${
                              isMine ? "text-sky-100" : "text-gray-400"
                            }`}
                          >
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Text Input */}
            <form
              onSubmit={handleSend}
              className="p-3 border-t border-sky-100 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-sky-200 focus:border-sky-400 outline-none text-sm"
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="px-4 py-2.5 rounded-xl bg-sky-500 text-white font-semibold text-sm inline-flex items-center gap-1.5 hover:shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                <AiOutlineSend size={16} />
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatBox;
