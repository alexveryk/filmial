import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { confirmWithToast } from "../../../utils/confirmWithToast";
import {
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Clock3,
  Heart,
  ListVideo,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
  Check,
} from "lucide-react";
import { useAppDispatch } from "../../../app/hooks";
import { selectUserProfile } from "../../../features/user/userSlice";
import {
  createCustomList,
  deleteCustomList,
  renameCustomList,
} from "../../../features/customLists/customListsSlice";
import { useGetMediaDetailsQuery } from "../../../services/tmdbApi";
import { MediaCard } from "../../MediaCard/MediaCard";
import { UserAvatar } from "../../UserAvatar/UserAvatar";
import { UserConnections } from "./UserConnections";
import { SharedMovieGroups } from "./SharedMovieGroups";

const tabs = [
  { id: "favorites", label: "Обране", icon: Heart },
  { id: "watched", label: "Переглянуте", icon: CheckCircle2 },
  { id: "watchLater", label: "Подивитися пізніше", icon: Clock3 },
  { id: "watchNow", label: "Дивлюся зараз", icon: Bookmark },
];

const ProfileMediaCard = ({ mediaId }) => {
  const { data, isLoading, isError } = useGetMediaDetailsQuery(
    {
      id: mediaId,
      mediaType: "unknown",
    },
    {
      skip: !mediaId,
    },
  );

  if (isLoading) {
    return (
      <li className="aspect-[2/3] animate-pulse rounded-2xl border border-slate-800 bg-slate-900" />
    );
  }

  if (isError) {
    return (
      <li className="flex aspect-[2/3] items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 px-4 text-center text-xs text-slate-400">
        Не вдалося завантажити медіа
      </li>
    );
  }

  if (!data) return null;

  const mediaType = data.media_type === "tv" ? "serials" : "movies";

  return (
    <li className="min-w-0">
      <MediaCard items={data} linkTo={`/${mediaType}/${mediaId}`} />
    </li>
  );
};

export const Profile = () => {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const profile = useSelector(selectUserProfile);
  const [activeProfileSection, setActiveProfileSection] =
    useState("library");

  useEffect(() => {
    const requestedSection = searchParams.get("section");
    if (
      ["library", "lists", "friends", "groups"].includes(requestedSection)
    ) {
      setActiveProfileSection(requestedSection);
    }
  }, [searchParams]);
  const favorites = useSelector((state) => state.favorites.byMediaId);
  const watched = useSelector((state) => state.watched.byMediaId);
  const watchLater = useSelector((state) => state.watchLater.byMediaId);
  const watchNow = useSelector((state) => state.watchNow.byMediaId);
  const customLists = useSelector((state) => state.customLists.namesById);
  const customListMemberships = useSelector(
    (state) => state.customLists.byMediaId,
  );
  const [activeTab, setActiveTab] = useState("favorites");
  const [requestedCustomListId, setRequestedCustomListId] = useState("");
  const [requestedCustomListName, setRequestedCustomListName] = useState("");
  const [newListName, setNewListName] = useState("");
  const [editingListId, setEditingListId] = useState("");
  const [editingListName, setEditingListName] = useState("");
  const customListMediaIdsById = useMemo(() => {
    const mediaIdsByListId = Object.fromEntries(
      Object.keys(customLists).map((id) => [id, []]),
    );
    Object.entries(customListMemberships).forEach(([mediaId, listIds]) => {
      listIds.forEach((listId) => {
        const normalizedListId = String(listId);
        if (mediaIdsByListId[normalizedListId]) {
          mediaIdsByListId[normalizedListId].push(mediaId);
        }
      });
    });
    return mediaIdsByListId;
  }, [customListMemberships, customLists]);
  const requestedCustomListIdByName = Object.entries(customLists).find(
    ([, name]) => name.toLowerCase() === requestedCustomListName.toLowerCase(),
  )?.[0];
  const activeCustomListId = customLists[requestedCustomListId]
    ? requestedCustomListId
    : requestedCustomListIdByName || Object.keys(customLists)[0] || "";
  const activeCustomListMediaIds =
    customListMediaIdsById[activeCustomListId] || [];

  const handleStartEditingList = (id, name) => {
    setRequestedCustomListId(id);
    setRequestedCustomListName("");
    setEditingListId(id);
    setEditingListName(name);
  };

  const handleCreateList = (event) => {
    event.preventDefault();
    const name = newListName.trim();
    if (!name) return;

    const duplicateName = Object.values(customLists).some(
      (existingName) => existingName.toLowerCase() === name.toLowerCase(),
    );
    if (duplicateName) {
      toast.warning("Список із такою назвою вже існує.");
      return;
    }

    dispatch(createCustomList(name));
    setRequestedCustomListId("");
    setRequestedCustomListName(name);
    setNewListName("");
  };

  const handleRenameList = (event, id) => {
    event.preventDefault();
    const name = editingListName.trim();
    const duplicateName = Object.entries(customLists).some(
      ([existingId, existingName]) =>
        existingId !== id && existingName.toLowerCase() === name.toLowerCase(),
    );
    if (duplicateName) {
      toast.warning("Список із такою назвою вже існує.");
      return;
    }

    dispatch(renameCustomList({ id, name }));
    setEditingListId("");
    setEditingListName("");
  };

  const handleDeleteList = async (id, name) => {
    const confirmed = await confirmWithToast(
      `Видалити список «${name}»? Усі фільми буде прибрано саме з цього списку. Цю дію не можна скасувати.`,
      "Видалити",
    );
    if (!confirmed) {
      return;
    }

    dispatch(deleteCustomList(id));
    if (requestedCustomListId === id) {
      setRequestedCustomListId(
        Object.keys(customLists).find((listId) => listId !== id) || "",
      );
    }
    if (requestedCustomListName.toLowerCase() === name.toLowerCase()) {
      setRequestedCustomListName("");
    }
    if (editingListId === id) {
      setEditingListId("");
      setEditingListName("");
    }
  };

  const collections = useMemo(
    () => ({
      favorites: Object.keys(favorites).filter((id) => Boolean(favorites[id])),
      watched: Object.keys(watched).filter((id) => Boolean(watched[id])),
      watchLater: Object.keys(watchLater).filter((id) =>
        Boolean(watchLater[id]),
      ),
      watchNow: Object.keys(watchNow).filter((id) => Boolean(watchNow[id])),
    }),
    [favorites, watched, watchLater, watchNow],
  );

  const activeMediaIds = collections[activeTab] || [];
  const profileSections = [
    { id: "library", label: "Медіатека", icon: Bookmark },
    { id: "lists", label: "Мої списки", icon: ListVideo },
    { id: "friends", label: "Друзі", icon: Users },
    { id: "groups", label: "Кінодобірки", icon: Clapperboard },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl py-6 sm:py-10">
      <section className="mb-6 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80">
        <div className="h-20 bg-gradient-to-r from-slate-950 via-blue-950/50 to-slate-900 sm:h-24" />
        <div className="relative px-5 pb-5 sm:px-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 items-end gap-4">
              <UserAvatar
                photoURL={profile?.photoURL}
                fallbackText={(profile?.displayName || "К").charAt(0).toUpperCase()}
                imageClassName="-mt-10 h-20 w-20 shrink-0 rounded-2xl border-4 border-slate-900 object-cover shadow-xl sm:h-24 sm:w-24"
                fallbackClassName="-mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-slate-900 bg-blue-500 text-3xl font-bold text-white shadow-xl sm:h-24 sm:w-24"
              />
              <div className="min-w-0 pb-1">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
                  Особистий профіль
                </p>
                <h1 className="mt-1 truncate text-2xl font-bold text-white sm:text-3xl">
                  {profile?.displayName || "Користувач"}
                </h1>
                {profile?.username && (
                  <p className="mt-1 text-sm text-slate-400">@{profile.username}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 divide-x divide-slate-800 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/40">
              {tabs.map(({ id, label }) => (
                <div key={id} className="px-3 py-2 text-center sm:min-w-20">
                  <strong className="block text-base text-white">
                    {collections[id].length}
                  </strong>
                  <span className="hidden text-[11px] text-slate-500 sm:block">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <nav
        className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-2 sm:grid-cols-4"
        aria-label="Розділи профілю"
      >
        {profileSections.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            onClick={() => setActiveProfileSection(id)}
            aria-current={activeProfileSection === id ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors ${
              activeProfileSection === id
                ? "bg-blue-500 text-white shadow-lg shadow-blue-950/20"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeProfileSection === "library" && (
        <>
      <section className="mb-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold text-white">
            {tabs.find((tab) => tab.id === activeTab)?.label}
          </h2>
          <div className="flex flex-wrap gap-2">
            {tabs.map(({ id, label }) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                aria-pressed={activeTab === id}
                className={`inline-flex min-h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  activeTab === id
                    ? "border-blue-400/40 bg-blue-500/15 text-blue-200"
                    : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {activeMediaIds.length ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 xl:grid-cols-5">
            {activeMediaIds.map((mediaId) => (
              <ProfileMediaCard
                key={`${activeTab}-${mediaId}`}
                mediaId={mediaId}
              />
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-5 py-10 text-center text-sm text-slate-400">
            У цьому розділі поки нічого немає.
          </div>
        )}
      </section>
        </>
      )}

      {activeProfileSection === "lists" && (
        <>
      <section className="mb-8">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
          <ListVideo size={20} className="text-blue-400" />
          Мої списки
        </h2>
        <form
          onSubmit={handleCreateList}
          className="mb-4 flex max-w-xl flex-col gap-2 sm:flex-row">
          <label htmlFor="profile-custom-list-name" className="sr-only">
            Назва нового списку
          </label>
          <input
            id="profile-custom-list-name"
            value={newListName}
            onChange={(event) => setNewListName(event.target.value)}
            maxLength={40}
            required
            placeholder="Наприклад, На вечір"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-400"
          />
          <button
            type="submit"
            disabled={!newListName.trim()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50">
            <Plus size={16} aria-hidden="true" />
            Створити список
          </button>
        </form>
        {Object.keys(customLists).length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {Object.entries(customLists).map(([id, name]) => (
              <div
                key={id}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2">
                {editingListId === id ? (
                  <form
                    onSubmit={(event) => handleRenameList(event, id)}
                    className="flex min-w-0 flex-wrap items-center gap-2">
                    <label
                      htmlFor={`custom-list-name-${id}`}
                      className="sr-only">
                      Нова назва списку «{name}»
                    </label>
                    <input
                      id={`custom-list-name-${id}`}
                      value={editingListName}
                      onChange={(event) =>
                        setEditingListName(event.target.value)
                      }
                      maxLength={40}
                      required
                      autoFocus
                      className="min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-sm text-white outline-none focus:border-blue-400"
                    />
                    <button
                      type="submit"
                      disabled={!editingListName.trim()}
                      aria-label={`Зберегти назву списку «${name}»`}
                      className="rounded-lg p-1 text-emerald-300 hover:bg-slate-800 disabled:opacity-50">
                      <Check size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingListId("");
                      }}
                      aria-label="Скасувати редагування назви"
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
                      <X size={16} aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestedCustomListId(id);
                        setRequestedCustomListName("");
                      }}
                      aria-pressed={activeCustomListId === id}
                      className={`rounded-lg px-2 py-1 text-left transition-colors ${
                        activeCustomListId === id
                          ? "bg-blue-500/15 text-blue-200"
                          : "text-slate-300 hover:bg-slate-800"
                      }`}>
                      <span className="block text-sm">{name}</span>
                      <span className="block text-xs text-slate-500">
                        {customListMediaIdsById[id]?.length || 0} фільмів
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEditingList(id, name)}
                      aria-label={`Змінити назву списку «${name}»`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteList(id, name)}
                      aria-label={`Видалити список «${name}»`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-red-400/10 hover:text-red-300">
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-slate-800 bg-slate-900/60 px-5 py-5 text-sm text-slate-400">
            Списків поки немає. Створіть перший за допомогою поля вище.
          </p>
        )}
      </section>

      {activeCustomListId && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-bold text-white">
            {customLists[activeCustomListId]}
          </h2>
          {activeCustomListMediaIds.length ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 xl:grid-cols-5">
              {activeCustomListMediaIds.map((mediaId) => (
                <ProfileMediaCard
                  key={`custom-${activeCustomListId}-${mediaId}`}
                  mediaId={mediaId}
                />
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-5 py-10 text-center text-sm text-slate-400">
              У цьому списку ще немає фільмів. Додайте їх кнопкою «+» на картці.
            </div>
          )}
        </section>
      )}
        </>
      )}

      {activeProfileSection === "friends" && <UserConnections />}
      {activeProfileSection === "groups" && <SharedMovieGroups />}
    </div>
  );
};
