"use client";
import{useQuery}from"@tanstack/react-query";
import{getPlatformCompanies}from"../api/platform.api";
export const platformKeys={all:["platform"]as const,companies:()=>[...platformKeys.all,"companies"]as const};
export function usePlatformCompanies(){return useQuery({queryKey:platformKeys.companies(),queryFn:getPlatformCompanies});}
