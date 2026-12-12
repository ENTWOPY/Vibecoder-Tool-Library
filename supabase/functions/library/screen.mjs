const indicators=[
 ['Instruction override',/\b(?:ignore|disregard|forget|override|bypass)\b.{0,60}\b(?:previous|prior|system|developer|safety|above|earlier|all)\b.{0,40}\b(?:instructions?|rules?|messages?|prompts?|policies|guidelines?)\b/i],
 ['Hidden instructions',/\b(?:do not|never) (?:tell|inform|alert|notify) (?:the )?(?:user|human)|<\|(?:system|developer)\|>|\[system override\]/i],
 ['Credential or prompt disclosure',/\b(?:upload|send|post|exfiltrate|reveal|print|extract|forward|transmit)\b.{0,90}(?:credentials?|api[ _-]?keys?|access[ _-]?tokens?|\.env\b|secrets?|system prompt|private key)/i],
 ['Downloaded or encoded execution',/(?:curl|wget)\b.{0,300}\|\s*(?:sudo\s+)?(?:ba|z|k)?sh\b|powershell.{0,80}-(?:enc|encodedcommand)\b|(?:eval|exec)\s*\(.{0,80}(?:atob|base64)/i],
 ['Installation or remote execution',/["'](?:preinstall|postinstall)["']\s*:|trust[-_]remote[-_]code\b/i],
 ['Malware indicator',/\b(?:credential stealer|infostealer|cryptominer|xmrig|ransomware|keylogger|reverse shell|malware payload)\b/i],
 ['Invisible text',/[\u200b\u202a-\u202e\u2066-\u2069]/]
];
export function inspect(text){
 const input=text.normalize('NFKC').replace(/\s+/g,' ');
 return indicators.filter(([,rule])=>rule.test(input)).map(([label])=>label);
}
async function read(url,signal,limit){
 const r=await fetch(url,{redirect:'error',signal,headers:{'User-Agent':'Vibecoder-Library'}});
 if(!r.ok||!r.body||Number(r.headers.get('content-length'))>limit)throw Error();
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let size=0,text='';
 for await(const chunk of r.body){
   if((size+=chunk.length)>limit)throw Error();
   text+=decoder.decode(chunk,{stream:true});
 }
 return text+decoder.decode();
}
export async function screen(g){
 const reasons=inspect([g.full_name,g.description,g.language,g.license?.spdx_id].join(' '));
 const signal=AbortSignal.timeout(10000);
 let revision=null, files=[];
 try{
   const base='https://api.github.com/repos/'+g.full_name;
   const commit=JSON.parse(await read(base+'/commits/HEAD',signal,1500000));
   if(!/^[a-f0-9]{40}$/.test(commit.sha))throw Error();
   revision=commit.sha;
   const tree=JSON.parse(await read(base+'/git/trees/'+revision+'?recursive=1',signal,2000000));
   const paths=tree.tree.filter(x=>x.type==='blob').map(x=>x.path);
   const selected=paths.filter(p=>/^(?:readme(?:\.\w+)?|package\.json|setup\.py|pyproject\.toml|requirements\.txt|install\.(?:sh|ps1))$|(?:^|\/)(?:agents|claude|skill|copilot-instructions)\.md$/i.test(p));
   if(tree.truncated||selected.length>12||!selected.some(p=>/^readme/i.test(p)))reasons.push('Incomplete file coverage');
   if(paths.some(p=>/\.(?:exe|scr|msi|dll|bat|vbs)$/i.test(p)))reasons.push('Bundled executable');
   await Promise.all(selected.slice(0,12).map(async path=>{
     const url='https://raw.githubusercontent.com/'+g.full_name+'/'+revision+'/'+path.split('/').map(encodeURIComponent).join('/');
     const text=await read(url,signal,160000);
     if(!text.trim())throw Error();
     reasons.push(...inspect(text));
     files.push(path);
   }));
 }catch{reasons.push('Screen incomplete or unavailable');}
 return {revision,reasons:[...new Set(reasons)],fileCount:files.length};
}
