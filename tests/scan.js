async page=>{
 await page.reload();
 let calls=0;
 const route='https://api.github.com/search/repositories?*';
 await page.route(route,async request=>{
   calls++;
   const url=request.request().url();
   if(!url.includes('data+pipeline')||!url.includes('sort=updated'))throw Error('Search controls');
   const repo={full_name:'test/example',created_at:'2026-12-11',description:'<img src=x onerror=alert(1)>',stargazers_count:18};
   if(calls===2)return request.fulfill({status:429});
   if(calls===3)return request.abort();
   return request.fulfill({json:{items:calls===4?[]:[repo,...['TEST/example','Graphify-Labs/graphify','safishamsi/graphify','../bad'].map(full_name=>({...repo,full_name})),{...repo,full_name:'test/fork',fork:true}]}});
 });
 try{
   await page.locator('#tab-scan').click();
   await page.locator('[data-query="data pipeline"]').click();
   await page.locator('#scanOrder').selectOption('updated');
   if(calls)throw Error('Unrequested search');
   for(const expected of ['1 outside','limited','connection','No new']){
     await page.locator('#scanSubmit').click();
     await page.waitForFunction(()=>!document.querySelector('#scanSubmit').disabled);
     if(!(await page.locator('#scanStatus').innerText()).includes(expected))throw Error(expected);
     if(calls===1){
       if(await page.locator('#scanRows article').count()!==1||await page.locator('#scanRows img').count())throw Error('Filtering or markup');
       for(const width of [320,390,800,1440]){
         await page.setViewportSize({width,height:900});
         await page.locator('#themeToggle').click();
         if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Overflow');
       }
     }
   }
   return 'Scan checks passed';
 }finally{await page.unroute(route);}
}
