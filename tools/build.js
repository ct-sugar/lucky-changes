'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=src=>fs.readFileSync(path.join(root,src),'utf8');
const legal=['LICENSE','skills/lucky-changes/scripts/vendor/LICENSE'].map(read).join('\n\n');
const page=read('index.html')
  .replaceAll('docs/mark.svg','data:image/svg+xml;base64,'+Buffer.from(read('docs/mark.svg')).toString('base64'))
  .replace('<meta charset="utf-8">',tag=>tag+'\n<!--\n'+legal+'\nAncient text source: https://www.gutenberg.org/ebooks/25501 (Winnie Zhou)\n-->\n')
  .replace('<link rel="stylesheet" href="web/style.css">',()=>'<style>'+read('web/style.css')+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>'+read(src).replace(/<\/script/gi,'<\\/script')+'</script>');
if (page.includes('<script src=') || page.includes('<link rel="stylesheet"')) throw Error('Unbundled resource');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
fs.writeFileSync(path.join(root,'dist','lucky-changes.html'),page,'utf8');
console.log('dist/lucky-changes.html');
