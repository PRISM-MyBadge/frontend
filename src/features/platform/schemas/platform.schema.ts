import{z}from"zod";
export const platformCompanySchema=z.object({
 id:z.string(),name:z.string(),slug:z.string(),email:z.string().nullable(),phone:z.string().nullable(),website:z.string().nullable(),logoUrl:z.string().nullable(),
 status:z.enum(["PENDING","ACTIVE","SUSPENDED","REJECTED"]),screeningStatus:z.enum(["PENDING","CLEAR","FLAGGED"]),
 reviewedAt:z.string().nullable(),reviewNote:z.string().nullable(),createdAt:z.string(),updatedAt:z.string(),
 _count:z.object({users:z.number(),employees:z.number(),idCards:z.number(),verificationLogs:z.number()}),
});
export const platformCompaniesSchema=z.array(platformCompanySchema);
