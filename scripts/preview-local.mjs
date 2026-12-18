import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'

// One local HTML entry, using the adjacent public folder for all large media.
const result = await build({base:'./',build:{write:false,copyPublicDir:false}})
const output = result.output
const script = output.find(file => file.isEntry).code
const style = output.filter(file => file.fileName.endsWith('.css')).map(file=>file.source).join('\n')
const template = await readFile('index.html','utf8')
const html = template.replace(/<script type="module"[^>]+><\/script>/,
  () => '<style>'+style+'</style><script type="module">'+script.replaceAll('</script','<\\/script')+'</script>')
await writeFile('Mikey-Portfolio.html',html)
