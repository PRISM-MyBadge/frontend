"use client";
import { useQuery } from "@tanstack/react-query";
import { getEmployees, type EmployeeListQuery } from "../api/employee.api";
import { employeeKeys } from "../api/employee.query";
export function useEmployees(query:EmployeeListQuery){return useQuery({queryKey:employeeKeys.list(query),queryFn:()=>getEmployees(query)});}
