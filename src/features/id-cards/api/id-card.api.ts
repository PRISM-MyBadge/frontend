import{apiFetchSchema}from"@/lib/api/client";
import{paginatedIdCardsSchema,idCardSchema}from"../schemas/id-card.schema";
export interface IdCardListQuery{page?:number;limit?:number;search?:string;status?:""|"ACTIVE"|"REVOKED";employeeId?:string}
export function getIdCards(query:IdCardListQuery={}){
 const params=new URLSearchParams({page:String(query.page??1),limit:String(query.limit??10)});
 if(query.search)params.set("search",query.search);if(query.status)params.set("status",query.status);if(query.employeeId)params.set("employeeId",query.employeeId);
 return apiFetchSchema(`/id-cards?${params}`,paginatedIdCardsSchema);
}
export function createIdCard(employeeId:string){return apiFetchSchema("/id-cards",idCardSchema,{method:"POST",body:JSON.stringify({employeeId})})}
