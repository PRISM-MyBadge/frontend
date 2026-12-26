/**
 * API contracts derived from the Prism backend (NestJS).
 * All responses are wrapped by the backend's ResponseInterceptor /
 * HttpExceptionFilter as { statusCode, message, data }.
 */

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

// ---- Enums (mirror Prisma enums used by the backend) ----

export const EmployeeStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;
export type EmployeeStatus = (typeof EmployeeStatus)[keyof typeof EmployeeStatus];

export const IdCardStatus = {
  ACTIVE: "ACTIVE",
  REVOKED: "REVOKED",
} as const;
export type IdCardStatus = (typeof IdCardStatus)[keyof typeof IdCardStatus];

export const CompanyStatus = {
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
  REJECTED: "REJECTED",
} as const;
export type CompanyStatus =
  (typeof CompanyStatus)[keyof typeof CompanyStatus];

export const ScreeningStatus = {
  PENDING: "PENDING",
  CLEAR: "CLEAR",
  FLAGGED: "FLAGGED",
} as const;
export type ScreeningStatus =
  (typeof ScreeningStatus)[keyof typeof ScreeningStatus];

export const CompanyUserRole = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
} as const;
export type CompanyUserRole =
  (typeof CompanyUserRole)[keyof typeof CompanyUserRole];

export const VerificationResult = {
  VERIFIED: "VERIFIED",
  COMPANY_SUSPENDED: "COMPANY_SUSPENDED",
  EMPLOYEE_INACTIVE: "EMPLOYEE_INACTIVE",
  INVALID_ID_CARD: "INVALID_ID_CARD",
  INVALID_ID: "INVALID_ID",
} as const;
export type VerificationResult =
  (typeof VerificationResult)[keyof typeof VerificationResult];

export const IdCardHistoryAction = {
  ISSUED: "ISSUED",
  REVOKED: "REVOKED",
  REACTIVATED: "REACTIVATED",
} as const;
export type IdCardHistoryAction =
  (typeof IdCardHistoryAction)[keyof typeof IdCardHistoryAction];

// ---- Shared entities ----

export interface CompanyRef {
  id: string;
  name: string;
  slug: string;
  email: string;
  logoUrl: string | null;
  status: CompanyStatus;
}

export interface CompanyUser {
  id: string;
  name: string;
  email: string;
  role: CompanyUserRole;
  companyId: string;
  createdAt: string;
  company: CompanyRef;
}

// ---- Auth ----

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// POST /auth/company/login, POST /auth/platform/login
export type LoginResponse = AuthTokens;

// GET /auth/company/me
export type CompanyMe = CompanyUser;

// GET /platform/me
export interface PlatformMe {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

// POST /companies/register
export interface CompanyRegistrationResult {
  message: string;
  company: {
    id: string;
    name: string;
    slug: string;
    email: string;
    status: CompanyStatus;
    screeningStatus: ScreeningStatus;
    createdAt: string;
  };
  owner: {
    id: string;
    name: string;
    email: string;
    role: CompanyUserRole;
  };
}

// ---- Employees ----

/** Shape returned by all employee endpoints. */
export interface Employee {
  id: string;
  employeeId: string;
  fullName: string;
  photoUrl: string | null;
  department: string;
  designation: string;
  joiningDate: string;
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
}

/** Shape returned by GET /employees/:id (adds the current active card). */
export interface EmployeeDetail extends Employee {
  currentCard: {
    id: string;
    issueDate: string;
    status: IdCardStatus;
    createdAt: string;
    updatedAt: string;
  } | null;
}

export interface EmployeeListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: EmployeeStatus;
}

export interface CreateEmployeeRequest {
  employeeId: string;
  fullName: string;
  department: string;
  designation: string;
  joiningDate: string; // ISO date string
}

export interface UpdateEmployeeRequest {
  fullName?: string;
  department?: string;
  designation?: string;
  joiningDate?: string;
}

// GET /employees/:id/id-cards
export interface EmployeeIdCardSummary {
  id: string;
  issueDate: string;
  status: IdCardStatus;
  revokedAt: string | null;
  revokedReason: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---- ID cards ----

export interface IdCardListItem {
  id: string;
  employeeId: string;
  issueDate: string;
  status: IdCardStatus;
  revokedAt: string | null;
  revokedReason: string | null;
  createdAt: string;
  updatedAt: string;
  employee: {
    id: string;
    employeeId: string;
    fullName: string;
    photoUrl: string | null;
    department: string;
    designation: string;
    status: EmployeeStatus;
  };
}

export interface IdCardDetail {
  id: string;
  employeeId: string;
  verificationToken: string;
  issueDate: string;
  status: IdCardStatus;
  revokedAt: string | null;
  revokedReason: string | null;
  createdAt: string;
  updatedAt: string;
  employee: {
    id: string;
    employeeId: string;
    fullName: string;
    photoUrl: string | null;
    department: string;
    designation: string;
    joiningDate: string;
    status: EmployeeStatus;
  };
}

export interface IdCardListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: IdCardStatus;
  employeeId?: string;
}

export interface QrCodeResponse {
  verificationUrl: string;
  qrCode: string; // data URL
}

export interface IdCardHistoryEntry {
  id: string;
  action: IdCardHistoryAction;
  reason: string | null;
  performedBy: string | null;
  createdAt: string;
}

// ---- Verification (public) ----

export interface VerificationCompany {
  name: string;
  logoUrl: string | null;
}

export interface VerificationEmployee {
  employeeId: string;
  fullName: string;
  photoUrl: string | null;
  department: string;
  designation: string;
}

export type VerificationResponse =
  | { result: "INVALID_ID" }
  | {
      result: "INVALID_ID_CARD";
      company: VerificationCompany;
    }
  | {
      result: "EMPLOYEE_INACTIVE";
      company: VerificationCompany;
      employee: VerificationEmployee;
      card: { issueDate: string };
    }
  | {
      result: "VERIFIED";
      company: VerificationCompany;
      employee: VerificationEmployee;
      card: { issueDate: string };
    };

// ---- Platform ----

export interface PlatformCompany {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  logoUrl: string | null;
  status: CompanyStatus;
  screeningStatus: ScreeningStatus;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
  _count: {
    users: number;
    employees: number;
    idCards: number;
    verificationLogs: number;
  };
}

export interface PlatformCompanyDetail {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  logoUrl: string | null;
  status: CompanyStatus;
  screeningStatus: ScreeningStatus;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
  reviewedBy: {
    id: string;
    name: string;
    email: string;
  } | null;
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: CompanyUserRole;
    createdAt: string;
  }>;
  slugScreenings: Array<{
    id: string;
    requestedSlug: string;
    matchedText: string;
    matchType: string;
    severity: "LOW" | "MEDIUM" | "HIGH";
    source: string | null;
    createdAt: string;
    matchedTerm: {
      id: string;
      term: string;
      type: string;
      matchType: string;
      reason: string | null;
      source: string | null;
    } | null;
  }>;
  _count: {
    employees: number;
    idCards: number;
    verificationLogs: number;
  };
}

export interface ReviewCompanyRequest {
  status: "ACTIVE" | "REJECTED";
  note?: string;
}

export interface SuspendCompanyRequest {
  note?: string;
}

// ---- Errors ----

export interface ApiErrorBody {
  statusCode: number;
  message: string;
  data: { errors: string[] } | null;
}
