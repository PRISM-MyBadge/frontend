import { apiFetch, apiFetchSchema } from "@/lib/api/client";
import { employeeSchema, paginatedEmployeesSchema } from "../schemas";
import type { CreateEmployeeRequest, Employee, PaginatedEmployees, UpdateEmployeeRequest } from "../schemas/employee.interface";

export interface EmployeeListQuery {page?:number;limit?:number;search?:string;status?:""|"ACTIVE"|"INACTIVE"}
export function getEmployees(query:EmployeeListQuery={}):Promise<PaginatedEmployees>{
 const params=new URLSearchParams({page:String(query.page??1),limit:String(query.limit??10)});
 if(query.search)params.set("search",query.search);if(query.status)params.set("status",query.status);
 return apiFetchSchema(`/employees?${params}`,paginatedEmployeesSchema);
}
export function getEmployee(id:string){return apiFetchSchema(`/employees/${id}`,employeeSchema)}
export function createEmployee(payload: CreateEmployeeRequest): Promise<Employee> {
  return apiFetch<Employee>("/employees", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export function updateEmployee(id:string,payload:UpdateEmployeeRequest):Promise<Employee>{return apiFetchSchema(`/employees/${id}`,employeeSchema,{method:"PATCH",body:JSON.stringify(payload)})}
export function changeEmployeeStatus(id:string):Promise<Employee>{return apiFetchSchema(`/employees/${id}/change-status`,employeeSchema,{method:"PATCH"})}
