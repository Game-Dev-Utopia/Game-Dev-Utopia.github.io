"use client";

import GamesPage from "../../views/GamesPage.jsx";
import { useApp } from "../AppShell.jsx";

export default function Page() {
  const { playGame } = useApp();
  return <GamesPage onPlayGame={playGame} />;
}
