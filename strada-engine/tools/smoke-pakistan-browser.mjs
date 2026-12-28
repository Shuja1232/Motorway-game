import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium} from 'playwright'

const origin='http://127.0.0.1:4173'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{
  cwd:process.cwd(),
  env:{...process.env,STRADA_ROUTE:'pakistan'},
  stdio:'ignore'
})
let browser
try{
  let ready=false
  for(let i=0;i<60;i++){
    try{
      const response=await fetch(origin)
      if(response.ok){ready=true;break}
    }catch{}
    await delay(500)
  }
  if(!ready)throw new Error('Vite Pakistan preview did not start')

  browser=await chromium.launch({
    headless:true,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  })
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
  const pageErrors=[]
  page.on('pageerror',error=>pageErrors.push(error.message))
  await page.goto(origin,{waitUntil:'domcontentloaded',timeout:60000})
  await page.waitForFunction(()=>document.title.includes('Pakistan M-2'),undefined,{timeout:15000})
  await page.waitForFunction(()=>{
    const message=document.getElementById('loadMessage')?.textContent||''
    const canvas=document.getElementById('world')
    return message.includes('Ready on Pakistan M-2')&&canvas&&canvas.width>0&&canvas.height>0
  },undefined,{timeout:120000})
  const state=await page.evaluate(()=>{
    const canvas=document.getElementById('world')
    return {
      title:document.title,
      routeLabel:document.querySelector('.routeName')?.textContent,
      readyMessage:document.getElementById('loadMessage')?.textContent,
      canvasWidth:canvas?.width||0,
      canvasHeight:canvas?.height||0,
      loadingPhotoNoteHidden:document.querySelector('.photoNote')?.hidden===true&&getComputedStyle(document.querySelector('.photoNote')).display==='none'
    }
  })
  if(state.routeLabel!=='Pakistan M-2')throw new Error('Pakistan route label was not applied')
  if(!state.loadingPhotoNoteHidden)throw new Error('Italian photo caption was not hidden')
  if(pageErrors.length)throw new Error('Browser runtime errors: '+pageErrors.join(' | '))
  console.log('Pakistan browser smoke test passed:',JSON.stringify(state))
  await page.screenshot({path:'./pakistan-smoke.png'})
}finally{
  if(browser)await browser.close()
  server.kill('SIGTERM')
}
