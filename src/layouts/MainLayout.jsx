import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Container } from "../components/Container/Container";
import { Footer } from "../components/Footer/Footer";
import { Header } from "../components/Header/Header";
import { Main } from "../components/Main/Main";

export const Layout = ({ children }) => {
  const [isScrollTopVisible, setIsScrollTopVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      setIsScrollTopVisible(window.scrollY > 400);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <Main>{children}</Main>
      <Footer />
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Прокрутити наверх"
        title="Прокрутити наверх"
        className={`fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-blue-400/30 bg-blue-500 text-white shadow-xl shadow-slate-950/40 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 sm:bottom-7 sm:right-7 ${
          isScrollTopVisible
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-3 scale-90 opacity-0"
        }`}
      >
        <ArrowUp size={21} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
};
