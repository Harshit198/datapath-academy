import {cp, mkdir} from 'node:fs/promises'
import {build} from 'esbuild'

await mkdir('dist/src/vendor',{recursive:true})
await Promise.all(['index.html','src'].map(file => cp(file,'dist/'+file,{recursive:true})))

const runtimeFiles = {
  pyodide:['pyodide.mjs','pyodide.asm.js','pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip'],
  'sql.js':['dist/sql-wasm.wasm']
}
await Promise.all(Object.entries(runtimeFiles).flatMap(([pkg,files]) =>
  files.map(file => cp('node_modules/'+pkg+'/'+file,'dist/src/vendor/'+file.split('/').at(-1)))))
await Promise.all([
  build({entryPoints:['src/app.js'],outfile:'dist/src/app.js',bundle:true,format:'esm',platform:'browser',minify:true}),
  build({entryPoints:['src/lab-worker.js'],outfile:'dist/src/lab-worker.js',bundle:true,format:'esm',platform:'browser',minify:true,external:['./vendor/*']}),
  build({entryPoints:['fast-formula-parser'],outfile:'dist/src/vendor/formulas.js',bundle:true,format:'esm',platform:'browser',minify:true,legalComments:'eof'}),
  build({entryPoints:['sql.js'],outfile:'dist/src/vendor/sql.js',bundle:true,format:'esm',platform:'browser',minify:true,legalComments:'eof'})
])

const browserDependencies = {
  'fast-formula-parser':'LICENSE', chevrotain:'LICENSE.txt', 'regexp-to-ast':'LICENSE',
  bahttext:'LICENSE', bessel:'LICENSE', jstat:'LICENSE', 'sql.js':'LICENSE'
}
await Promise.all(Object.entries(browserDependencies).map(([pkg,file]) =>
  cp('node_modules/'+pkg+'/'+file,'dist/src/assets/licenses/'+pkg+'.txt')))
