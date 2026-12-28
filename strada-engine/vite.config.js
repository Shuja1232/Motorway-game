import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'

const root=dirname(fileURLToPath(import.meta.url))
const pakistan=process.env.STRADA_ROUTE==='pakistan'

export default defineConfig({
  resolve:{
    alias:pakistan?[
      {find:/\.\/route\.js$/,replacement:resolve(root,'src/route-pakistan.js')}
    ]:[]
  },
  build:pakistan?{
    outDir:'dist-pakistan',
    emptyOutDir:true,
    sourcemap:true
  }:undefined
})
