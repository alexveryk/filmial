export const initialCatalogFilters = {
  genreId: "",
  year: "",
  minRating: "",
  sortBy: "popularity.desc",
};

export const hasActiveCatalogFilters = (filters) =>
  Boolean(
    filters.genreId ||
      filters.year ||
      filters.minRating ||
      filters.sortBy !== initialCatalogFilters.sortBy,
  );
