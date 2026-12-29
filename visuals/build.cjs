// Both the offline viewer and Remotion compile the same source.
const {readFileSync:read,writeFileSync:write}=require('node:fs');
const es=require('esbuild'),{gzipSync,gunzipSync}=require('node:zlib');
process.chdir(__dirname);
// Expand the lossless source texture for Remotion before bundling.
const texture=gunzipSync(read('duet.f16.gz'));
if(texture.length!==1920*1080*8)throw Error('Unexpected RGBA16F texture size');
write('public/duet.f16',texture);
const bundle=extra=>es.buildSync({absWorkingDir:__dirname,entryPoints:['src/film.js'],bundle:true,
  write:false,loader:{'.glsl':'text'},target:'es2020',...extra}).outputFiles[0].text;
write('compiled.js',bundle({format:'esm'}));
const assets={};
for(const name of ['duet.f16','lines.png','cells.png']){
  assets[name]=gzipSync(read('public/'+name)).toString('base64');
}
const source=bundle({format:'iife',globalName:'Orbit'}).replace(/<\/script/gi,'<\\/script');
write('Studio.html',read('viewer.html','utf8').replace('/*BUILD*/',()=>source+'\nconst packed='+JSON.stringify(assets)+';'));
console.log('Built Studio.html and compiled.js');
