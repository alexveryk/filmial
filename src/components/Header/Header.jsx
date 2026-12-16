import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, Clapperboard, Menu, X } from "lucide-react";
import { useSelector } from "react-redux";
import { Container } from "../Container/Container";
import { SearchBar } from "../SearchBar/SearchBar";
import { AuthButton } from "../AuthButton/AuthButton";
import { selectAuthUid } from "../../features/auth/authSlice";
import { useMovieGroups } from "../../app/movieGroupsContext.js";
import { markMovieGroupNotificationRead } from "../../services/firebaseMovieGroups";

const links = [
  { to: "/", label: "Головна", end: true },
  { to: "/movies", label: "Фільми" },
  { to: "/serials", label: "Серіали" },
];

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "text-blue-300"
      : "text-slate-300 hover:bg-slate-800 hover:text-white"
  }`;

export const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationsRef = useRef(null);
  const navigate = useNavigate();
  const uid = useSelector(selectAuthUid);
  const { notifications } = useMovieGroups();
  const unreadNotifications = notifications.filter(
    (notification) => !notification.read,
  );

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  useEffect(() => {
    if (!isNotificationsOpen) return undefined;
    const handlePointerDown = (event) => {
      if (!notificationsRef.current?.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsNotificationsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isNotificationsOpen]);

  const openNotifications = () => {
    setIsNotificationsOpen((isOpen) => !isOpen);
  };

  const openNotification = (notification) => {
    setIsNotificationsOpen(false);
    void markMovieGroupNotificationRead(notification).catch((error) => {
      console.error("Не вдалося позначити сповіщення прочитаним:", error);
    });
    navigate("/profile?section=groups");
  };

  return (
    <header className="sticky mb-4 top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 text-white backdrop-blur-xl">
      <Container>
        <div className="flex min-h-[72px] items-center gap-5">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-xl font-bold tracking-tight text-white"
            aria-label="Filmial — на головну">
            <Clapperboard className="text-blue-400" size={23} />
            <span>
              Film<span className="text-blue-400">ial</span>
            </span>
          </Link>

          <nav
            aria-label="Головна навігація"
            className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass}>
                {label}
              </NavLink>
            ))}
          </nav>

          <SearchBar className="ml-auto hidden md:block" />
          {uid && (
            <div ref={notificationsRef} className="relative">
              <button
                type="button"
                onClick={openNotifications}
                aria-label="Сповіщення спільних добірок"
                aria-expanded={isNotificationsOpen}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 text-slate-200 transition-colors hover:bg-slate-800"
              >
                <Bell size={18} aria-hidden="true" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white ring-2 ring-slate-950">
                    {unreadNotifications.length > 99
                      ? "99+"
                      : unreadNotifications.length}
                  </span>
                )}
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl shadow-black/50">
                  <div className="border-b border-slate-800 px-4 py-3">
                    <p className="text-sm font-bold text-white">Сповіщення</p>
                  </div>
                  {notifications.length ? (
                    <div className="max-h-96 overflow-y-auto p-2">
                      {notifications.map((notification) => (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() => openNotification(notification)}
                          className={`w-full rounded-xl px-3 py-3 text-left transition-colors hover:bg-slate-800 ${
                            notification.read
                              ? "text-slate-400"
                              : "bg-blue-500/10 text-white"
                          }`}
                        >
                          <span className="block text-sm">
                            У групі «{notification.groupName}» додано
                            <br />
                            <strong>{notification.title}</strong>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-6 text-center text-sm text-slate-400">
                      Нових сповіщень немає.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
          <AuthButton className="hidden md:inline-flex" />

          <button
            type="button"
            className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 text-slate-200 transition-colors hover:bg-slate-800 md:hidden"
            aria-label={isMobileMenuOpen ? "Закрити меню" : "Відкрити меню"}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}>
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="absolute inset-x-0 top-full max-h-[calc(100vh-72px)] overflow-y-auto border-b border-slate-800 bg-slate-950 px-4 py-4 shadow-2xl shadow-black/40 md:hidden">
            <div className="mx-auto w-full max-w-screen-xl sm:px-2">
              <nav aria-label="Мобільна навігація" className="mb-4 grid gap-1">
                {links.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={closeMobileMenu}
                    className={navLinkClass}>
                    {label}
                  </NavLink>
                ))}
              </nav>
              <SearchBar className="max-w-none" onAction={closeMobileMenu} />
              <AuthButton
                className="mt-4"
                isMobile
                onAction={closeMobileMenu}
              />
            </div>
          </div>
        )}
      </Container>
    </header>
  );
};
