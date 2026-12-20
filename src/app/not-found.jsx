"use client";

// The old site rendered Home for any unknown URL; keep that behaviour.
import Home from "../views/Home.jsx";
import { useApp } from "./AppShell.jsx";

export default function NotFound() {
  const { openGame } = useApp();
  return <Home onPlay={openGame} />;
}
