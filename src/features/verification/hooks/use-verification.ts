"use client";
import {useQuery} from "@tanstack/react-query";
import {verifyIdCard} from "../api/verification.api";
export function useVerification(token:string){return useQuery({queryKey:["public-verification",token],queryFn:()=>verifyIdCard(token),enabled:Boolean(token),retry:false});}
