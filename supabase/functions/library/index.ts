import {screen} from "./screen.mjs";
import names from "./catalog.json" with { type: "json" };
const known = new Set(names);
const endpoint = Deno.env.get("SUPABASE_URL") + "/rest/v1/library_entries";
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = {apikey:key, Authorization:"Bearer "+key, "Content-Type":"application/json"};
const headers = {
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Headers":"content-type",
  "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
  "Cache-Control":"no-store"
};
const reply = (value:unknown,status=200)=>Response.json(value,{headers,status});

Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response(null,{headers});
  try {
    if(req.method==="GET"){
      const result=await fetch(endpoint+"?select=*&order=added_at.desc",{headers:db});
      return result.ok?reply(await result.json()):reply({},503);
    }
    if(req.method!=="POST")return reply({},405);
    if(!req.headers.get("content-type")?.startsWith("application/json") ||
       Number(req.headers.get("content-length")??999)>512)return reply({},400);
    const {repo}=await req.json().catch(()=>({}));
    if(typeof repo!=="string" || !/^[a-z0-9-]{1,39}\/[\w.-]{1,100}$/i.test(repo) ||
       /^\.+$/.test(repo.split("/")[1]))return reply({},400);
    if(known.has(repo.toLowerCase()))return reply({},409);
    const res=await fetch("https://api.github.com/repos/"+repo,{
      headers:{"User-Agent":"Vibecoder-Library"},signal:AbortSignal.timeout(8000)
    });
    if(!res.ok)return reply({},res.status===404?404:429);
    const g=await res.json();
    if(known.has(g.full_name.toLowerCase()))return reply({},409);
    if(g.fork || g.private || g.archived || g.disabled || g.visibility!=="public" ||
       Date.parse(g.created_at)<Date.now()-367*86400000)return reply({},422);
    const check=await screen(g);
    if(check.reasons.length){
      const queue=await fetch(endpoint.replace('library_entries','library_review'),{
        method:'POST',headers:db,body:JSON.stringify({
          target:'https://github.com/'+g.full_name,github_id:g.id,repo:g.full_name,
          revision:check.revision,reasons:check.reasons
        })
      });
      if(!queue.ok&&queue.status!==409)return reply({},queue.status===429?429:503);
      return reply({status:'review'},202);
    }
    const meta={revision:check.revision,screen:'limited-v1',fileCount:check.fileCount,description:(g.description||"").slice(0,400),language:g.language,
      license:g.license?.spdx_id,stars:g.stargazers_count,forks:g.forks_count,
      pushedAt:g.pushed_at,openIssues:g.open_issues_count,createdAt:g.created_at};
    const result=await fetch(endpoint,{method:"POST",headers:{...db,Prefer:"return=representation"},
      body:JSON.stringify({github_id:g.id,repo:g.full_name,meta})});
    if(result.status===423)return reply({status:"review"},202);
    if(!result.ok)return reply({},[409,429].includes(result.status)?result.status:503);
    return reply((await result.json())[0],201);
  }catch{return reply({},503);}
});
