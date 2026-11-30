import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Layout } from "./layouts/MainLayout";
import { Home } from "./components/page/Home/Home";
import { Movies } from "./components/page/Movies/Movies";
import { Serials } from "./components/page/Serials/Serials";
import { MediaDetails } from "./components/MediaDetails/MediaDetails";
import { SearchResults } from "./components/SearchResults/SearchResults";
import { Profile } from "./components/page/Profile/Profile";
import { ActorDetails } from "./components/page/ActorDetails/ActorDetails";
import { MovieGroupsProvider } from "./app/MovieGroupsProvider";

const ScrollRestoration = () => {
  const { pathname, search } = useLocation();
  const routeKey = `filmial:scroll:${pathname}${search}`;

  useEffect(() => {
    const saveScroll = () => {
      try {
        sessionStorage.setItem(routeKey, String(window.scrollY));
      } catch {
        // Session storage can be unavailable when browser privacy settings block it.
      }
    };

    window.addEventListener("scroll", saveScroll, { passive: true });
    return () => {
      saveScroll();
      window.removeEventListener("scroll", saveScroll);
    };
  }, [routeKey]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const isDetailsPage =
        /\/(?:movies|serials|actors)\/[^/]+/.test(pathname);

      if (isDetailsPage) {
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }

      try {
        const savedScroll = Number(sessionStorage.getItem(routeKey));
        window.scrollTo({
          top: Number.isFinite(savedScroll) ? savedScroll : 0,
          behavior: "auto",
        });
      } catch {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, search, routeKey]);

  return null;
};

export const App = () => {
  return (
    <>
      <MovieGroupsProvider>
        <Layout>
          <ScrollRestoration />
          <section>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/movies" element={<Movies />} />
              <Route path="/movies/:id" element={<MediaDetails />} />
              <Route path="/serials" element={<Serials />} />
              <Route path="/serials/:id" element={<MediaDetails />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/search/:id" element={<MediaDetails />} />
              <Route path="/actors/:id" element={<ActorDetails />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </section>
        </Layout>
      </MovieGroupsProvider>
    </>
  );
};
