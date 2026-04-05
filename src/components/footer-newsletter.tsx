"use client";

import { useState } from "react";

export function FooterNewsletter() {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="footer-newsletter__thanks">
        Cảm ơn bạn đã đăng ký nhận tin.
      </p>
    );
  }

  return (
    <form
      className="footer-newsletter__form"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      {/* Honeypot — hidden from real users */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden" }}
      />
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="Email"
        className="footer-newsletter__input"
      />
      <button type="submit" className="footer-newsletter__btn">
        Gửi
      </button>
    </form>
  );
}
