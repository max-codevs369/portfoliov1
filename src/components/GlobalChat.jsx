import { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { MessageCircle, Send } from "lucide-react";
import { getOrCreateDeviceId, groupByDate, USERNAME_KEY } from "../utils/helpers";

export function GlobalChat() {
  const [deviceId] = useState(getOrCreateDeviceId);
  const [username, setUsername] = useState(() => localStorage.getItem(USERNAME_KEY) || "");
  const [nameConfirmed, setNameConfirmed] = useState(() => Boolean(localStorage.getItem(USERNAME_KEY)));
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"), limit(150));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.reverse().map((doc) => {
          const data = doc.data();
          const date =
            data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
          return { id: doc.id, ...data, date };
        });
        setMessages(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const confirmName = () => {
    const name = username.trim();
    if (!name) return;
    setNameConfirmed(true);
    localStorage.setItem(USERNAME_KEY, name);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");

    try {
      await addDoc(collection(db, "messages"), {
        text,
        name: username.trim() || "Anonim",
        deviceId,
        createdAt: serverTimestamp(),
      });
    } catch {
      setDraft(text);
    }
  };

  const grouped = groupByDate(messages);

  return (
    <div className="rounded-[26px] border border-line bg-coal overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
        <MessageCircle size={16} className="text-flame" />
        <span className="text-sm font-medium text-paper">Chat Global</span>
        <span className="ml-auto text-[11px] text-muted hidden sm:inline">
          realtime &middot; tersimpan permanen
        </span>
      </div>

      {!nameConfirmed ? (
        <div className="p-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            aria-label="Nama panggilan"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan nama panggilanmu"
            className="flex-1 rounded-md bg-soot border border-line px-3.5 py-2.5 text-sm text-paper placeholder-muted focus:outline-none focus:border-lime"
            onKeyDown={(e) => e.key === "Enter" && confirmName()}
          />
          <button
            onClick={confirmName}
            className="rounded-md bg-flame text-ink text-sm font-medium px-5 py-2.5 hover:bg-lime transition-colors"
          >
            Masuk ke chat
          </button>
        </div>
      ) : (
        <>
          <div
            ref={listRef}
            role="log"
            aria-label="Pesan chat global"
            tabIndex={0}
            className="h-96 overflow-y-auto overscroll-contain px-4 py-4 space-y-1"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
          >
            {loading && <p className="text-sm text-muted text-center">Memuat percakapan...</p>}
            {!loading && messages.length === 0 && (
              <p className="text-sm text-muted text-center">
                Belum ada pesan. Jadilah yang pertama menyapa!
              </p>
            )}

            {grouped.map((group) => (
              <div key={group.label}>
                <div className="flex justify-center my-3">
                  <span className="text-[11px] font-medium text-muted bg-soot px-3 py-1 rounded-full">
                    {group.label}
                  </span>
                </div>

                {group.items.map((m) => {
                  const isMine = m.deviceId === deviceId;
                  return (
                    <div key={m.id} className={`flex mb-1.5 ${isMine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-3.5 py-2 ${
                          isMine
                            ? "bg-paper text-ink rounded-br-sm"
                            : "bg-soot text-paper rounded-bl-sm"
                        }`}
                      >
                        {!isMine && (
                          <p className="text-xs font-semibold text-lime mb-0.5">{m.name}</p>
                        )}
                        <p className="text-sm break-words whitespace-pre-wrap">{m.text}</p>
                        <p
                          className={`text-[10px] mt-1 text-right ${
                            isMine ? "text-ink/70" : "text-muted"
                          }`}
                        >
                          {m.date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-line p-3">
            <input
              aria-label="Tulis pesan"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Tulis pesan..."
              className="flex-1 rounded-full bg-soot border border-line px-4 py-2.5 text-sm text-paper placeholder-muted focus:outline-none focus:border-lime"
            />
            <button
              type="submit"
              className="rounded-full bg-lime text-ink p-2.5 hover:bg-paper transition-colors"
              aria-label="Kirim"
            >
              <Send size={16} />
            </button>
          </form>
        </>
      )}
    </div>
  );
}