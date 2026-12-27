const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const root=path.resolve(__dirname,'../..');
const site=path.resolve(process.argv[2]||root);
fs.mkdirSync(site,{recursive:true});
(async()=>{
 for(const [file,name,width,quality] of [
  ['kai.webp','kai-sm.webp',576,87],['wei.webp','wei-sm.webp',576,87],['logo.jpg','mark.webp',208,89]
 ]){
   const source=path.join(root,file);
   const meta=await sharp(source).resize({width,withoutEnlargement:true}).webp({quality,alphaQuality:100,effort:6,smartSubsample:true}).toFile(path.join(site,name));
   console.log(name,meta.width,meta.channels,meta.size);
 }
})();
