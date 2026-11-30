import { useState } from "react";
import { UserRound } from "lucide-react";
import { Link } from "react-router-dom";

const imageBaseUrl = "https://image.tmdb.org/t/p";

export const ActorCard = ({ actor }) => {
  const [hasProfile, setHasProfile] = useState(Boolean(actor.profilePath));
  const name = actor.name || "Ім'я невідоме";

  return (
    <article className="group min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-slate-700 hover:shadow-xl hover:shadow-black/20">
      <Link
        to={`/actors/${actor.id}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
        aria-label={`Перейти на сторінку актора ${name}`}
      >
      <div className="relative aspect-[2/3] overflow-hidden bg-slate-800">
        {hasProfile ? (
          <img
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={`${imageBaseUrl}/w185${actor.profilePath}`}
            alt={`Фото актора ${name}`}
            loading="lazy"
            onError={() => setHasProfile(false)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-800 to-slate-950 text-slate-600">
            <UserRound size={48} strokeWidth={1.2} aria-hidden="true" />
            <span className="text-xs text-slate-500">Фото недоступне</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/70 to-transparent" />
      </div>

      <div className="p-3 sm:p-4">
        <h3 className="line-clamp-2 text-sm font-bold leading-5 text-white sm:text-base">
          {name}
        </h3>
        {actor.originalName && actor.originalName !== name && (
          <p className="mt-1 line-clamp-1 text-xs text-slate-500">
            {actor.originalName}
          </p>
        )}
        <div className="mt-3 border-t border-slate-800 pt-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Роль
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-blue-300 sm:text-sm">
            {actor.character}
          </p>
        </div>
      </div>
      </Link>
    </article>
  );
};
