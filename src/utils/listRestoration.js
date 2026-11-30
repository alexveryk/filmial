import { useEffect, useRef } from "react";

export const readListSnapshot = (key) => {
  try {
    const snapshot = JSON.parse(sessionStorage.getItem(key));
    return {
      items: Array.isArray(snapshot?.items) ? snapshot.items : [],
      page: Number.isInteger(snapshot?.page) && snapshot.page > 0
        ? snapshot.page
        : 1,
    };
  } catch {
    return { items: [], page: 1 };
  }
};

export const saveListSnapshot = (key, items, page) => {
  try {
    sessionStorage.setItem(key, JSON.stringify({ items, page }));
  } catch {
    // Session storage can be unavailable when browser privacy settings block it.
  }
};

export const useRestoreListScroll = (key, ready) => {
  const didRestore = useRef(false);

  useEffect(() => {
    const saveScroll = () => {
      try {
        sessionStorage.setItem(`${key}:scroll`, String(window.scrollY));
      } catch {
        // Session storage can be unavailable when browser privacy settings block it.
      }
    };

    window.addEventListener("scroll", saveScroll, { passive: true });
    return () => {
      saveScroll();
      window.removeEventListener("scroll", saveScroll);
    };
  }, [key]);

  useEffect(() => {
    if (!ready || didRestore.current) return;
    didRestore.current = true;

    let scrollFrame;
    try {
      const savedScroll = Number(sessionStorage.getItem(`${key}:scroll`));
      if (Number.isFinite(savedScroll) && savedScroll > 0) {
        scrollFrame = window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedScroll, behavior: "auto" });
        });
      }
    } catch {
      // Session storage can be unavailable when browser privacy settings block it.
    }

    return () => {
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    };
  }, [key, ready]);
};
