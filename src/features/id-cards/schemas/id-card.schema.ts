import {z}from"zod";
export const idCardSchema=z.object({
 id:z.string(),employeeId:z.string(),issueDate:z.string(),status:z.enum(["ACTIVE","REVOKED"]),
 revokedAt:z.string().nullable(),revokedReason:z.string().nullable(),createdAt:z.string(),updatedAt:z.string(),
});
export const paginatedIdCardsSchema=z.object({data:z.array(idCardSchema.extend({employee:z.object({id:z.string(),employeeId:z.string(),fullName:z.string(),photoUrl:z.string().nullable(),department:z.string(),designation:z.string(),status:z.enum(["ACTIVE","INACTIVE"])})})),meta:z.object({page:z.number(),limit:z.number(),total:z.number(),totalPages:z.number()})});
