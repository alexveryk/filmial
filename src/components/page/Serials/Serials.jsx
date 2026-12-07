import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MediaList } from "../../MediaList/MediaList";
import { Button } from "../../Button/Button";
import { incrementPage } from "../../../services/incrementPage";
import { Spinner } from "../../Spiner/Spiner";
import { useGetCatalogMediaQuery } from "../../../services/tmdbApi";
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

const SERIALS_LIST_KEY = "filmial:list:serials";

export const Serials = () => {
  const [initialSnapshot] = useState(() => readListSnapshot(SERIALS_LIST_KEY));
  const [tvSeries, setTvSeries] = useState(initialSnapshot.items);
  const [page, setPage] = useState(initialSnapshot.page);
  const [filters, setFilters] = useState({ ...initialCatalogFilters });
  const hasActiveFilters = hasActiveCatalogFilters(filters);
  const { currentData, isLoading, isFetching, isError, refetch } =
    useGetCatalogMediaQuery({
      mediaType: "tv",
      page,
      filters,
      hasActiveFilters,
    });
  useRestoreListScroll(SERIALS_LIST_KEY, tvSeries.length > 0);

  useEffect(() => {
    if (hasActiveFilters) return;
    saveListSnapshot(SERIALS_LIST_KEY, tvSeries, page);
  }, [hasActiveFilters, tvSeries, page]);

  useEffect(() => {
    if (!isError) return;
    toast.error("Не вдалося завантажити серіали.", {
      action: {
        label: "Спробувати ще",
        onClick: refetch,
      },
    });
  }, [isError, refetch]);

  useEffect(() => {
    if (!Array.isArray(currentData?.results)) return;
    setTvSeries((previous) => {
      const nextItems =
        page === 1
          ? currentData.results
          : [...previous, ...currentData.results];
      return nextItems.filter(
        (item, index, array) =>
          array.findIndex((candidate) => candidate.id === item.id) === index
      );
    });
  }, [currentData, page]);

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters);
    setTvSeries([]);
    setPage(1);
  };

  return (
    <section className="py-8 sm:py-10" aria-labelledby="serials-heading">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
          Знайдіть наступну історію
        </p>
        <h1
          id="serials-heading"
          className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
        >
          Серіали
        </h1>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-24">
          <CatalogFilters
            mediaType="tv"
            value={filters}
            onChange={handleFiltersChange}
          />
        </div>

        <div className="min-w-0">
          {(isLoading || isFetching) && tvSeries.length === 0 ? (
            <Spinner />
          ) : (
            !isError && <MediaList mediaItems={tvSeries} listType="serials" />
          )}
          {!isLoading && !isFetching && !isError && tvSeries.length === 0 && (
            <p className="py-12 text-center text-slate-400">
              {hasActiveFilters
                ? "За вибраними фільтрами серіалів не знайдено."
                : "Серіалів поки немає. Спробуйте оновити сторінку пізніше."}
            </p>
          )}
          {isFetching && tvSeries.length > 0 && <Spinner />}
          {!isFetching &&
            !isError &&
            tvSeries.length > 0 &&
            page < (currentData?.total_pages || 1) && (
              <div className="mb-4 flex justify-center">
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
