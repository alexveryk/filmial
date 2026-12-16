import { createContext, useContext } from "react";

export const MovieGroupsContext = createContext({
  groups: [],
  isLoading: false,
  notifications: [],
});

export const useMovieGroups = () => useContext(MovieGroupsContext);
