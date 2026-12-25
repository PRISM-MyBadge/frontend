"use client";
import { useMutation,useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { updateEmployee } from "../api/employee.api";
import { employeeKeys } from "../api/employee.query";
export function useUpdateEmployee(id:string){const qc=useQueryClient();return useMutation({mutationFn:(payload:Parameters<typeof updateEmployee>[1])=>updateEmployee(id,payload),onSuccess:(employee)=>{qc.setQueryData(employeeKeys.detail(id),employee);void qc.invalidateQueries({queryKey:employeeKeys.lists()});toast.success("Employee updated");}});}
