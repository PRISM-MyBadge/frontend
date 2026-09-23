export const routes = {
  platform: {
    login: "/platform/login",
    dashboard: "/platform/dashboard",
    companies: "/platform/companies",
    settings: "/platform/settings",
  },

  company: {
    login: "/company/login",
    dashboard: "/company/dashboard",
    employees: "/company/employees",
    idCards: "/company/id-cards",
    verification: "/company/verification",
    settings: "/company/settings",
  },

  public: {
    verification: (token: string) => `/v/${token}`,
  },
} as const;
