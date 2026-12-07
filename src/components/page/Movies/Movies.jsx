import { useEffect, useState } from "react";
import { Clapperboard } from "lucide-react";
import { MediaList } from "../../MediaList/MediaList";
import { Button } from "../../Button/Button";
import { incrementPage } from "../../../services/incrementPage";
import { Spinner } from "../../Spiner/Spiner";
import { useGetCatalogMediaQuery } from "../../../services/tmdbApi";
import { toast } from "sonner";
import { CatalogFilters } from "../../CatalogFilters/CatalogFilters";
import {
  hasActiveCatalogFilters,
  initialCatalogFilters,
} from "../../CatalogFilters/filterConfig";
import {
  readListSnapshot,
  saveListSnapshot,
  useRestoreListScroll,
} from "../../../utils/listRestoration";

const MOVIES_LIST_KEY = "filmial:list:movies";

export const Movies = () => {
  const [initialSnapshot] = useState(() => readListSnapshot(MOVIES_LIST_KEY));
  const [movies, setMovies] = useState(initialSnapshot.items);
  const [page, setPage] = useState(initialSnapshot.page);
  const [filters, setFilters] = useState({ ...initialCatalogFilters });
  const hasActiveFilters = hasActiveCatalogFilters(filters);
  const {
    currentData,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetCatalogMediaQuery({
    mediaType: "movie",
    page,
    filters,
    hasActiveFilters,
  });
  useRestoreListScroll(MOVIES_LIST_KEY, movies.length > 0);

  useEffect(() => {
    if (hasActiveFilters) return;
    saveListSnapshot(MOVIES_LIST_KEY, movies, page);
  }, [hasActiveFilters, movies, page]);

  useEffect(() => {
    if (isError) {
      toast.error("Не вдалося завантажити фільми.", {
        action: {
          label: "Спробувати ще",
          onClick: refetch,
        },
      });
      return;
    }

    if (!Array.isArray(currentData?.results)) return;
    setMovies((previousMovies) => {
      const nextItems =
        page === 1
          ? currentData.results
          : [...previousMovies, ...currentData.results];

      return nextItems.filter(
        (item, index, array) =>
          array.findIndex((candidate) => candidate.id === item.id) === index
      );
    });
  }, [currentData, isError, page, refetch]);

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters);
    setMovies([]);
    setPage(1);
  };

  return (
    <section className="py-8 sm:py-10" aria-labelledby="movies-heading">
      <div className="mb-8 flex items-center justify-between gap-4 sm:mb-10">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
            Відкрийте для себе
          </p>
          <h1
            id="movies-heading"
            className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Фільми
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
            Історії, які захочеться додати до свого списку перегляду.
          </p>
        </div>
        <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300 sm:flex">
          <Clapperboard size={25} aria-hidden="true" />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-24">
          <CatalogFilters
            mediaType="movie"
            value={filters}
            onChange={handleFiltersChange}
          />
        </div>

        <div className="min-w-0">
          {movies.length === 0 && (isLoading || isFetching) && <Spinner />}

          {movies.length > 0 && (
            <MediaList mediaItems={movies} listType="movies" />
          )}

          {!isLoading && !isFetching && !isError && movies.length === 0 && (
            <p className="py-12 text-center text-slate-400">
              {hasActiveFilters
                ? "За вибраними фільтрами фільмів не знайдено."
                : "Фільмів поки немає. Спробуйте оновити сторінку пізніше."}
            </p>
          )}

          {isFetching && movies.length > 0 && <Spinner />}

          {!isFetching &&
            !isError &&
            movies.length > 0 &&
            page < (currentData?.total_pages || 1) && (
              <div className="flex justify-center pb-4 pt-2">
                <Button
                  text="Завантажити ще"
                  disabled={isFetching}
                  onClick={() => incrementPage(setPage)}
                />
              </div>
            )}
        </div>
      </div>
    </section>
  );
};
