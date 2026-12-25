// Optional high-resolution political series. Use a worker so parsing does not block the map.
function clioReader(){
 async function unpack(blob){
  const bytes=new Uint8Array(await blob.slice(-65557).arrayBuffer()),v=new DataView(bytes.buffer)
  let i=bytes.length-22
  while(i>=0&&v.getUint32(i,true)!==0x06054b50)i--
  if(i<0)return blob.stream()
  let start=v.getUint32(i+16,true),size=v.getUint32(i+12,true)
  let dir=new DataView(await blob.slice(start,start+size).arrayBuffer())
  for(let j=0;j+46<=size;){
   const n=dir.getUint16(j+28,true),path=new TextDecoder().decode(new Uint8Array(dir.buffer,j+46,n))
   if(!path.includes('__MACOSX')&&/cliopatria\.geojson$/i.test(path)){
    let p=dir.getUint32(j+42,true),header=new DataView(await blob.slice(p,p+30).arrayBuffer())
    p+=30+header.getUint16(26,true)+header.getUint16(28,true)
    let input=blob.slice(p,p+dir.getUint32(j+20,true)).stream()
    return dir.getUint16(j+10,true)===0?input:input.pipeThrough(new DecompressionStream('deflate-raw'))
   }
   j+=46+n+dir.getUint16(j+30,true)+dir.getUint16(j+32,true)
  }
  throw Error('No cliopatria.geojson found inside this archive.')
 }
 function ring(points){
  const flat=[]
  let a,b
  for(const [x,y] of points){
   let u=Math.round(x*100),v=Math.round(y*100)
   if(flat.length>=6&&Math.abs(u-a)+Math.abs(v-b)<6)continue
   flat.push(u,v);a=u;b=v
  }
  return Int16Array.from(flat)
 }
 self.onmessage=async e=>{
  try{
   let blob=e.data
   if(!blob){
    const r=await fetch('https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/main/cliopatria.geojson.zip')
    if(!r.ok)throw Error('Download failed.')
    blob=await r.blob()
   }
   postMessage('Reading boundaries…')
   let stream=(await unpack(blob)).pipeThrough(new TextDecoderStream()),reader=stream.getReader()
   let rows=[],inFeatures=false,depth=0,str=false,escape=false,chunk='',bytes=0
   for(;;){
    let {value:s,done}=await reader.read()
    if(done)break
    bytes+=s.length
    if(bytes>600000000)throw Error('File exceeds the import limit.')
    if(!inFeatures){
     chunk+=s
     let match=/"features"\s*:\s*\[/.exec(chunk)
     if(!match){if(chunk.length>100000)throw Error('Expected a GeoJSON feature collection.');continue}
     s=chunk.slice(match.index+match[0].length);inFeatures=true;chunk=''
    }
    let start=0
    for(let i=0;i<s.length;i++){
     let c=s[i]
     if(escape){escape=false;continue}
     if(str&&c==='\\'){escape=true;continue}
     if(c==='"'){str=!str;continue}
     if(str)continue
     if(c==='{'){if(!depth)start=i;depth++}
     if(c==='}'&&depth&&!--depth){
      let f=JSON.parse(chunk+s.slice(start,i+1));chunk=''
      let p=f.properties,g=f.geometry
      if(!p||!g||!p.Name||!Number.isInteger(+p.FromYear)||!Number.isInteger(+p.ToYear))continue
      let polys=g.type==='MultiPolygon'?g.coordinates:g.type==='Polygon'?[g.coordinates]:[]
      if(polys.length)rows.push([String(p.Name),+p.FromYear,+p.ToYear,String(p.Type||''),polys.map(poly=>poly.map(ring))])
      if(rows.length%1000===0)postMessage('Read '+rows.length.toLocaleString()+' records…')
     }
    }
    if(depth)chunk+=s.slice(start)
   }
   if(!rows.length||depth)throw Error('No complete Cliopatria records found.')
   postMessage({rows,blob})
  }catch(error){postMessage({error:error.message})}
 }
}
function loadClio(file,progress){
 return new Promise((resolve,reject)=>{
  let url=URL.createObjectURL(new Blob(['('+clioReader.toString()+')()'],{type:'text/javascript'}))
  let worker=new Worker(url)
  function finish(){URL.revokeObjectURL(url);worker.terminate()}
  worker.onmessage=e=>{
   if(typeof e.data==='string'){progress(e.data);return}
   finish()
   if(e.data.error)reject(Error(e.data.error));else resolve(e.data)
  }
  worker.onerror=()=>{finish();reject(Error('Cannot read the archive in this browser.'))}
  worker.postMessage(file)
 })
}
