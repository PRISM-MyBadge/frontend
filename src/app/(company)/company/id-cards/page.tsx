"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, Input, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api/client";
import type { Employee, IdCardListItem, Paginated } from "@/types/api";

export default function IdCardsPage() {
 const router=useRouter();
  const [rows,setRows]=useState<Paginated<IdCardListItem>|null>(null);
  const [employees,setEmployees]=useState<Employee[]>([]);
  const [search,setSearch]=useState(""); const [status,setStatus]=useState(""); const [employeeId,setEmployeeId]=useState("");
  const [page,setPage]=useState(1); const [error,setError]=useState("");
  async function load(nextPage=page){
    setError(""); const params=new URLSearchParams({page:String(nextPage),limit:"10"}); if(search)params.set("search",search);if(status)params.set("status",status);if(employeeId)params.set("employeeId",employeeId);
    try{setRows(await apiFetch<Paginated<IdCardListItem>>(`/id-cards?${params}`))}
    catch(err){setError((err as {message?:string})?.message ?? "ID cards could not be loaded.");}
  }
  useEffect(()=>{
    const timer=window.setTimeout(()=>{void load(1);apiFetch<Paginated<Employee>>("/employees?page=1&limit=100").then((data)=>setEmployees(data.data)).catch(()=>setEmployees([]))},0);
    return ()=>window.clearTimeout(timer);
  },[]);
  return <AppShell realm="company" title="ID cards"><PageHeader eyebrow="Identity" title="ID cards" description="Issue, review and manage employee identity cards." action={<Link className="btn btn-primary" href="#issue">Issue card</Link>} />
    {error?<div className="alert alert-error">{error}</div>:null}
    <section className="card"><div className="toolbar"><Input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search employee or department" onKeyDown={(e)=>e.key==="Enter"&&load(1)}/><select className="field" value={status} onChange={(e)=>setStatus(e.target.value)}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="REVOKED">Revoked</option></select><select className="field" value={employeeId} onChange={(e)=>setEmployeeId(e.target.value)}><option value="">All employees</option>{employees.map((employee)=><option key={employee.id} value={employee.id}>{employee.fullName}</option>)}</select><button className="btn btn-secondary" type="button" onClick={()=>load(1)}>Search</button></div>
      {rows?.data.length?<><div className="table-wrap"><table className="data-table"><thead><tr><th>Employee</th><th>Issued</th><th>Status</th><th></th></tr></thead><tbody>{rows.data.map((card)=><tr key={card.id}><td><span className="table-primary">{card.employee.fullName}</span><span className="table-secondary">{card.employee.employeeId}</span></td><td>{new Date(card.issueDate).toLocaleDateString()}</td><td><StatusBadge status={card.status}/></td><td><Link className="btn btn-secondary" href={`/company/id-cards/${card.id}`}>Open</Link></td></tr>)}</tbody></table></div><div className="pagination"><span>{rows.meta.total} cards</span><div className="pagination-actions"><button className="btn btn-secondary" disabled={page<=1} onClick={()=>{setPage(page-1);load(page-1)}}>Previous</button><button className="btn btn-secondary" disabled={page>=rows.meta.totalPages} onClick={()=>{setPage(page+1);load(page+1)}}>Next</button></div></div></>:<EmptyState title="No ID cards found" description="Issue a card only for an active employee with no existing active card."/>}
    </section>
    <section id="issue" className="card" style={{marginTop:16}}><div className="card-header"><h2>Issue a new card</h2></div><div className="card-body"><IssueCard employees={employees} onIssued={(id)=>{setEmployeeId("");load(1);router.push(`/company/id-cards/${id}`)}}/></div></section>
  </AppShell>
}

function IssueCard({employees,onIssued}:{employees:Employee[];onIssued:(id:string)=>void}){
 const [employeeId,setEmployeeId]=useState("");const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 async function issue(){if(!employeeId)return;setLoading(true);setError("");try{const card=await apiFetch<{id:string}>("/id-cards",{method:"POST",body:JSON.stringify({employeeId})});onIssued(card.id)}catch(err){setError((err as {message?:string})?.message ?? "Card could not be issued.")}finally{setLoading(false)}}
 return <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:10,alignItems:"end"}}>{error?<div className="alert alert-error" style={{gridColumn:"1/-1",margin:0}}>{error}</div>:null}<label className="field-group"><span className="field-label">Active employee</span><select className="field" value={employeeId} onChange={(e)=>setEmployeeId(e.target.value)}><option value="">Select employee</option>{employees.filter((e)=>e.status==="ACTIVE").map((employee)=><option key={employee.id} value={employee.id}>{employee.fullName} — {employee.employeeId}</option>)}</select></label><button className="btn btn-primary" type="button" onClick={issue} disabled={loading||!employeeId}>{loading?"Issuing...":"Issue card"}</button></div>
}
