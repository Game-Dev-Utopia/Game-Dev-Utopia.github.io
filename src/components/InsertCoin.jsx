"use client";

import { useDiscord } from "./DiscordAuth.jsx";

export default function InsertCoin() {
  const { session, login, openProfile } = useDiscord();

  // Join GDU = sign in with Discord; once signed in it opens the join-server popup.
  const join = (e) => {
    e.preventDefault();
    if (session) openProfile();
    else login();
  };

  return (
    <section className="coin" id="join">
      <div className="wrap">
        <div className="coin-box" data-reveal>
          <p className="coin-blink">● Player 2 wanted</p>
          <h2 className="display extrude coin-title">
            Insert coin <br />
            <span className="gold">to join.</span>
          </h2>
          <p className="coin-text">
            No experience needed, GDU's founders started with none. If you code, draw, design, write or edit, there's a
            slot on the team for you.
          </p>
          <div className="coin-ctas">
            <a href="#join" className="btn" onClick={join}>
              Join GDU
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
