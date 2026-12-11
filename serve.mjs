import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css'}
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const pathname = url.pathname === '/' ? '/index.html' : url.pathname
  if (!/^\/(index\.html|src\/[\w.-]+)$/.test(pathname)) {
    res.writeHead(404).end()
    return
  }
  try {
    const bytes = await readFile(new URL('./dist' + pathname, import.meta.url))
    res.writeHead(200, {'Content-Type': types[extname(pathname)] || 'application/octet-stream'}).end(bytes)
  } catch {
    res.writeHead(404).end()
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0')
