export const routes = {
  home: "/",

  platform: {
    login: "/platform/login",
    dashboard: "/platform/dashboard",
    companies: "/platform/companies",
    company: (companyId: string) => `/platform/companies/${companyId}`,
    profile: "/platform/profile",
    forgotPassword: "/platform/forgot-password",
    resetPassword: "/platform/reset-password",
  },

  company: {
    login: "/company/login",
    register: "/company/register",
    dashboard: "/company/dashboard",
    employees: "/company/employees",
    newEmployee: "/company/employees/new",
    employee: (employeeId: string) => `/company/employees/${employeeId}`,
    editEmployee: (employeeId: string) =>
      `/company/employees/${employeeId}/edit`,
    idCards: "/company/id-cards",
    idCard: (idCardId: string) => `/company/id-cards/${idCardId}`,
    users: "/company/users",
    settings: "/company/settings",
    profile: "/company/profile",
    forgotPassword: "/company/forgot-password",
    resetPassword: "/company/reset-password",
  },

  public: {
    verification: (token: string) => `/v/${token}`,
  },
} as const;
