import{apiFetch,apiFetchSchema}from"@/lib/api/client";
import{platformCompaniesSchema}from"../schemas/platform.schema";
export function getPlatformCompanies(){return apiFetchSchema("/platform/companies",platformCompaniesSchema,{},"platform")}
export function getPlatformMe(){return apiFetch("/platform/me",{},"platform")}
export function reviewPlatformCompany(id:string,status:"ACTIVE"|"REJECTED",note?:string){return apiFetch(`/platform/companies/${id}/review`,{method:"PATCH",body:JSON.stringify({status,note})},"platform")}
export function suspendPlatformCompany(id:string,note?:string){return apiFetch(`/platform/companies/${id}/suspend`,{method:"PATCH",body:JSON.stringify({note})},"platform")}
