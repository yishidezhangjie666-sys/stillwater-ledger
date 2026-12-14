import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve, extname, sep} from 'node:path'
const root = resolve(import.meta.dirname,'game')
const port = Number(process.argv[process.argv.indexOf('--port')+1]) || 8080
const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css'}
createServer(async (req,res)=>{
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file = resolve(root,'.'+(path==='/'?'/index.html':path))
    if (!file.startsWith(root+sep)) throw Error()
    const data = await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]+'; charset=utf-8','Cache-Control':'no-store'}).end(data)
  } catch { res.writeHead(404).end() }
}).listen(port,'127.0.0.1',()=>console.log('Stillwater Ledger on port',port))
