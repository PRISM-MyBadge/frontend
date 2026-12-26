import type { z } from "zod";
import type {
  createEmployeeSchema,
  employeeSchema,
  paginatedEmployeesSchema,
  updateEmployeeSchema,
} from "./employee.schema";
export type CreateEmployeeRequest = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeRequest = z.infer<typeof updateEmployeeSchema>;
export type Employee = z.infer<typeof employeeSchema>;
export type PaginatedEmployees = z.infer<typeof paginatedEmployeesSchema>;
