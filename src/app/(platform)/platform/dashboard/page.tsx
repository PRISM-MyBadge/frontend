"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api/client";
import type { PlatformCompany, PlatformMe } from "@/types/api";

export default function PlatformDashboardPage(){
 const [companies,setCompanies]=useState<PlatformCompany[]>([]);const [me,setMe]=useState<PlatformMe|null>(null);const [error,setError]=useState("");const [filter,setFilter]=useState("");
 useEffect(()=>{Promise.all([apiFetch<PlatformMe>("/platform/me",{},"platform"),apiFetch<PlatformCompany[]>("/platform/companies",{},"platform")]).then(([user,rows])=>{setMe(user);setCompanies(rows)}).catch((err)=>setError((err as {message?:string})?.message??"Platform data could not be loaded."))},[]);
 const filtered=companies.filter((company)=>!filter||company.status===filter);
 return <AppShell realm="platform" title={me?.name??"Platform"}><PageHeader eyebrow="Platform administration" title="Companies" description="Review registrations and manage organization status."/>
 {error?<div className="alert alert-error">{error}</div>:null}
 <section className="metric-grid"><div className="metric"><span>Total companies</span><strong>{companies.length}</strong></div><div className="metric"><span>Pending review</span><strong>{companies.filter((c)=>c.status==="PENDING").length}</strong></div><div className="metric"><span>Active</span><strong>{companies.filter((c)=>c.status==="ACTIVE").length}</strong></div><div className="metric"><span>Suspended</span><strong>{companies.filter((c)=>c.status==="SUSPENDED").length}</strong></div></section>
 <section className="card"><div className="toolbar"><select className="field" value={filter} onChange={(e)=>setFilter(e.target.value)}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="ACTIVE">Active</option><option value="REJECTED">Rejected</option><option value="SUSPENDED">Suspended</option></select></div>
 {filtered.length?<div className="table-wrap"><table className="data-table"><thead><tr><th>Organization</th><th>Status</th><th>Employees</th><th>Cards</th><th>Registered</th><th></th></tr></thead><tbody>{filtered.map((company)=><tr key={company.id}><td><span className="table-primary">{company.name}</span><span className="table-secondary">{company.slug}</span></td><td><StatusBadge status={company.status}/></td><td>{company._count.employees}</td><td>{company._count.idCards}</td><td>{new Date(company.createdAt).toLocaleDateString()}</td><td><Link className="btn btn-secondary" href={`/platform/companies/${company.id}`}>Review</Link></td></tr>)}</tbody></table></div>:<EmptyState title="No companies found" description="No organizations match the selected status."/>}
 </section></AppShell>
}
