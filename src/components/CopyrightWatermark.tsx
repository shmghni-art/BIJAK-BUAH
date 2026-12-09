import { useEffect, useRef } from "react";

const COPYRIGHT_META = Object.freeze({
  brand: "2026 MindaNova",
  notice:
    "Hak cipta terpelihara · Dilarang mengedar permainan ini tanpa kebenaran.",
});

const HOST_TAG = "mindanova-hakcipta";
const HOST_STYLE_TEXT =
  "display:block !important;width:100% !important;visibility:visible !important;opacity:1 !important;pointer-events:none !important;user-select:none !important;-webkit-user-select:none !important;";

function createProtectedBadgeHost(): HTMLElement {
  const host = document.createElement(HOST_TAG);
  host.setAttribute("data-brand", COPYRIGHT_META.brand);
  host.style.cssText = HOST_STYLE_TEXT;

  const shadow = host.attachShadow({ mode: "closed" });

  const style = document.createElement("style");
  style.textContent = `
    :host {
      all: initial !important;
      display: block !important;
      width: 100% !important;
      visibility: visible !important;
      opacity: 1 !important;
      pointer-events: none !important;
      user-select: none !important;
      -webkit-user-select: none !important;
    }

    .wrap {
      display: flex !important;
      justify-content: center !important;
      align-items: center !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }

    .badge {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      flex-wrap: wrap !important;
      gap: 4px 6px !important;
      max-width: 100% !important;
      padding: 5px 12px !important;
      border-radius: 12px !important;
      background: rgba(255, 253, 248, 0.82) !important;
      border: 1px solid rgba(180, 152, 112, 0.38) !important;
      box-shadow: 0 1px 4px rgba(48, 34, 12, 0.06) !important;
      backdrop-filter: blur(4px) !important;
      -webkit-backdrop-filter: blur(4px) !important;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif !important;
      font-size: 11px !important;
      line-height: 1.35 !important;
      color: #574734 !important;
      text-align: center !important;
    }

    .brand {
      font-family: "Fredoka", "Plus Jakarta Sans", system-ui, sans-serif !important;
      font-weight: 700 !important;
      color: #14532d !important;
      letter-spacing: 0.01em !important;
    }

    .sep {
      color: #a89882 !important;
    }

    .note {
      font-weight: 500 !important;
    }

    @media (max-width: 639px) {
      .badge {
        font-size: 10px !important;
        padding: 4px 10px !important;
      }
    }

    @media print {
      .badge {
        visibility: visible !important;
        opacity: 1 !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
  `;

  const wrap = document.createElement("div");
  wrap.className = "wrap";

  const badge = document.createElement("div");
  badge.className = "badge";

  const brandEl = document.createElement("span");
  brandEl.className = "brand";
  brandEl.textContent = `© ${COPYRIGHT_META.brand}`;

  const sepEl = document.createElement("span");
  sepEl.className = "sep";
  sepEl.textContent = "·";

  const noteEl = document.createElement("span");
  noteEl.className = "note";
  noteEl.textContent = COPYRIGHT_META.notice;

  badge.appendChild(brandEl);
  badge.appendChild(sepEl);
  badge.appendChild(noteEl);
  wrap.appendChild(badge);

  shadow.appendChild(style);
  shadow.appendChild(wrap);

  return host;
}

function isBadgeTampered(
  container: HTMLElement | null,
  host: HTMLElement | null,
  expectedCssText: string
): boolean {
  if (!container || !document.body.contains(container)) return true;
  if (!host || !container.contains(host)) return true;
  if (host.hasAttribute("hidden")) return true;
  if (expectedCssText && host.style.cssText !== expectedCssText) return true;

  const computed = window.getComputedStyle(host);
  if (
    computed.display === "none" ||
    computed.visibility !== "visible" ||
    parseFloat(computed.opacity || "0") < 0.99
  ) {
    return true;
  }

  return false;
}

export function CopyrightWatermark() {
  const slotRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = slotRef.current;
    if (typeof document === "undefined" || !container) return;

    let active = true;
    let isRestoring = false;
    let host: HTMLElement | null = null;
    let expectedCssText = "";
    let hostAttrObserver: MutationObserver | null = null;

    const watchHostAttributes = (target: HTMLElement) => {
      if (hostAttrObserver) {
        hostAttrObserver.disconnect();
      }
      hostAttrObserver = new MutationObserver(() => {
        if (!active || isRestoring) return;
        if (isBadgeTampered(container, host, expectedCssText)) {
          mountOrRestore(true);
        }
      });
      hostAttrObserver.observe(target, {
        attributes: true,
        attributeFilter: ["style", "class", "hidden"],
      });
    };

    const mountOrRestore = (forceRecreate = false) => {
      if (!active || isRestoring || !slotRef.current) return;
      isRestoring = true;
      try {
        const targetContainer = slotRef.current;
        if (targetContainer.hasAttribute("hidden")) {
          targetContainer.removeAttribute("hidden");
        }
        const containerComputed = window.getComputedStyle(targetContainer);
        if (
          containerComputed.display === "none" ||
          containerComputed.visibility !== "visible" ||
          parseFloat(containerComputed.opacity || "0") < 0.99
        ) {
          targetContainer.style.setProperty("display", "block", "important");
          targetContainer.style.setProperty("visibility", "visible", "important");
          targetContainer.style.setProperty("opacity", "1", "important");
        }
        if (forceRecreate || !host || !targetContainer.contains(host)) {
          if (host && host.parentNode) {
            host.parentNode.removeChild(host);
          }
          host = createProtectedBadgeHost();
          expectedCssText = host.style.cssText;
          targetContainer.appendChild(host);
          watchHostAttributes(host);
        } else if (isBadgeTampered(targetContainer, host, expectedCssText)) {
          host.remove();
          host = createProtectedBadgeHost();
          expectedCssText = host.style.cssText;
          targetContainer.appendChild(host);
          watchHostAttributes(host);
        }
      } finally {
        isRestoring = false;
      }
    };

    mountOrRestore(true);

    const containerObserver = new MutationObserver(() => {
      if (!active || isRestoring) return;
      if (isBadgeTampered(container, host, expectedCssText)) {
        mountOrRestore(true);
      }
    });
    containerObserver.observe(container, {
      childList: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden"],
    });

    const guardInterval = window.setInterval(() => {
      if (!active || isRestoring) return;
      if (isBadgeTampered(container, host, expectedCssText)) {
        mountOrRestore(true);
      }
    }, 2000);

    return () => {
      active = false;
      window.clearInterval(guardInterval);
      containerObserver.disconnect();
      if (hostAttrObserver) {
        hostAttrObserver.disconnect();
        hostAttrObserver = null;
      }
      if (host && host.parentNode) {
        host.parentNode.removeChild(host);
      }
      host = null;
    };
  }, []);

  return (
    <footer
      ref={slotRef}
      aria-label="Notis Hak Cipta MindaNova"
      className="relative z-10 w-full px-3.5 sm:px-6 pt-1 pb-3.5 select-none pointer-events-none"
    />
  );
}
