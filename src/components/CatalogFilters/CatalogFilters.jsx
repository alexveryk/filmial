import {
  hasActiveCatalogFilters,
  initialCatalogFilters,
} from "./filterConfig";

const genreOptions = {
  movie: [
    ["28", "Бойовик"],
    ["12", "Пригоди"],
    ["16", "Анімація"],
    ["35", "Комедія"],
    ["80", "Кримінал"],
    ["99", "Документальний"],
    ["18", "Драма"],
    ["10751", "Сімейний"],
    ["14", "Фентезі"],
    ["36", "Історичний"],
    ["27", "Жахи"],
    ["9648", "Детектив"],
    ["10749", "Мелодрама"],
    ["878", "Фантастика"],
    ["53", "Трилер"],
    ["10752", "Військовий"],
  ],
  tv: [
    ["10759", "Бойовик і пригоди"],
    ["16", "Анімація"],
    ["35", "Комедія"],
    ["80", "Кримінал"],
    ["99", "Документальний"],
    ["18", "Драма"],
    ["10751", "Сімейний"],
    ["10762", "Дитячий"],
    ["9648", "Детектив"],
    ["10763", "Новини"],
    ["10764", "Реаліті-шоу"],
    ["10765", "Фантастика і фентезі"],
    ["10766", "Мильна опера"],
    ["10767", "Ток-шоу"],
    ["10768", "Війна і політика"],
    ["37", "Вестерн"],
  ],
};

const fieldClassName =
  "min-h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20";

const Field = ({ label, children }) => (
  <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-medium text-slate-400 sm:min-w-36">
    {label}
    {children}
  </label>
);

export const CatalogFilters = ({ mediaType, value, onChange }) => {
  const genres = genreOptions[mediaType];
  const currentYear = new Date().getFullYear();

  const update = (key) => (event) => {
    onChange({ ...value, [key]: event.target.value });
  };

  const clearFilters = () => onChange({ ...initialCatalogFilters });

  return (
    <aside
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5"
      aria-label="Фільтри каталогу"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-white">Фільтри</h2>
        {hasActiveCatalogFilters(value) && (
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-blue-300 transition-colors hover:bg-blue-400/10 hover:text-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300"
          >
            Очистити фільтри
          </button>
        )}
      </div>

      <div className="grid gap-3">
        <Field label="Жанр">
          <select
            className={fieldClassName}
            value={value.genreId}
            onChange={update("genreId")}
          >
            <option value="">Усі жанри</option>
            {genres.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Рік випуску">
          <input
            className={fieldClassName}
            type="number"
            min="1900"
            max={currentYear}
            placeholder="Будь-який рік"
            value={value.year}
            onChange={update("year")}
          />
        </Field>

        <Field label="Рейтинг TMDB від">
          <select
            className={fieldClassName}
            value={value.minRating}
            onChange={update("minRating")}
          >
            <option value="">Будь-який рейтинг</option>
            <option value="5">5+</option>
            <option value="6">6+</option>
            <option value="7">7+</option>
            <option value="8">8+</option>
          </select>
        </Field>

        <Field label="Сортування">
          <select
            className={fieldClassName}
            value={value.sortBy}
            onChange={update("sortBy")}
          >
            <option value="popularity.desc">За популярністю</option>
            <option value="vote_average.desc">За рейтингом</option>
            <option
              value={mediaType === "movie" ? "primary_release_date.desc" : "first_air_date.desc"}
            >
              За новизною
            </option>
          </select>
        </Field>
      </div>
    </aside>
  );
};
