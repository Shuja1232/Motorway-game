import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium} from 'playwright'

const origin='http://127.0.0.1:4173'
let stage='starting preview server'
let browser
let page
const pageErrors=[]
const consoleErrors=[]
const requestFailures=[]
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{
  cwd:process.cwd(),
  env:{...process.env,STRADA_ROUTE:'pakistan'},
  stdio:'ignore'
})
const hardStop=setTimeout(()=>{
  console.error('Pakistan browser smoke exceeded 240 seconds at:',stage)
  server.kill('SIGKILL')
  process.exit(1)
},240000)

try{
  console.log('Waiting for Pakistan Vite preview...')
  let ready=false
  for(let i=0;i<60;i++){
    try{
      const response=await fetch(origin)
      if(response.ok){ready=true;break}
    }catch{}
    await delay(500)
  }
  if(!ready)throw new Error('Vite Pakistan preview did not start')

  stage='launching Chromium'
  console.log('Preview server ready; launching software-WebGL Chromium...')
  browser=await chromium.launch({
    headless:true,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  })
  page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
  page.on('pageerror',error=>pageErrors.push(error.message))
  page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text())})
  page.on('requestfailed',request=>requestFailures.push({url:request.url(),error:request.failure()?.errorText}))

  stage='loading page'
  await page.goto(origin,{waitUntil:'domcontentloaded',timeout:30000})
  console.log('HTML loaded; waiting for Pakistan route title...')
  stage='checking Pakistan route title'
  await page.waitForFunction(()=>document.title.includes('Pakistan M-2'),undefined,{timeout:15000})

  stage='waiting for game-ready state'
  await page.waitForFunction(()=>{
    const message=document.getElementById('loadMessage')?.textContent||''
    const canvas=document.getElementById('world')
    return message.includes('Ready on Pakistan M-2')&&canvas&&canvas.width>0&&canvas.height>0
  },undefined,{timeout:90000})

  stage='checking rendered game state'
  const state=await page.evaluate(()=>{
    const canvas=document.getElementById('world')
    const photoNote=document.querySelector('.photoNote')
    return {
      title:document.title,
      routeLabel:document.querySelector('.routeName')?.textContent,
      readyMessage:document.getElementById('loadMessage')?.textContent,
      canvasWidth:canvas?.width||0,
      canvasHeight:canvas?.height||0,
      loadingPhotoNoteHidden:photoNote?.hidden===true&&getComputedStyle(photoNote).display==='none'
    }
  })
  if(state.routeLabel!=='Pakistan M-2')throw new Error('Pakistan route label was not applied')
  if(!state.loadingPhotoNoteHidden)throw new Error('Italian photo caption was not hidden')
  if(pageErrors.length)throw new Error('Browser runtime errors: '+pageErrors.join(' | '))

  stage='capturing browser screenshot'
  // The software-WebGL canvas can take longer than Playwright's default
  // 30-second screenshot timeout even after the game reports ready.
  await page.screenshot({path:'./pakistan-smoke.png',timeout:120000,animations:'disabled',caret:'hide'})
  console.log('Pakistan browser smoke test passed:',JSON.stringify(state))
}catch(error){
  let diagnostic=null
  if(page){
    try{diagnostic=await page.evaluate(()=>({title:document.title,routeLabel:document.querySelector('.routeName')?.textContent,loadMessage:document.getElementById('loadMessage')?.textContent,loaderHidden:document.getElementById('loader')?.hidden,canvas:document.getElementById('world')?{width:document.getElementById('world').width,height:document.getElementById('world').height}:null}))}catch{}
  }
  console.error('Pakistan browser smoke failed at',stage,error)
  console.error('Browser diagnostic:',JSON.stringify({diagnostic,pageErrors,consoleErrors:consoleErrors.slice(-20),requestFailures:requestFailures.slice(-20)}))
  throw error
}finally{
  clearTimeout(hardStop)
  if(browser)await Promise.race([browser.close(),delay(5000)])
  server.kill('SIGTERM')
}
