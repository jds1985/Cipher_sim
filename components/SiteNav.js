import { useEffect, useId, useRef, useState } from "react";
import Logo from "./Logo";
import s from "../styles/SiteNav.module.css";

export const NAV_ITEMS = [
  ["Home", "/"],
  ["Products", "/#products"],
  ["HLC", "/hlc"],
  ["Cipher Dispatch", "/cipher-dispatch"],
  ["Cipher Bot", "/#cipher-bot"],
  ["Cipher OS", "/#cipher-os"],
  ["Roadmap / Direction", "/#systems"],
  ["Privacy", "/#privacy"],
  ["About", "/#about"],
  ["Launch updates", "/#early-access"],
];

export default function SiteNav({ current = "", logoSize = 36, homeHref = "/" }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = [buttonRef.current, ...panelRef.current.querySelectorAll("a, button")].filter(Boolean);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onPointer = (event) => {
      if (panelRef.current?.contains(event.target) || buttonRef.current?.contains(event.target)) return;
      close(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    const firstLink = panelRef.current?.querySelector("a");
    firstLink?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  return (
    <>
      <header className={s.top}>
        <a href={homeHref} className={s.brand} aria-label="Cipher CTS home">
          <Logo size={logoSize} />
        </a>
      </header>

      <div className={s.float}>
        <button
          ref={buttonRef}
          type="button"
          className={s.tab}
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="true"
          aria-label={open ? "Close menu" : "Open menu"}
          data-testid="menu-tab"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <span className={s.glyph} aria-hidden="true">{open ? "✕" : "☰"}</span>
          <span>{open ? "Close" : "Menu"}</span>
        </button>

        {open && (
          <nav id={panelId} ref={panelRef} className={s.panel} aria-label="Site" data-testid="menu-panel">
            <div className={s.panelHead}>
              <p className={s.panelTitle}>Menu</p>
              <button type="button" className={s.close} onClick={() => close()} data-testid="menu-close">
                Close
              </button>
            </div>
            <ul className={s.list}>
              {NAV_ITEMS.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    className={s.link}
                    aria-current={current && href === current ? "page" : undefined}
                    onClick={() => close(false)}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
