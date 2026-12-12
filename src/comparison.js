const byIndex=id=>DATA.find(r=>r.index===Number(id));
const compareCategories=[...new Set(DATA.map(r=>r.category))].sort();
for(const cat of compareCategories){const opt=document.createElement('option');opt.value=cat;opt.textContent=cat;$('signalCategory').append(opt);}
function updateCompareControls(){
 $('compareCount').textContent=compared.length;
 $('trayCount').textContent=compared.length;
 $('trayNames').textContent='· '+compared.map(id=>byIndex(id).canonical.split('/')[1]).join(', ');
 $('compareTray').hidden=!compared.length||!$('compare').hidden;
 document.querySelectorAll('[data-compare]').forEach(b=>{const r=byIndex(b.dataset.compare),selected=compared.includes(r.index);b.textContent=selected?'Added':'Compare';b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-label',(selected?'Remove ':'Compare ')+r.canonical.split('/')[1]);});
}
function selectComparison(ids){compared=[...new Set(ids.map(Number))].filter(id=>byIndex(id)).slice(0,3);updateCompareControls();renderComparison();}
function toggleCompare(id){id=Number(id);if(compared.includes(id)){compared=compared.filter(x=>x!==id);}else{if(compared.length===3){toast('Compare up to three tools. Remove one to add another.');return;}compared.push(id);}updateCompareControls();if(!$('compare').hidden)renderComparison();}
function comparisonOptions(selected){return '<option value="">Choose a repository…</option>'+compareCategories.map(cat=>'<optgroup label="'+esc(cat)+'">'+DATA.filter(r=>r.category===cat).sort((a,b)=>a.canonical.localeCompare(b.canonical)).map(r=>`<option value="${r.index}" ${r.index===selected?'selected':''} ${compared.includes(r.index)&&r.index!==selected?'disabled':''}>${esc(r.canonical)}</option>`).join('')+'</optgroup>').join('');}
function renderComparison(){
 $('comparePickers').innerHTML=Array.from({length:3},(_,i)=>`<div class="compare-slot"><label for="compareSelect${i}">Repository ${i+1}</label><select id="compareSelect${i}" data-compare-slot="${i}">${comparisonOptions(compared[i])}</select></div>`).join('');
 const selected=compared.map(byIndex),first=selected[0];
 const suggestions=first?DATA.filter(r=>r.category===first.category&&!compared.includes(r.index)).sort((a,b)=>rank(b)-rank(a)).slice(0,8):[];
 $('suggestedPeers').innerHTML=suggestions.length?`<p>Also in ${esc(first.category)}. Check each tool's role before treating it as a substitute.</p>${suggestions.map(r=>`<button class="peer" data-compare="${r.index}" aria-pressed="false" aria-label="Compare ${esc(r.canonical.split('/')[1])}">${esc(r.canonical.split('/')[1])}</button>`).join('')}`:'';
 if(!selected.length){$('comparisonContent').innerHTML='<div class="empty"><h3>Choose tools to compare</h3><p>Use a task above, select a repository, or choose Compare from any library entry.</p></div>';return;}
 const shared=selected.length>1?selected[0].tags.filter(t=>selected.slice(1).every(r=>r.tags.includes(t))):[];
 const categoryCount=new Set(selected.map(r=>r.category)).size;
 const note=selected.length<2?'Add a second tool to compare its role and tradeoffs.':categoryCount===1?'These tools share a category. Read the purpose and adoption notes to decide whether they are alternatives or complementary parts.':'These tools span different categories. They may complement one another; comparing them does not make them direct alternatives.';
 const row=(label,fn)=>`<tr><th scope="row">${label}</th>${selected.map(r=>`<td><span class="comparison-repo-name" aria-hidden="true">${esc(r.canonical)}</span><div>${fn(r)}</div></td>`).join('')}</tr>`;
 const section=label=>`<tr class="group-row" id="compare-${label.startsWith('Purpose')?'fit':label.startsWith('GitHub')?'github':'security'}"><th colspan="${selected.length+1}">${label}</th></tr>`;
 const metric=(n,note)=>`<span class="metric">${number(n)}</span><span class="metric-note">${note}</span>`;
 $('comparisonContent').innerHTML=`<div class="comparison-note">${esc(note)}${shared.length?'<br><strong>Shared project tags:</strong> '+esc(shared.join(', ')):''}</div><nav class="comparison-jumps" aria-label="Comparison sections"><a href="#compare-fit">Purpose & fit</a><a href="#compare-github">GitHub signals</a><a href="#compare-security">Security evidence</a></nav><div class="table-scroll" tabindex="0" role="region" aria-label="Repository comparison table"><table class="compare-table"><thead><tr><th scope="col">Comparison</th>${selected.map(r=>`<th scope="col"><h3>${link(r.url,r.canonical.split('/')[1])}</h3><span class="meta">${esc(r.canonical.split('/')[0])}</span><p><button class="peer" data-repo="${r.index}">Full entry</button><button class="peer" data-remove-compare="${r.index}" aria-label="Remove ${esc(r.canonical.split('/')[1])} from comparison">Remove</button></p></th>`).join('')}</tr></thead><tbody>`+
 section('Purpose & fit')+
 row('What it does',r=>esc(r.purpose))+
 row('Category / type',r=>esc(r.category)+'<br><span class="meta">'+esc(r.type)+'</span>')+
 ['Automation','Data pipelines','Software with agents'].map((label,i)=>row(label,r=>`<span class="rank p${r.priorities[i]}">${NAMES[r.priorities[i]]}</span>`)).join('')+
 row('Adoption judgment',r=>esc(r.note))+
 row('Overlap / alternatives',r=>esc(r.overlap))+
 section('GitHub popularity & maintenance')+
 row('Stars',r=>metric(r.github?.stars,'Interest, not a quality or safety rating'))+
 row('Forks',r=>metric(r.github?.forks,'Repository copies, not confirmed active users'))+
 row('Last push',r=>date(r.github?.pushedAt)+'<span class="metric-note">Not a release date</span>')+
 row('Archive status',r=>r.github?.disabled?'Disabled on GitHub':r.github?.archived===true?'Archived':r.github?.archived===false?'Not archived':'Unverified')+
 row('Open issues + PRs',r=>number(r.github?.openIssues)+'<span class="metric-note">Combined API count; not a reliability score</span>')+
 row('License metadata',r=>esc(r.github?.license||r.license)+'<span class="metric-note">Check actual terms and distribution licenses</span>')+
 row('GitHub source',r=>r.github?.source?link(r.github.source,'Repository metadata')+'<br><span class="meta">Checked '+esc(r.github.checked)+'</span>':'Unverified')+
 section('Security & verification evidence')+
 row('Security review',r=>securityBadge(r)+'<span class="metric-note">'+(r.securityChecked?'Screened '+esc(r.securityChecked):'No security screen completed')+'</span>')+
 row('Security / permissions',r=>esc(r.securityNote))+
 row('Security sources',r=>r.securitySources.length?'<ul class="sources">'+r.securitySources.map(s=>'<li>'+link(s.url,s.label)+'</li>').join('')+'</ul>':'Not screened; no safety conclusion')+
 row('Documentation evidence',r=>esc(r.verification)+'<br><span class="meta">Checked '+esc(r.checked)+'</span>')+
 row('Runtime testing',()=> 'Not tested in your environment')+
 '</tbody></table></div><p class="meta">Fit priorities are this library’s judgments for your project types. GitHub does not endorse them. No combined trust score is calculated. Dates distinguish metadata refreshes from documentation and security research.</p>';
}
function renderSignals(){
 const terms=$('signalSearch').value.toLowerCase().trim().split(/\s+/).filter(Boolean),cat=$('signalCategory').value,sort=$('signalSort').value;
 const rs=DATA.filter(r=>(!cat||r.category===cat)&&terms.every(t=>[r.canonical,r.purpose,r.category,r.securityStatus].join(' ').toLowerCase().includes(t)));
 rs.sort((a,b)=>sort==='name'?a.canonical.localeCompare(b.canonical):sort==='recent'?(b.github?.pushedAt||'').localeCompare(a.github?.pushedAt||''):((b.github?.[sort]??-1)-(a.github?.[sort]??-1)||a.canonical.localeCompare(b.canonical)));
 $('signalCount').textContent=rs.length+' of '+DATA.length+' repositories · metadata snapshots: 10–11 Dec 2026';
 $('signalRows').innerHTML=rs.length?rs.map(r=>`<tr><th scope="row"><button class="signal-repo" data-repo="${r.index}">${esc(r.canonical)}</button><span class="meta">${esc(r.category)}</span></th><td class="numeric">${number(r.github?.stars)}</td><td class="numeric">${number(r.github?.forks)}</td><td>${date(r.github?.pushedAt)}<span class="meta">${r.github?.disabled?'Disabled':r.github?.archived?'Archived':r.github?.archived===false?'Not archived':'Unverified'}</span></td><td>${securityBadge(r)}<span class="meta">${r.securityChecked?esc(r.securityChecked):'No screen completed'}</span></td><td><button class="compare-button" data-compare="${r.index}" aria-pressed="${compared.includes(r.index)}" aria-label="Compare ${esc(r.canonical.split('/')[1])}">${compared.includes(r.index)?'Added':'Compare'}</button></td></tr>`).join(''):'<tr><td colspan="6">No matching repositories. Try a different category or search.</td></tr>';
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.compare!==undefined)toggleCompare(b.dataset.compare);
 if(b.dataset.removeCompare!==undefined)toggleCompare(b.dataset.removeCompare);
 if(b.dataset.preset){selectComparison(b.dataset.preset.split(','));showPanel('compare');}
 if(b.dataset.compareRelated!==undefined){const r=byIndex(b.dataset.compareRelated);selectComparison([r.index,...DATA.filter(x=>x.category===r.category&&x.index!==r.index).sort((a,b)=>rank(b)-rank(a)).slice(0,2).map(x=>x.index)]);showPanel('compare');window.scrollTo({top:0,behavior:'auto'});}
 if(b.dataset.compareCategory){selectComparison(DATA.filter(r=>r.category===b.dataset.compareCategory).sort((a,b)=>rank(b)-rank(a)).slice(0,3).map(r=>r.index));showPanel('compare');window.scrollTo({top:0,behavior:'auto'});}
});
$('comparePickers').addEventListener('change',e=>{const s=e.target;if(s.dataset.compareSlot===undefined)return;const idx=Number(s.dataset.compareSlot),next=compared.slice();if(s.value==='')next.splice(idx,1);else next[idx]=Number(s.value);selectComparison(next.filter(x=>x!==undefined));const focusTarget=$('compareSelect'+idx);if(focusTarget)focusTarget.focus();});
$('viewCompare').onclick=()=>{showPanel('compare');window.scrollTo({top:0,behavior:'auto'});$('compareSelect0').focus({preventScroll:true});};
$('clearCompare').onclick=()=>{selectComparison([]);};
for(const id of ['signalSearch','signalCategory','signalSort'])$(id).addEventListener(id==='signalSearch'?'input':'change',renderSignals);
renderComparison();renderSignals();
