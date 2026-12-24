// Turn the Vite offline build into one double-clickable HTML file.
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const folder = resolve('offline')
const read = (name) => readFile(resolve(folder, name), 'utf8')
const html = await read('index.html')
const scriptTag = /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/
const styleTag = /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/
const js = await read(html.match(scriptTag)[1])
const css = await read(html.match(styleTag)[1])
const licenses = await read('THIRD-PARTY-NOTICES.txt')
const page = html
  .replace(
    scriptTag,
    () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(styleTag, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () => '<script type="text/plain" id="notices">' + licenses + '</script></body>',
  )
if (!page.includes('data:application/pdf') || page.includes('./assets/'))
  throw Error('Missing inline asset')
await writeFile(resolve(folder, 'Mohammed-Hussein.html'), page)
