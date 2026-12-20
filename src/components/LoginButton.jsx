"use client";

import { useEffect, useRef, useState } from "react";
import { DiscordIcon, useDiscord } from "./DiscordAuth.jsx";

/** Navbar control: "Login" (Discord) when signed out, avatar menu when signed in. */
export default function LoginButton({ onNavigate }) {
  const { session, ready, login, logout, openProfile } = useDiscord();
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const away = (e) => !ref.current?.contains(e.target) && setMenu(false);
    const esc = (e) => e.key === "Escape" && setMenu(false);
    document.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [menu]);

  // Until the cookie has been read, render the signed-out button (matches the server markup).
  if (!ready || !session) {
    return (
      <button
        type="button"
        className="nav-login"
        onClick={() => {
          onNavigate?.();
          login();
        }}
      >
        <DiscordIcon />
        <span className="nav-login-label">Login</span>
      </button>
    );
  }

  const first = (session.username || "Player").split(" ")[0];

  return (
    <div className="nav-user" ref={ref}>
      <button
        type="button"
        className="nav-login is-user"
        aria-haspopup="menu"
        aria-expanded={menu}
        onClick={() => setMenu((m) => !m)}
      >
        {session.avatar ? <img src={session.avatar} alt="" width="24" height="24" /> : <DiscordIcon />}
        <span className="nav-login-label">{first}</span>
        <i className="nav-caret" aria-hidden="true" />
      </button>
      {menu && (
        <div className="nav-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenu(false);
              onNavigate?.();
              openProfile();
            }}
          >
            Profile
          </button>
          <button type="button" role="menuitem" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
