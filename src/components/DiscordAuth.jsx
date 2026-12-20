"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { addToGuild, clearSessionCookie, getUserData, loginUrl, logoutUrl, readSession } from "../utils/auth.js";

const DiscordContext = createContext({
  session: null,
  ready: false,
  login: () => {},
  logout: () => {},
  openProfile: () => {},
});
export const useDiscord = () => useContext(DiscordContext);

export function DiscordIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

/** Holds the Discord session for the whole site and renders the profile /
 *  join-server popup, so the navbar button and "Join GDU" share one flow. */
export function DiscordProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  // Read the cookie after mount so server and client markup match.
  useEffect(() => {
    setSession(readSession());
    setReady(true);
  }, []);

  const login = useCallback(() => {
    window.location.href = loginUrl;
  }, []);

  const logout = useCallback(() => {
    clearSessionCookie();
    setSession(null);
    window.location.href = logoutUrl;
  }, []);

  const openProfile = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <DiscordContext.Provider value={{ session, ready, login, logout, openProfile }}>
      {children}
      {open && session && <ProfileModal session={session} onClose={close} />}
    </DiscordContext.Provider>
  );
}

function ProfileModal({ session, onClose }) {
  const [info, setInfo] = useState(null); // { displayText, buttonText }
  const [state, setState] = useState("loading"); // loading | ready | joining | joined | error
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getUserData(session)
      .then((data) => {
        if (!alive) return;
        setInfo(data);
        setState("ready");
      })
      .catch(() => {
        if (!alive) return;
        setState("error");
        setError("Couldn't load your Discord status right now.");
      });
    return () => {
      alive = false;
    };
  }, [session]);

  useEffect(() => {
    document.body.classList.add("no-scroll");
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const needsJoin = info?.buttonText === "Join Server";

  const join = async () => {
    setState("joining");
    setError("");
    try {
      const ok = await addToGuild(session);
      if (ok) {
        setInfo({ displayText: "Welcome to the GameDevUtopia Discord server!", buttonText: "Close" });
        setState("joined");
      } else {
        throw new Error("not joined");
      }
    } catch {
      setState("error");
      setError("Failed to join the server. Please try again.");
    }
  };

  return (
    <div className="dc-overlay" role="dialog" aria-modal="true" aria-label="Discord profile" onClick={onClose}>
      <div className="dc-box hud" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="dc-x" onClick={onClose} aria-label="Close">
          ×
        </button>
        {session.avatar && <img className="dc-avatar" src={session.avatar} alt="" width="80" height="80" />}
        <p className="dc-kicker">
          <DiscordIcon size={14} /> Signed in with Discord
        </p>
        <h2 className="dc-name">{session.username || "Player"}</h2>
        <p className="dc-text">
          {state === "loading" && "Checking your GDU Discord status…"}
          {state === "joining" && "Adding you to the server…"}
          {state === "error" && error}
          {(state === "ready" || state === "joined") && (info?.displayText || "Unable to show profile info for now!")}
        </p>
        <div className="dc-actions">
          {(state === "ready" || state === "error") && needsJoin && (
            <button type="button" className="btn" onClick={join}>
              Join Server
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
