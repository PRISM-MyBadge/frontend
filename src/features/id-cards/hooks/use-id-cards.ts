"use client";
import{useQuery}from"@tanstack/react-query";
import{getIdCards,type IdCardListQuery}from"../api/id-card.api";
import{idCardKeys}from"../api/id-card.query";
export function useIdCards(query:IdCardListQuery){return useQuery({queryKey:idCardKeys.list(query),queryFn:()=>getIdCards(query)});}
