import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { selectAuthUid } from "../features/auth/authSlice";
import {
  subscribeMovieGroupNotifications,
  subscribeUserMovieGroups,
} from "../services/firebaseMovieGroups";
import { MovieGroupsContext } from "./movieGroupsContext.js";

export const MovieGroupsProvider = ({ children }) => {
  const uid = useSelector(selectAuthUid);
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!uid) {
      setGroups([]);
      setNotifications([]);
      setIsLoading(false);
      return undefined;
    }

    let active = true;
    setGroups([]);
    setIsLoading(true);

    let unsubscribe = () => {};
    let unsubscribeNotifications = () => {};
    let notificationsInitialized = false;
    const notifiedIds = new Set();
    try {
      unsubscribe = subscribeUserMovieGroups(
        uid,
        (nextGroups) => {
          if (!active) return;
          setGroups(nextGroups);
          setIsLoading(false);
        },
        (subscriptionError) => {
          console.error("Не вдалося завантажити спільні добірки:", subscriptionError);
          if (!active) return;
          toast.error("Не вдалося завантажити спільні добірки.");
          setIsLoading(false);
        },
      );
    } catch (subscriptionError) {
      console.error("Не вдалося підписатися на спільні добірки:", subscriptionError);
      toast.error("Не вдалося завантажити спільні добірки.");
      setIsLoading(false);
    }

    try {
      unsubscribeNotifications = subscribeMovieGroupNotifications(
        uid,
        (nextNotifications) => {
          if (!active) return;
          setNotifications(nextNotifications);

          if (!notificationsInitialized) {
            notificationsInitialized = true;
            nextNotifications.forEach((notification) => {
              notifiedIds.add(notification.id);
            });
            return;
          }

          nextNotifications
            .filter(
              (notification) =>
                !notification.read && !notifiedIds.has(notification.id),
            )
            .forEach((notification) => {
              notifiedIds.add(notification.id);
              toast.info(
                `У групі «${notification.groupName}» додано «${notification.title}»`,
                {
                  action: {
                    label: "Переглянути",
                    onClick: () => navigate("/profile?section=groups"),
                  },
                  duration: 7000,
                },
              );
            });
        },
        (subscriptionError) => {
          console.error("Не вдалося завантажити сповіщення:", subscriptionError);
        },
      );
    } catch (subscriptionError) {
      console.error("Не вдалося підписатися на сповіщення:", subscriptionError);
    }

    return () => {
      active = false;
      unsubscribe();
      unsubscribeNotifications();
    };
  }, [uid, navigate]);

  return (
    <MovieGroupsContext.Provider value={{ groups, isLoading, notifications }}>
      {children}
    </MovieGroupsContext.Provider>
  );
};
