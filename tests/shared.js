async page=>{
 const api='**/functions/v1/library',search='https://api.github.com/search/repositories?*';
 const entry={repo:'sample/test-repo',github_id:123456,meta:{screen:'limited-v1',fileCount:1,revision:'a'.repeat(40),description:'<img src=x> example',stars:5,forks:1},added_at:'2026-12-12T00:00:00Z'};
 let added=false,hold=true;
 await page.route(api,route=>{
   if(route.request().method()==='POST'){
     if(route.request().postDataJSON().repo!==entry.repo)throw Error('Wrong submission');
     if(hold)return route.fulfill({status:202,json:{status:'review'}});
     added=true;
     return route.fulfill({status:201,json:entry});
   }
   return route.fulfill({json:added?[entry]:[]});
 });
 await page.route(search,route=>route.fulfill({json:{items:[{full_name:entry.repo,created_at:entry.added_at,stargazers_count:5}]}}));
 try{
   await page.reload();
   await page.locator('#tab-scan').click();
   await page.locator('#scanSubmit').click();
   await page.evaluate(()=>window.confirm=()=>false);
   const add=page.locator('#scanRows button');
   await add.click();
   if(added)throw Error('Cancelled submission published');
   await page.evaluate(()=>window.confirm=()=>true);
   await add.click();
   await page.getByText('Pending manual review').waitFor({timeout:5000});
   if(added||await page.locator('#repo-124456').count())throw Error('Held entry leaked');
   hold=false;
   await page.locator('#scanSubmit').click();
   await add.click();
   await page.getByText('View in library',{exact:true}).click({timeout:5000});
   if(await page.locator('#results .repo').count()!==1||await page.locator('#results img').count())throw Error('Rendering');
   await page.reload();
   await page.locator('#repo-124456').waitFor({state:'attached',timeout:5000});
   await page.locator('#origin').selectOption('shared');
   if(await page.locator('#results .repo').count()!==1)throw Error('Community filter');
   await page.locator('#tab-scan').click();
   await page.locator('#scanSubmit').click();
   await page.waitForFunction(()=>document.querySelector('#scanStatus').textContent.includes('No new'),null,{timeout:5000});
   return 'Cancel, publish, filter, reload and deduplicate passed';
 }finally{
   await page.unroute(api);
   await page.unroute(search);
   await page.reload();
 }
}
