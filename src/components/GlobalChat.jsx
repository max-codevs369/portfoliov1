import { useEffect, useMemo, useRef, useState } from "react";
import { db } from "../firebase";
import { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, Timestamp } from "firebase/firestore";
import { ArrowDown, Pencil, Send } from "lucide-react";
import { getOrCreateDeviceId, groupByDate, USERNAME_KEY } from "../utils/helpers";
import { useT } from "../i18n";

const MAX = 300;
const HUES = ["#9b87ff", "#dcf763", "#7dd3c0", "#f472b6", "#93c5fd", "#facc15", "#fda4af"];

const hue = (key = "") => HUES[[...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % HUES.length];
const initials = (name = "?") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

function ago(date, now, t) {
  const s = Math.max(0, Math.round((now - date) / 1000));
  if (s < 45) return t.justNow;
  if (s < 3600) return t.minutes(Math.round(s / 60));
  return date.toLocaleTimeString(t.locale, { hour: "2-digit", minute: "2-digit" });
}

let tempSeq = 0;
const makeTemp = (text, name, deviceId) => ({ id: `tmp-${++tempSeq}`, text, name, deviceId, date: new Date(), pending: true });

function Avatar({ name, id, size = "h-8 w-8 text-[11px]" }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full font-black text-ink ${size}`} style={{ background: hue(id || name) }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function GlobalChat() {
  const dict = useT();
  const t = { ...dict.chat, locale: dict.locale };
  const [deviceId] = useState(getOrCreateDeviceId);
  const [username, setUsername] = useState(() => localStorage.getItem(USERNAME_KEY) || "");
  const [nameConfirmed, setNameConfirmed] = useState(() => Boolean(localStorage.getItem(USERNAME_KEY)));
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [atBottom, setAtBottom] = useState(true);
  const [unread, setUnread] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const listRef = useRef(null);
  const seen = useRef(0);
  const following = useRef(true);
  const lastTop = useRef(0);

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"), limit(150));
    return onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.reverse().map((doc) => {
          const data = doc.data();
          const date = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
          return { id: doc.id, ...data, date };
        });
        setMessages(list);
        setPending((p) => p.filter((m) => !list.some((x) => x.deviceId === m.deviceId && x.text === m.text)));
        setLoading(false);
      },
      () => setLoading(false),
    );
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const all = useMemo(() => [...messages, ...pending], [messages, pending]);

  // Follow the conversation only when a message arrives: to the bottom if the reader was
  // already there or just sent it. Scrolling itself never moves the list.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const fresh = all.length - seen.current;
    seen.current = all.length;
    if (fresh <= 0) return;
    const mine = all[all.length - 1]?.deviceId === deviceId;
    const follow = following.current || mine;
    if (follow) {
      following.current = true;
      el.scrollTo({ top: el.scrollHeight, behavior: fresh > 5 ? "auto" : "smooth" });
    }
    const raf = requestAnimationFrame(() => setUnread((u) => (follow ? 0 : u + fresh)));
    return () => cancelAnimationFrame(raf);
  }, [all, deviceId]);

  const people = useMemo(() => {
    const map = new Map();
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (!map.has(m.deviceId)) map.set(m.deviceId, m.name);
    }
    return [...map.entries()];
  }, [messages]);

  const confirmName = (e) => {
    e?.preventDefault();
    const name = username.trim().slice(0, 30);
    if (!name) return;
    setUsername(name);
    setNameConfirmed(true);
    localStorage.setItem(USERNAME_KEY, name);
  };

  const send = async (raw) => {
    const text = raw.trim().slice(0, MAX);
    if (!text) return;
    const name = username.trim() || t.anon;
    const temp = makeTemp(text, name, deviceId);
    setPending((p) => [...p, temp]);
    try {
      await addDoc(collection(db, "messages"), { text, name, deviceId, createdAt: serverTimestamp() });
    } catch {
      setPending((p) => p.filter((m) => m.id !== temp.id));
      setDraft(text);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const text = draft;
    setDraft("");
    send(text);
  };

  const onScroll = () => {
    const el = listRef.current;
    const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    if (bottom) following.current = true;
    else if (el.scrollTop < lastTop.current - 1) following.current = false;
    lastTop.current = el.scrollTop;
    setAtBottom(bottom);
    if (bottom) setUnread(0);
  };

  const jump = () => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });

  const grouped = groupByDate(all, t);

  return (
    <div className="overflow-hidden rounded-[28px] border border-line bg-coal">
      <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
        <div className="flex -space-x-2">
          {people.slice(0, 4).map(([id, name]) => (
            <span key={id} className="rounded-full ring-2 ring-coal">
              <Avatar name={name} id={id} size="h-7 w-7 text-[10px]" />
            </span>
          ))}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-paper">{t.room}</p>
          <p className="truncate text-xs text-muted">
            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-lime align-middle" />
            {people.length ? t.visitors(people.length) : t.realtime}
          </p>
        </div>
        {nameConfirmed && (
          <button
            type="button"
            onClick={() => setNameConfirmed(false)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-paper hover:text-paper"
          >
            <Pencil size={12} aria-hidden="true" /> {username}
          </button>
        )}
      </div>

      {!nameConfirmed ? (
        <form onSubmit={confirmName} className="flex h-[26rem] flex-col items-center justify-center gap-5 p-6 text-center sm:h-[28rem]">
          <Avatar name={username || "?"} id={deviceId} size="h-16 w-16 text-xl" />
          <div>
            <p className="text-lg font-bold">{t.askName}</p>
            <p className="mt-1 text-sm text-muted">{t.askNameHint}</p>
          </div>
          <div className="flex w-full max-w-sm gap-2">
            <input
              aria-label={t.nickname}
              value={username}
              maxLength={30}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.nickname}
              className="min-w-0 flex-1 rounded-full border border-line bg-soot px-4 py-2.5 text-sm text-paper placeholder-muted focus:border-lime focus:outline-none"
            />
            <button type="submit" className="rounded-full bg-iris px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-lime">
              {t.enter}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="relative">
            <div
              ref={listRef}
              onScroll={onScroll}
              role="log"
              aria-label={t.log}
              tabIndex={0}
              className="h-[22rem] touch-pan-y overflow-y-auto px-4 py-4 sm:h-[24rem] md:overscroll-contain"
            >
              {loading && <p className="pt-10 text-center text-sm text-muted">{t.loading}</p>}
              {!loading && all.length === 0 && <p className="pt-10 text-center text-sm text-muted">{t.empty}</p>}

              {grouped.map((group) => (
                <div key={group.label}>
                  <div className="my-3 flex justify-center">
                    <span className="rounded-full bg-soot px-3 py-1 text-[11px] font-semibold text-muted">{group.label}</span>
                  </div>
                  {group.items.map((m, i) => {
                    const mine = m.deviceId === deviceId;
                    const prev = group.items[i - 1];
                    const next = group.items[i + 1];
                    const first = !prev || prev.deviceId !== m.deviceId;
                    const lastOfRun = !next || next.deviceId !== m.deviceId;
                    return (
                      <div key={m.id} className={`chat-in flex items-end gap-2 ${mine ? "justify-end" : "justify-start"} ${first ? "mt-3" : "mt-1"}`}>
                        {!mine && (lastOfRun ? <Avatar name={m.name} id={m.deviceId} /> : <span className="w-8 shrink-0" />)}
                        <div className={`max-w-[78%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                          {!mine && first && <span className="mb-1 ml-1 text-xs font-bold" style={{ color: hue(m.deviceId || m.name) }}>{m.name}</span>}
                          <div
                            className={`rounded-[20px] px-3.5 py-2 text-[15px] leading-snug ${
                              mine ? `bg-iris text-ink ${lastOfRun ? "rounded-br-md" : ""}` : `bg-soot text-paper ${lastOfRun ? "rounded-bl-md" : ""}`
                            } ${m.pending ? "opacity-60" : ""}`}
                          >
                            <p className="whitespace-pre-wrap break-words">{m.text}</p>
                          </div>
                          {lastOfRun && (
                            <span className="mx-1 mt-1 text-[11px] text-muted">{m.pending ? t.sending : ago(m.date, now, t)}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            {!atBottom && (
              <button
                type="button"
                onClick={jump}
                className="chat-in absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-paper px-3.5 py-1.5 text-xs font-bold text-ink shadow-lg"
              >
                <ArrowDown size={13} aria-hidden="true" /> {unread > 0 ? t.newMsgs(unread) : t.down}
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto border-t border-line px-3 pt-3 [scrollbar-width:none]">
            {t.quick.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => send(q)}
                className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-paper transition-colors hover:border-lime hover:text-lime"
              >
                {q}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="flex items-center gap-2 p-3">
            <div className="relative min-w-0 flex-1">
              <input
                aria-label={t.write}
                value={draft}
                maxLength={MAX}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t.writePh}
                className="w-full rounded-full border border-line bg-soot py-2.5 pl-4 pr-14 text-sm text-paper placeholder-muted focus:border-lime focus:outline-none"
              />
              {draft.length > MAX * 0.7 && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] tabular-nums text-muted">{MAX - draft.length}</span>
              )}
            </div>
            <button
              type="submit"
              disabled={!draft.trim()}
              className="rounded-full bg-lime p-2.5 text-ink transition-transform enabled:hover:scale-110 disabled:opacity-40"
              aria-label={t.send}
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
