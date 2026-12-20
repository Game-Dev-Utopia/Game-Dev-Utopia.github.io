"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import BootScreen from "../components/BootScreen.jsx";
import Cursor from "../components/Cursor.jsx";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import GameModal from "../components/GameModal.jsx";
import { DiscordProvider } from "../components/DiscordAuth.jsx";
import { GAME } from "../data/site.js";
import { GAMES } from "../data/games.js";
import { useReveal } from "../hooks/useReveal.js";
import { sfx } from "../utils/sfx.js";

// The sip game built into /public/play, the club's flagship playable.
const ISLAND = { id: "gdu-island", title: GAME.title, play: "/play/index.html" };

const asPlayer = (g) => ({ id: g.id, title: g.title, play: g.play, itch: g.itch, byline: `by ${g.developers.join(", ")}` });

const AppContext = createContext({ openGame: () => {}, playGame: () => {} });
export const useApp = () => useContext(AppContext);

const LOCATION_EVENT = "gdu:locationchange";

/** Bumps whenever the URL hash changes. Next's router changes the hash with
 *  history.pushState (no `hashchange` event), so those calls are observed too. */
function useHashTick() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    const { pushState, replaceState } = window.history;
    const wrap = (fn) =>
      function (...args) {
        const out = fn.apply(this, args);
        window.dispatchEvent(new Event(LOCATION_EVENT));
        return out;
      };
    window.history.pushState = wrap(pushState);
    window.history.replaceState = wrap(replaceState);
    window.addEventListener(LOCATION_EVENT, bump);
    window.addEventListener("hashchange", bump);
    window.addEventListener("popstate", bump);
    return () => {
      window.history.pushState = pushState;
      window.history.replaceState = replaceState;
      window.removeEventListener(LOCATION_EVENT, bump);
      window.removeEventListener("hashchange", bump);
      window.removeEventListener("popstate", bump);
    };
  }, []);
  return tick;
}

export default function AppShell({ children }) {
  const pathname = usePathname();
  const hashTick = useHashTick();
  const [activeGame, setActiveGame] = useState(null);
  const gameOpen = activeGame !== null;
  const openGame = useCallback(() => {
    sfx.start();
    setActiveGame(ISLAND);
  }, []);
  const playGame = useCallback((g) => {
    sfx.start();
    setActiveGame(asPlayer(g));
  }, []);
  const closeGame = useCallback(() => setActiveGame(null), []);

  useReveal(pathname);

  // Hash links (/#about) scroll to the section; route changes start at the top.
  // `/#play-now` is a shareable link that opens the island game straight away,
  // and `/games#play-<id>` opens any web-playable game from the library.
  useEffect(() => {
    const hash = window.location.hash;
    if (hash === "#play-now") {
      setActiveGame(ISLAND);
      return;
    }
    const shared = hash.startsWith("#play-") && GAMES.find((g) => g.play && `#play-${g.id}` === hash);
    if (shared) {
      setActiveGame(asPlayer(shared));
      return;
    }
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) requestAnimationFrame(() => target.scrollIntoView());
    else window.scrollTo(0, 0);
  }, [pathname, hashTick]);

  // Optional 8-bit UI sounds on hover/click (toggled in the navbar).
  useEffect(() => {
    let last = null;
    const over = (e) => {
      const el = e.target.closest("a, button");
      if (el && el !== last) sfx.hover();
      last = el;
    };
    const click = (e) => {
      if (e.target.closest("a, button")) sfx.click();
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("click", click);
    };
  }, []);

  return (
    <AppContext.Provider value={{ openGame, playGame }}>
      <DiscordProvider>
        <BootScreen />
        <Cursor hidden={gameOpen} />
        <Navbar onPlay={openGame} />
        {children}
        <Footer />
        <GameModal game={activeGame} onClose={closeGame} />
      </DiscordProvider>
    </AppContext.Provider>
  );
}
