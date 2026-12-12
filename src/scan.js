{
 const form=$('scanForm'), query=$('scanQuery'), status=$('scanStatus'), rows=$('scanRows');
 const known=new Set(DATA.flatMap(r=>[r.id.toLowerCase(),r.canonical.toLowerCase()]));
 form.querySelectorAll('[data-query]').forEach(button=>button.onclick=()=>{
   query.value=button.dataset.query;
   query.focus();
 });
 form.addEventListener('submit',async event=>{
   event.preventDefault();
   const term=query.value.trim();
   if(!term || $('scanSubmit').disabled)return;
   const since=new Date(Date.now()-Number($('scanDays').value)*86400000).toISOString().slice(0,10);
   const params=new URLSearchParams({
     q:term+' created:>='+since+' archived:false fork:false',
     sort:$('scanOrder').value,order:'desc',per_page:'50'
   });
   const controls=Array.from(form.elements);
   controls.forEach(c=>c.disabled=true);
   rows.replaceChildren();
   status.textContent='Searching GitHub…';
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),15000);
   try{
     const response=await fetch('https://api.github.com/search/repositories?'+params,{
       credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal
     });
     if(!response.ok){
       status.textContent=[403,429].includes(response.status)?'GitHub limited this search. Try again later.':
         response.status===422?'Try simpler keywords.':'GitHub is unavailable. Try again later.';
       return;
     }
     const data=await response.json(), seen=new Set(known);
     for(const repo of data.items){
       const name=repo.full_name;
       if(typeof name!=='string'||!/^[\w.-]+\/[\w.-]+$/.test(name)||name.split('/').some(part=>/^\.+$/.test(part))||
          repo.archived||repo.fork||seen.has(name.toLowerCase()))continue;
       seen.add(name.toLowerCase());
       const item=document.createElement('article');
       item.innerHTML='<h3>'+link('https://github.com/'+name,name)+'</h3><p></p><p class="meta"></p>';
       item.querySelector('p').textContent=repo.description||'No description';
       item.querySelector('.meta').textContent=[
         Number(repo.stargazers_count).toLocaleString()+' stars',repo.language,
         'Created '+repo.created_at.slice(0,10),'Unreviewed'
       ].filter(Boolean).join(' · ');
       const add=document.createElement('button');
       add.type='button';
       add.textContent='Add to library';
       add.onclick=()=>publish(name,add);
       item.append(add);
       rows.append(item);
     }
     const count=rows.childElementCount;
     status.textContent=(count?count+' outside the library':'No new matches')+' · '+data.items.length+' checked for “'+term+'”'+(data.incomplete_results?' · Partial results':'');
   }catch(error){
     rows.replaceChildren();
     status.textContent=controller.signal.aborted?'Search timed out. Try again.':'Couldn’t reach GitHub. Check your connection and retry.';
   }finally{
     clearTimeout(timer);
     controls.forEach(c=>c.disabled=false);
   }
 });
 const endpoint='https://eugqerulxihycwidqypp.supabase.co/functions/v1/library';
 const category='Community additions';
 function include(entry){
   const {repo,meta,added_at,github_id}=entry;
   if(meta?.screen!=='limited-v1'||!/^[a-f0-9]{40}$/.test(meta.revision)||typeof repo!=='string'||!/^[a-z0-9-]+\/[\w.-]+$/i.test(repo)||!Number.isSafeInteger(github_id)||known.has(repo.toLowerCase()))return;
   const addedOn=added_at.slice(0,10);
   const source='https://api.github.com/repos/'+repo;
   const record={
     index:1000+github_id,id:repo.toLowerCase(),canonical:repo,url:'https://github.com/'+repo,
     community:true,category,type:'Unclassified',priorities:[-1,-1,-1],tags:['Community'],
     purpose:meta.description||'No description',note:'Unreviewed GitHub submission.',overlap:'Not assessed',
     verification:'Metadata only',maintenance:'Maintenance unverified',license:meta.license||'Unverified',
     language:meta.language||'Unverified',lastPush:meta.pushedAt,metadata:source,checked:'Not reviewed',
     securityStatus:'Limited screen',securityChecked:addedOn,
     securityNote:'Automated text checks covered '+meta.fileCount+' files. No safety guarantee. Review before use.',
     screenedRevision:meta.revision,
     securitySources:[{url:'https://github.com/'+repo+'/tree/'+meta.revision,label:'Screened revision'}],extra:[],links:[],occurrences:0,origin:'Added '+addedOn,addedOn,
     github:{...meta,source,checked:addedOn,archived:false}
   };
   DATA.push(record);
   known.add(record.id);
   if(!compareCategories.includes(category)){
     compareCategories.push(category);
     for(const [id,value] of [['category',category],['signalCategory',category],['tag','Community'],['kind',record.type]]){
       $(id).add(new Option(value,value));
     }
   }
   return record;
 }
 function updateLibrary(){
   refreshAdditions();
   render();
   if(!$('signals').hidden)renderSignals();
   if(!$('compare').hidden)renderComparison();
 }
 async function loadShared(){
   try{
     const res=await fetch(endpoint,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
     if(!res.ok)throw Error();
     const entries=await res.json();
     if(entries.map(include).some(Boolean))updateLibrary();
     $('sharedStatus').textContent='';
     return true;
   }catch{
     $('sharedStatus').textContent='Community updates unavailable. Refresh to retry.';
     return false;
   }
 }
 async function publish(name,button){
   if(!confirm('Screen '+name+' for public listing? Flagged submissions go to manual review.'))return;
   button.disabled=true;
   button.textContent='Screening…';
   try{
     const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
       credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(26000),
       body:JSON.stringify({repo:name})});
     if(res.status===202){
       button.textContent='Pending manual review';
       toast('Held for review. Nothing was published.');
       return;
     }
     if(res.status===409)await loadShared();
     else if(res.ok){include(await res.json());updateLibrary();}
     else throw Error(res.status);
     const record=DATA.find(r=>[r.id.toLowerCase(),r.canonical.toLowerCase()].includes(name.toLowerCase()));
     button.textContent=record?'View in library':'Already in library';
     button.disabled=!record;
     button.onclick=()=>openRepo(record.index);
     toast(res.status===409?'Already in library':'Added to the public library');
   }catch(error){
     button.disabled=false;
     button.textContent='Retry add';
     toast(error.message==='429'?'Submission limit reached. Try later.':['404','422'].includes(error.message)?'Repository unavailable or ineligible.':'Could not add. Check your connection.');
   }
 }
 loadShared();
}
