import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MediaList } from "../MediaList/MediaList";
import { Button } from "../Button/Button";
import { Spinner } from "../Spiner/Spiner";
import { useSearchMultiQuery } from "../../services/tmdbApi";
import { toast } from "sonner";
import {
  readListSnapshot,
  saveListSnapshot,
  useRestoreListScroll,
} from "../../utils/listRestoration";

export const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query") || "";
  const listKey = `filmial:list:search:${query}`;
  const [initialSnapshot] = useState(() => readListSnapshot(listKey));

  const [result, setResult] = useState(initialSnapshot.items);
  const [page, setPage] = useState(initialSnapshot.page);
  const [totalPages, setTotalPages] = useState(1);
  const previousQuery = useRef(query);
  const { currentData, isLoading, isFetching, isError, refetch } =
    useSearchMultiQuery({ query, page }, { skip: !query });
  useRestoreListScroll(listKey, result.length > 0);

  useEffect(() => {
    if (previousQuery.current !== query) {
      previousQuery.current = query;
      const nextSnapshot = readListSnapshot(
        `filmial:list:search:${query}`,
      );
      setResult(nextSnapshot.items);
      setPage(nextSnapshot.page);
      setTotalPages(1);
    }
  }, [query]);

  useEffect(() => {
    saveListSnapshot(listKey, result, page);
  }, [listKey, result, page]);

  useEffect(() => {
    if (!isError) return;
    toast.error("Не вдалося виконати пошук.", {
      action: {
        label: "Спробувати ще",
        onClick: refetch,
      },
    });
  }, [isError, refetch]);

  useEffect(() => {
    if (!currentData?.results) return;
    const mediaResults = currentData.results.filter((item) =>
      ["movie", "tv"].includes(item.media_type),
    );
    setResult((previous) =>
      page === 1 ? mediaResults : [...previous, ...mediaResults],
    );
    setTotalPages(currentData.total_pages || 1);
  }, [currentData, page]);

  return (
    <div>
      <h1 className="mt-4 mb-5 p-3 w-fit rounded-xl bg-slate-800/80 text-white font-semibold border border-slate-700 shadow-lg shadow-black/20">
        Результат пошуку:
        <span className="ml-2 text-green-400 font-medium">{query}</span>
      </h1>
      {isLoading || (isFetching && page === 1) ? (
        <Spinner />
      ) : (
        <div>
          {!isError && (
            <MediaList mediaItems={result} listType="search" />
          )}
          <div className="flex justify-center mb-4">
            {page < totalPages && !isError && (
              <Button
                text={"Завантажити ще"}
                disabled={isFetching}
                onClick={() => setPage((prev) => prev + 1)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
