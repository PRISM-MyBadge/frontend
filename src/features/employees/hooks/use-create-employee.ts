"use client";
import { useMutation,useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { createEmployee } from "../api/employee.api";
import { employeeKeys } from "../api/employee.query";
export function useCreateEmployee(){const qc=useQueryClient();return useMutation({mutationFn:createEmployee,onSuccess:()=>{void qc.invalidateQueries({queryKey:employeeKeys.lists()});toast.success("Employee created");}});}
