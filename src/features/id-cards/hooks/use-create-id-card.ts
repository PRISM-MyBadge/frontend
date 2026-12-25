"use client";
import{useMutation,useQueryClient}from"@tanstack/react-query";
import{toast}from"react-toastify";
import{createIdCard}from"../api/id-card.api";
import{idCardKeys}from"../api/id-card.query";
export function useCreateIdCard(){const qc=useQueryClient();return useMutation({mutationFn:createIdCard,onSuccess:(card)=>{void qc.invalidateQueries({queryKey:idCardKeys.lists()});toast.success("ID card issued");return card}})}
