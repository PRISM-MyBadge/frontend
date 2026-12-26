import { z } from "zod";
const company=z.object({name:z.string(),logoUrl:z.string().nullable()});
const employee=z.object({employeeId:z.string(),fullName:z.string(),photoUrl:z.string().nullable(),department:z.string(),designation:z.string()});
export const verificationSchema=z.union([
 z.object({result:z.literal("INVALID_ID")}),
 z.object({result:z.literal("INVALID_ID_CARD"),company}),
 z.object({result:z.literal("COMPANY_SUSPENDED"),company}),
 z.object({result:z.literal("EMPLOYEE_INACTIVE"),company,employee,card:z.object({issueDate:z.string()})}),
 z.object({result:z.literal("VERIFIED"),company,employee,card:z.object({issueDate:z.string()})}),
]);
