const fs=require('fs'),path=require('path');const D=process.argv[2],O=process.argv[3];
function attr(b,n,s){if((b[0]&0xf0)!==0xa0||b[0]&15)throw'ver '+b[0];const out=new Uint8Array(n*s);const last=b.slice(b.length-s);let p=1;const mb=Math.min((8192/s|0)&~15,256);
 for(let o=0;o<n;o+=mb){const m=Math.min(mb,n-o),g=Math.ceil(m/16);const tmp=new Uint8Array(g*16);
  for(let k=0;k<s;k++){let h=p;p+=Math.ceil(g/4);for(let i=0;i<g;i++){const c=b[h+(i>>2)]>>((i&3)*2)&3;
    if(c===0)tmp.fill(0,i*16,i*16+16);else if(c===3){tmp.set(b.subarray(p,p+16),i*16);p+=16}
    else{const bits=c===1?2:4,sen=(1<<bits)-1,q=p;p+=16*bits/8;for(let j=0;j<16;j++){const by=b[q+(j*bits>>3)];let v=by>>(8-bits-(j*bits&7))&sen;if(v===sen)v=b[p++];tmp[i*16+j]=v}}}
   let l=last[k];for(let i=0;i<m;i++){const v=tmp[i];l=(l+((v>>1)^-(v&1)))&255;out[(o+i)*s+k]=l}last[k]=l}}
 return out}
function tri(b,n){const ver=b[0]&15;if((b[0]&0xf0)!==0xe0)throw'tri';const fm=ver>=1?13:15,T=n/3,out=new Uint32Array(n),tab=b.length-16;let d=1+T,next=0,last=0,vo=0,eo=0;const V=new Array(16).fill(0),E=Array.from({length:16},()=>[0,0]);
 const pv=(v,c=true)=>{if(c){V[vo]=v;vo=vo+1&15}},pe=(a,c)=>{E[eo]=[a,c];eo=eo+1&15};
 const di=()=>{let v=0,s=0,x;do{x=b[d++];v|=(x&127)<<s;s+=7}while(x&128);return last=(last+((v>>>1)^-(v&1)))>>>0};
 for(let i=0;i<T;i++){const t=b[1+i];let a,B,c;
  if(t<0xf0){[a,B]=E[(eo-1-(t>>4))&15];const f=t&15;if(f<fm){c=f===0?next++:V[(vo-1-f)&15];pv(c,f===0)}else{c=f!==15?(last=last+(f-(f^3))):di();pv(c)}pe(c,B);pe(a,c)}
  else{let x,fa=0;const s=t<0xfe;if(s)x=b[tab+(t&15)];else{x=b[d++];fa=t===0xfe?0:15;if(x===0)next=0}
   const fb=x>>4,fc=x&15;a=fa===0?next++:0;B=fb===0?next++:V[(vo-fb)&15];c=fc===0?next++:V[(vo-fc)&15];
   if(!s){if(fa===15)a=di();if(fb===15)B=di();if(fc===15)c=di()}
   pv(a);pv(B,fb===0||(!s&&fb===15));pv(c,fc===0||(!s&&fc===15));pe(B,a);pe(c,B);pe(a,c)}
  out[i*3]=a;out[i*3+1]=B;out[i*3+2]=c}return out}
module.exports=function load(f){const buf=fs.readFileSync(f),jl=buf.readUInt32LE(12),g=JSON.parse(buf.slice(20,20+jl)),bin=buf.slice(28+jl),cache={};
 const bv=i=>cache[i]??=(()=>{const v=g.bufferViews[i],e=v.extensions?.EXT_meshopt_compression;if(!e)return bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);const b=new Uint8Array(bin.slice(e.byteOffset||0,(e.byteOffset||0)+e.byteLength));
  if(e.mode==='ATTRIBUTES'){if(e.filter&&e.filter!=='NONE')return{filter:e.filter};return attr(b,e.count,e.byteStride)}if(e.mode==='TRIANGLES')return tri(b,e.count);throw e.mode})();
 const res=[];for(const n of g.nodes){if(n.mesh==null)continue;for(const p of g.meshes[n.mesh].primitives){const a=g.accessors[p.attributes.POSITION],v=g.bufferViews[a.bufferView],st=v.byteStride||v.extensions?.EXT_meshopt_compression?.byteStride,raw=bv(a.bufferView);
  const dv=new DataView(raw.buffer,raw.byteOffset),P=new Float32Array(a.count*3),sz={5120:1,5121:1,5122:2,5123:2,5126:4}[a.componentType],rd={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5126:'getFloat32'}[a.componentType],dn=a.normalized?{5120:127,5121:255,5122:32767,5123:65535}[a.componentType]:1;
  if(n.rotation||n.matrix)console.log('rot',n.name);const S=n.scale||[1,1,1],T=n.translation||[0,0,0];
  for(let i=0;i<a.count;i++)for(let k=0;k<3;k++)P[i*3+k]=dv[rd]((a.byteOffset||0)+i*st+k*sz,true)/dn*S[k]+T[k];
  const ia=g.accessors[p.indices],ib=bv(ia.bufferView);let I;if(ib instanceof Uint32Array)I=ib.slice((ia.byteOffset||0)/({5123:2,5125:4}[ia.componentType]),(ia.byteOffset||0)/({5123:2,5125:4}[ia.componentType])+ia.count);else throw'raw idx';
  let mx=0;for(const x of I)mx=Math.max(mx,x);if(mx>=a.count)throw'bad idx '+n.name+mx+' '+a.count;res.push({name:n.name,extras:n.extras,P,I})}}return res};
