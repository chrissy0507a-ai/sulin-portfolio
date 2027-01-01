// Generate a download-only HTML preview. Videos and archive pages use the unchanged public website.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const live='https://chrissy0507a-ai.github.io/sulin-portfolio/';
function generate(where){
  let html=read('index.html').replace('data-source="../"','data-source="'+live+'"')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>'+read(name)+'</style>')
    .replace(/<script src="([^"]+)" defer><\/script>/g,'')
    .replaceAll('src="../assets/','src="'+live+'assets/');
  const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.resolve(root,name)).toString('base64');
  const resources={};
  for(const n of ['assets/images/page20_img01.jpeg','assets/images/field-02.png','assets/brand/judydoll-logo.png','assets/brand/jinhan-fair-logo.png','assets/studio/creative-studio.png','assets/studio/creative-studio-night.png', ...['v08','v09','v10','v11','throws'].map(n=>'assets/posters/'+n+'.jpg'),'assets/documents/su-lin-resume-zh.pdf']){
    resources[n]=data('../'+n,n.endsWith('pdf')?'application/pdf':n.endsWith('png')?'image/png':'image/jpeg');
  }
  html=html.replace('src="portrait.jpg"','src="'+data('portrait.jpg','image/jpeg')+'"');
  let js=read('portfolio.js').replace('const file=path=>base+path;','const file=path=>Object.hasOwn(assets,path)?assets[path]:base+path;')
    .replace('href="Lin-Su-CV-EN.pdf"', 'href="'+data('Lin-Su-CV-EN.pdf','application/pdf')+'"');
  const prelude='const assets='+JSON.stringify(resources)+';\ndocument.querySelectorAll(".prints img").forEach(img=>{const url=img.dataset.asset;if(url) img.src=assets[url]});\n';
  html=html.replaceAll('src="'+live+'assets/','data-asset="assets/')
    .replace('</body>',()=>'<script>'+prelude+read('content.js')+'\n'+js+'</script></body>');
  fs.mkdirSync(path.dirname(where),{recursive:true});
  fs.writeFileSync(where,html);
}
if(require.main===module)generate(path.join(__dirname,'results','Lin-Su-V2.html'));
module.exports=generate;
