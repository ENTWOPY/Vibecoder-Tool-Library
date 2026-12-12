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
}
