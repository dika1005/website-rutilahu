function entityPath(base: string, id: number) {
  if (!Number.isSafeInteger(id) || id < 1) throw new RangeError("ID harus berupa bilangan bulat positif.");
  return `${base}/${id}`;
}

export const API_BASE_URL = "/api/v1";
export const endpoints = {
  auth: { login: "/auth/login", logout: "/auth/logout", me: "/auth/me" },
  public: { summary: "/public/summary", districts: "/public/stats/kecamatan", programInfo: "/public/program-info" },
  datasets: {
    list: "/datasets",
    template: "/datasets/template",
    detail: (id: number) => entityPath("/datasets", id),
    process: (id: number) => `${entityPath("/datasets", id)}/process`,
    quality: (id: number) => `${entityPath("/datasets", id)}/quality`,
    export: (id: number) => `${entityPath("/datasets", id)}/export`,
  },
  processingHealth: "/processing/health",
  houses: {
    list: "/houses",
    detail: (id: number) => entityPath("/houses", id),
    correction: (id: number) => `${entityPath("/houses", id)}/correction`,
  },
  users: { list: "/users", detail: (id: number) => entityPath("/users", id) },
  publications: {
    overview: "/publications",
    drafts: "/publications/draft",
    approve: (id: number) => `${entityPath("/publications", id)}/approve`,
    unpublish: (id: number) => `${entityPath("/publications", id)}/unpublish`,
  },
  programStatistics: (year: number) => entityPath("/program-statistics", year),
} as const;
