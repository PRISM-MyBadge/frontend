export const routes = {
  home: "/",

  platform: {
    login: "/platform/login",
    dashboard: "/platform/dashboard",
    companies: "/platform/companies",
    company: (companyId: string) => `/platform/companies/${companyId}`,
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
  },

  public: {
    verification: (token: string) => `/v/${token}`,
  },
} as const;
