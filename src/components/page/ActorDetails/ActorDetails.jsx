import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Cake,
  MapPin,
  UserRound,
} from "lucide-react";
import {
  useGetPersonCombinedCreditsQuery,
  useGetPersonDetailsQuery,
} from "../../../services/tmdbApi";
import { Spinner } from "../../Spiner/Spiner";
import { MediaCard } from "../../MediaCard/MediaCard";

const imageBaseUrl = "https://image.tmdb.org/t/p";

const formatDate = (date) => {
  if (!date) return "Невідомо";
  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("uk-UA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
};

export const ActorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hasProfile, setHasProfile] = useState(true);
  const {
    data: person,
    isLoading,
    isError,
  } = useGetPersonDetailsQuery(id, { skip: !id });
  const {
    data: credits,
    isLoading: isCreditsLoading,
  } = useGetPersonCombinedCreditsQuery(id, { skip: !id });

  useEffect(() => {
    setHasProfile(true);
  }, [id]);

  const knownFor = useMemo(() => {
    const cast = credits?.cast || [];
    const uniqueItems = new Map();

    cast.forEach((item) => {
      if (!item.id || !["movie", "tv"].includes(item.media_type)) return;
      const existing = uniqueItems.get(`${item.media_type}-${item.id}`);
      if (!existing || (item.popularity || 0) > (existing.popularity || 0)) {
        uniqueItems.set(`${item.media_type}-${item.id}`, item);
      }
    });

    return [...uniqueItems.values()]
      .sort((first, second) => (second.popularity || 0) - (first.popularity || 0))
      .slice(0, 20);
  }, [credits]);

  if (isLoading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center py-12">
        <Spinner />
      </section>
    );
  }

  if (isError || !person) {
    return (
      <section className="py-16 text-center">
        <h1 className="text-2xl font-bold text-white">Актор не знайдений</h1>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          На головну
        </Link>
      </section>
    );
  }

  const name = person.name || "Ім'я невідоме";

  return (
    <section className="py-8 sm:py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Назад
      </button>

      <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside>
          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-xl shadow-black/10">
            <div className="aspect-[2/3] overflow-hidden bg-slate-800">
              {person.profile_path && hasProfile ? (
                <img
                  className="h-full w-full object-cover"
                  src={`${imageBaseUrl}/w500${person.profile_path}`}
                  alt={`Фото актора ${name}`}
                  onError={() => setHasProfile(false)}
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-800 to-slate-950 text-slate-600">
                  <UserRound size={64} strokeWidth={1.2} aria-hidden="true" />
                  <span className="text-sm text-slate-500">Фото недоступне</span>
                </div>
              )}
            </div>
          </div>
        </aside>

        <article className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
            Актор
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {name}
          </h1>
          {person.also_known_as?.length > 0 && (
            <p className="mt-3 text-sm text-slate-400">
              Також відомий як: {person.also_known_as.slice(0, 3).join(", ")}
            </p>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <Cake size={17} aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.14em]">Дата народження</span>
              </div>
              <p className="mt-2 font-semibold text-slate-100">
                {formatDate(person.birthday)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <MapPin size={17} aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.14em]">Місце народження</span>
              </div>
              <p className="mt-2 font-semibold text-slate-100">
                {person.place_of_birth || "Невідомо"}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <h2 className="text-xl font-bold text-white">Біографія</h2>
            <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-7 text-slate-300 sm:text-base">
              {person.biography || "Біографія поки недоступна."}
            </p>
          </div>
        </article>
      </div>

      <section className="mt-12" aria-labelledby="known-for-heading">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
            Фільмографія
          </p>
          <h2 id="known-for-heading" className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Найвідоміші роботи
          </h2>
        </div>

        {isCreditsLoading ? (
          <Spinner />
        ) : knownFor.length > 0 ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 xl:grid-cols-5">
            {knownFor.map((item) => {
              const mediaType = item.media_type === "tv" ? "serials" : "movies";
              return (
                <li key={`${item.media_type}-${item.id}`} className="min-w-0">
                  <MediaCard
                    items={item}
                    linkTo={`/${mediaType}/${item.id}`}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-sm text-slate-400">
            Фільмографія поки недоступна.
          </div>
        )}
      </section>
    </section>
  );
};
