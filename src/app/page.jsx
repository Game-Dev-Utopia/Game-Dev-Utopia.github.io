"use client";

import Home from "../views/Home.jsx";
import { useApp } from "./AppShell.jsx";

export default function Page() {
  const { openGame } = useApp();
  return <Home onPlay={openGame} />;
}
