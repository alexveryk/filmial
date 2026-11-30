import { Route, Routes } from "react-router-dom";
import { Layout } from "./layouts/MainLayout";
import { Home } from "./components/page/Home/Home";
import { Movies } from "./components/page/Movies/Movies";
import { Serials } from "./components/page/Serials/Serials";
import { MediaDetails } from "./components/MediaDetails/MediaDetails";
import { SearchResults } from "./components/SearchResults/SearchResults";
import { Profile } from "./components/page/Profile/Profile";
import { ActorDetails } from "./components/page/ActorDetails/ActorDetails";
import { MovieGroupsProvider } from "./app/MovieGroupsProvider";

export const App = () => {
  return (
    <>
      <MovieGroupsProvider>
        <Layout>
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
