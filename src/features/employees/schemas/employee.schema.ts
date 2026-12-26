import { z } from "zod";

export const employeeStatusSchema = z.enum(["ACTIVE","INACTIVE"]);
export const employeeSchema = z.object({
  id:z.string(),employeeId:z.string(),fullName:z.string(),photoUrl:z.string().nullable(),
  department:z.string(),designation:z.string(),joiningDate:z.string(),status:employeeStatusSchema,
  createdAt:z.string(),updatedAt:z.string().optional(),
});
export const paginatedEmployeesSchema = z.object({
  data:z.array(employeeSchema),
  meta:z.object({page:z.number(),limit:z.number(),total:z.number(),totalPages:z.number()}),
});
export const createEmployeeSchema=z.object({
 employeeId:z.string().trim().min(1,"Employee ID is required"),
 fullName:z.string().trim().min(2,"Enter at least 2 characters"),
 department:z.string().trim().min(1,"Department is required"),
 designation:z.string().trim().min(1,"Designation is required"),
 joiningDate:z.string().min(1,"Joining date is required"),
});
export const updateEmployeeSchema=createEmployeeSchema.omit({employeeId:true});
