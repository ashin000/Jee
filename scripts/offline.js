import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

// The default build is static. Embed its resources so the demo can also open via file://.
const read = (path) => readFileSync(join('dist-offline', path), 'utf8')
const embed = (path, mime) =>
  'data:' + mime + ';base64,' + readFileSync(join('dist-offline', path)).toString('base64')
const html = read('index.html')
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, path) =>
      '<script type="module">' + read(path).replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, path) => {
    const css = read(path).replace(
      /url\(["']?([^()'"]+\.woff2)["']?\)/g,
      (_, file) => 'url(' + embed(join(dirname(path), file), 'font/woff2') + ')',
    )
    return '<style>' + css + '</style>'
  })
  .replace(
    /<link rel="icon" href="([^"]+)"/,
    (_, file) => '<link rel="icon" href="' + embed(file, 'image/svg+xml') + '"',
  )
if (/<(?:script|link)[^>]+(?:href|src)="\.\/assets\//.test(html) || !html.includes('data:font/woff2'))
  throw new Error('Build contains unresolved assets')
const licenses = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/manrope',
  '@fontsource-variable/inter',
]
  .map((name) => name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n\n')
mkdirSync('release', { recursive: true })
writeFileSync('release/JEEgen.html', html + '\n<!--\n' + licenses.replaceAll('--', '—') + '\n-->\n')
console.log('Offline demo ready in release/JEEgen.html')
