"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button, Field, Input } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api/client";
import { setAuthTokens } from "@/lib/auth/storage";
import type { AuthTokens } from "@/types/api";

export default function PlatformLoginPage(){
 const router=useRouter(); const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 async function submit(event:FormEvent){event.preventDefault();setLoading(true);setError("");try{const tokens=await apiFetch<AuthTokens>("/auth/platform/login",{method:"POST",body:JSON.stringify({email,password})},"platform");setAuthTokens("platform",tokens.accessToken,tokens.refreshToken);router.replace("/platform/dashboard")}catch(err){setError((err as {message?:string})?.message ?? "Unable to sign in.")}finally{setLoading(false)}}
 return <main className="auth-page"><section className="auth-aside"><div className="brand"><span className="brand-mark">P</span><span>PRISM</span></div><div><h2>Platform oversight, with clear accountability.</h2><p>Review organizations and manage platform access.</p></div></section><section className="auth-main"><div className="auth-card"><p className="eyebrow">Platform administration</p><h1>Sign in</h1><p>Use your platform administrator account.</p>{error?<div className="alert alert-error">{error}</div>:null}<form className="auth-form" onSubmit={submit}><Field label="Email address"><Input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required autoComplete="email"/></Field><Field label="Password"><Input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required minLength={8} autoComplete="current-password"/></Field><Button type="submit" disabled={loading}>{loading?"Signing in...":"Sign in"}</Button></form></div></section></main>
}
