const load=require('./dec.js'),fs=require('fs'),cp=require('child_process');
const src=new Map();for(const f of['artery','vein','organ'])for(const m of load('source/'+f+'.lod0.glb'))src.set(m.name,m);
const F=(...a)=>a.flatMap(x=>Array.isArray(x)?Array.from({length:x[1]-x[0]+1},(_,i)=>'FJ'+(x[0]+i)):['FJ'+x]);
// key: [source ids, clip fn list [nx,ny,nz,d] keep dot<=d]
const G={
 vent:[F(2428)],la:[F(2438)],ra:[F(2439)],
 mva:[F(2420)],mvp:[F(2432)],tva:[F(2421)],tvp:[F(2433)],tvs:[F(2436)],
 avl:[F(2426)],avr:[F(2435)],avn:[F(2431)],pvl:[F(2417)],pvr:[F(2434)],pvp:[F(2427)],
 pm1:[F(2418)],pm2:[F(2429)],pra:[F(2419)],prp:[F(2430)],prs:[F(2437)],
 lvc:[F(2422)],rvc:[F(2423)],lac:[F(2425)],rac:[F(2424)],
 aao:[F(3413)],arch:[F(3411)],dao:[F(3427),[[0,-1,0,-1.242]]],bca:[F(3417),[[0,1,0,1.406]]],lcc:[F(3483),[[0,1,0,1.409]]],lsa:[F(3479),[[0,1,0,1.409]]],
 pt:[F(2966)],lpa:[F(2924),[[1,0,0,.056]]],rpa:[F(3019),[[-1,0,0,.044]]],
 svc:[F(3645)],lbv:[F(3482),[[0,1,0,1.402]]],rbv:[F(3583),[[0,1,0,1.402]]],ivc:[F(3441),[[0,-1,0,-1.238]]],
 lspv:[F(2925,2933),[[1,0,0,.062]]],lipv:[F(2944,2950,2955),[[1,0,0,.062]]],rspv:[F(3020,3031),[[0,1,0,1.362]]],ripv:[F(3040)],
 lm:[F(2737)],lad:[F(2631)],diag:[F(2633,2634,2635,2636,2637,2638,2639,2640,2642,2648)],ladrv:[F(2632,2641,2643,2644,2645,2646,2647)],sept:[F(2732,2733,2734)],
 lcx:[F(2649)],om:[F([2650,2654])],rca:[F(2723)],conus:[F(2670,2676)],rvb:[F(2671,2673,2677)],am:[F(2667,2668,2672,2674,2675)],pda:[F([2692,2700],2735,2736)],plb:[F([2714,2722])],
 cs:[F(2655)],gcv:[F(2656)],aiv:[F([2657,2665])],mcv:[F([2678,2691])],pvlv:[F(2701,2702,[2706,2713])],lmv:[F([2703,2705])],scv:[F(2724,2731)],acv:[F(2725,2730)],rmv:[F([2727,2729])]};
function weld(P,I){const k=new Map(),Q=[],w=[];for(let i=0;i<P.length/3;i++){const q=[0,1,2].map(j=>Math.round(P[i*3+j]*2e6)).join();if(!k.has(q)){k.set(q,Q.length/3);Q.push(P[i*3],P[i*3+1],P[i*3+2])}w.push(k.get(q))}const J=[];for(let i=0;i<I.length;i+=3){const a=w[I[i]],b=w[I[i+1]],c=w[I[i+2]];if(a!==b&&b!==c&&a!==c)J.push(a,b,c)}return{P:Q,I:J}}
function clip({P,I},[nx,ny,nz,d]){const D=[];for(let i=0;i<P.length;i+=3)D.push(P[i]*nx+P[i+1]*ny+P[i+2]*nz-d);P=[...P];const J=[],cut=new Map(),edge=[];
 const X=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!cut.has(k)){const t=D[a]/(D[a]-D[b]);cut.set(k,P.length/3);for(let j=0;j<3;j++)P.push(P[a*3+j]+(P[b*3+j]-P[a*3+j])*t)}return cut.get(k)};
 for(let i=0;i<I.length;i+=3){const v=[I[i],I[i+1],I[i+2]],o=[];let e=[];for(let k=0;k<3;k++){const a=v[k],b=v[(k+1)%3];if(D[a]<=0)o.push(a);if((D[a]<=0)!==(D[b]<=0)){const x=X(a,b);o.push(x);e.push([x,D[a]<=0])}}
  for(let k=2;k<o.length;k++)J.push(o[0],o[k-1],o[k]);if(e.length===2){const out=e.find(q=>q[1])[0],inn=e.find(q=>!q[1])[0];edge.push([inn,out])}}
 const nx2=new Map(edge.map(e=>[e[0],e[1]])),seen=new Set();for(const [s] of edge){if(seen.has(s))continue;const L=[];let c=s;while(c!=null&&!seen.has(c)){seen.add(c);L.push(c);c=nx2.get(c)}
  const m=[0,0,0];for(const v of L)for(let j=0;j<3;j++)m[j]+=P[v*3+j]/L.length;const b=P.length/3;P.push(...m);for(const v of L)P.push(P[v*3],P[v*3+1],P[v*3+2]);for(let i=0;i<L.length;i++)J.push(b,b+1+i,b+1+(i+1)%L.length);}
 return{P,I:J}}
function main(m){const p=[...Array(m.P.length/3).keys()],f=x=>{while(p[x]!==x)x=p[x]=p[p[x]];return x},w=weld(m.P,[]),k=new Map();for(let i=0;i<p.length;i++){const q=[0,1,2].map(j=>Math.round(m.P[i*3+j]*2e6)).join();if(k.has(q))p[f(i)]=f(k.get(q));else k.set(q,i)}for(let i=0;i<m.I.length;i+=3){p[f(m.I[i])]=f(m.I[i+1]);p[f(m.I[i])]=f(m.I[i+2])}const c={};for(const v of m.I)c[f(v)]=(c[f(v)]||0)+1;const b=+Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0];return{P:m.P,I:m.I.filter((v,i)=>f(m.I[i-i%3])===b)}}
const S=[];for(const [k,[ids,cl]] of Object.entries(G)){let P=[],I=[];for(const id of ids){const m=src.get(id);if(!m)throw id;let w=weld(m.P,m.I);for(const c of cl||[])w=main(clip(w,c));const o=P.length/3;for(const x of w.P)P.push(x);for(const x of w.I)I.push(x+o)}
 // drop unused
 const u=new Map(),Q=[];const J=I.map(v=>{if(!u.has(v)){u.set(v,Q.length/3);Q.push(P[v*3],P[v*3+1],P[v*3+2])}return u.get(v)});S.push({k,P:Q,I:J})}
const vsub=(a,b)=>a.map((x,i)=>x-b[i]),vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vn=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},vadd=(a,b,s=1)=>a.map((x,i)=>x+b[i]*s);
const get=k=>S.find(s=>s.k===k),pts=k=>{const P=get(k).P,o=[];for(let i=0;i<P.length;i+=3)o.push([P[i],P[i+1],P[i+2]]);return o},mean=a=>a.reduce((s,p)=>vadd(s,p,1/a.length),[0,0,0]);
// ---- heart frame
const near=(p,A)=>{let m=9,q;for(const a of A){const d=Math.hypot(a[0]-p[0],a[1]-p[1],a[2]-p[2]);if(d<m){m=d;q=a}}return[m,q]};
const LVC=pts('lvc'),RVC=pts('rvc'),LAC=pts('lac'),RAC=pts('rac');
const ann=(leaf,cav)=>mean(leaf.flatMap(k=>pts(k)).filter(p=>near(p,cav)[0]<.004));
const mvc=ann(['mva','mvp'],LAC),tvc=ann(['tva','tvp','tvs'],RAC);

// axis: line through volumetric slice centroids of the LV cavity, iterated
const tet=(k)=>{const g=get(k),o=[];for(let i=0;i<g.I.length;i+=3)o.push([0,1,2].map(j=>[0,1,2].map(q=>g.P[g.I[i+j]*3+q])));return o};const LT=tet('lvc');
let lvm=mean(LVC),apex=LVC.reduce((b,p)=>Math.hypot(...vsub(p,mvc))>Math.hypot(...vsub(b,mvc))?p:b),axis=vn(vsub(mvc,apex)),len;
for(let it=0;it<12;it++){const hs=LVC.map(p=>vdot(p,axis)),h0=Math.min(...hs),h1=vdot(mvc,axis);const u=vn(vx(axis,[0,1,0])),v=vx(axis,u);const C=[];
 for(let f=.12;f<.75;f+=.07){const h=h0+(h1-h0)*f;let A=0,cx=0,cy=0;for(const t of LT){const d=t.map(p=>vdot(p,axis)-h),x=[];for(let k=0;k<3;k++){const m=(k+1)%3;if((d[k]<0)!==(d[m]<0)){const q=vadd(t[k],vsub(t[m],t[k]),d[k]/(d[k]-d[m]));x.push([vdot(q,u),vdot(q,v),d[k]<0])}}if(x.length===2){const [p,q]=x[0][2]?x:[x[1],x[0]];const c=p[0]*q[1]-p[1]*q[0];A+=c/2;cx+=(p[0]+q[0])*c/6;cy+=(p[1]+q[1])*c/6}}C.push(vadd(vadd(axis.map(x=>x*h),u,cx/A),v,cy/A))}
 const m=mean(C);let n=[0,0,0];for(const c of C)n=vadd(n,vsub(c,m),vdot(vsub(c,m),axis));axis=vn(n);const a0=Math.min(...LVC.map(p=>vdot(vsub(p,m),axis)));apex=vadd(m,axis,a0);len=vdot(vsub(mvc,apex),axis)}
const perp=p=>{const q=vsub(p,apex);return vn(vadd(q,axis,-vdot(q,axis)))},hh=p=>vdot(vsub(p,apex),axis)/len;
const gr=k=>vn(mean(pts(k).filter(p=>hh(p)>.3&&hh(p)<.75).map(perp)));const gA=gr('lad'),gP=gr('pda');
let sd=vn(vadd(gA,gP));{const r=perp(mean(RVC));if(vdot(sd,r)<0)sd=sd.map(x=>-x)}
let ant=vx(axis,sd);if(vdot(ant,gA)<0)ant=ant.map(x=>-x);console.log('groove span deg',Math.acos(vdot(gA,gP))*57.3);
const ang=p=>{const q=vsub(p,apex);return[(Math.atan2(vdot(q,ant),vdot(q,sd))*180/Math.PI+360)%360,vdot(q,axis)/len]};
const valveFrame=ks=>{const a=ks.flatMap(pts),c=mean(a);return c};
console.log({mvc,tvc,apex,axis,len,sd,ant});for(const k of['pm1','pm2'])console.log(k,'angle/h',ang(mean(pts(k))));
for(const k of['avl','avr','avn','pvl','pvr','pvp'])console.log(k,mean(pts(k)).map(x=>(x*1e3).toFixed(1)).join());console.log('LM',mean(pts('lm')),'rca start',pts('rca').reduce((a,b)=>b[1]>a[1]?b:a));
// ---- normals
for(const s of S){const N=new Float32Array(s.P.length),P=s.P;for(let i=0;i<s.I.length;i+=3){const t=[s.I[i],s.I[i+1],s.I[i+2]],v=t.map(q=>[P[q*3],P[q*3+1],P[q*3+2]]),n=vx(vsub(v[1],v[0]),vsub(v[2],v[0])),l=Math.hypot(...n);if(l<1e-16)continue;for(let k=0;k<3;k++){const a=vn(vsub(v[(k+1)%3],v[k])),b=vn(vsub(v[(k+2)%3],v[k])),w=Math.acos(Math.max(-1,Math.min(1,vdot(a,b))))/l;for(let j=0;j<3;j++)N[t[k]*3+j]+=n[j]*w}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}s.N=N}
// ---- valve morphs: systolic position of every leaflet vertex
const morph={};const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function avm(ks,c,cav,vent){const wall=[...pts('vent'),...pts(ks[0]==='mva'?'la':'ra')].filter(p=>Math.hypot(...vsub(p,c))<.04);const n=vn(vsub(mean(ks.flatMap(pts)),c));const nn=vn(vsub(mean(cav),mean(vent))).map(x=>-x);// into ventricle
 const ax=vn(vadd(n,nn));for(const k of ks){const o=[];for(const p of pts(k)){const q=vsub(p,c),d=vdot(q,ax),r=vadd(q,ax,-d);const w=sm(-.002,.011,d)*(1-sm(.014,.036,d))*sm(.0008,.0065,near(p,wall)[0]);o.push(...r.map((x,j)=>-x*.88*w-ax[j]*Math.max(d,0)*.42*w))}morph[k]=o}return ax}
const max=avm(['mva','mvp'],mvc,LAC,LVC),tax=avm(['tva','tvp','tvs'],tvc,RAC,RVC);
function slm(ks,ax){const c=mean(ks.map(k=>mean(pts(k))));const all=ks.flatMap(pts);const R=Math.max(...all.map(p=>{const q=vsub(p,c);return Math.hypot(...vadd(q,ax,-vdot(q,ax)))}))*.93;for(const k of ks){let u=vsub(mean(pts(k)),c);u=vn(vadd(u,ax,-vdot(u,ax)));const t=vx(ax,u),o=[];for(const p of pts(k)){const q=vsub(p,c),a=vdot(q,u),b=vdot(q,t),aw=Math.sqrt(Math.max(R*R-b*b,0));const m=Math.max(0,(aw-a)*.8);o.push(...u.map(x=>x*m))}morph[k]=o}return[c,R]}
const plane=ks=>{// axis = normal of the plane through the three cusp centroids
 const [a,b,c]=ks.map(k=>mean(pts(k)));let n=vn(vx(vsub(b,a),vsub(c,a)));return n[1]<0?n.map(x=>-x):n};
const aax=plane(['avl','avr','avn']),pax=plane(['pvl','pvr','pvp']);const ao=slm(['avl','avr','avn'],aax),pu=slm(['pvl','pvr','pvp'],pax);console.log('aortic',ao,aax,'pulm',pu,pax,'mitral ax',max,'tric ax',tax);
let MM=0;for(const o of Object.values(morph))for(const x of o)MM=Math.max(MM,Math.abs(x));console.log('max morph mm',MM*1e3);
// ---- conduction system (schematic, laid on the endocardial surfaces)
const snap=(p,A)=>near(p,A)[1];
const SVC=pts('svc'),svcLow=mean(SVC.filter(p=>p[1]<1.357));
const RAw=pts('ra');const san=snap([svcLow[0]-.008,1.35,svcLow[2]+.010],RAw);
const tvsTop=pts('tvs').filter(p=>near(p,RAC)[0]<.004);
const avn=snap(vadd(tvc,vsub(mean(tvsTop),tvc),1.05),RAC); // septal annulus
const sPt=(th,h,A)=>{const a=th*Math.PI/180;const dir=vadd(sd.map(x=>x*Math.cos(a)),ant,Math.sin(a));const o=vadd(apex,axis,len*h);let b,m=9;for(const p of A){const q=vsub(p,o),t=vdot(q,dir);if(t<0)continue;const e=Math.hypot(...vsub(q,dir.map(x=>x*t)));if(e<m){m=e;b=p}}return b};
const his=sPt(12,.93,LVC);
const paths=[];const P=(t0,t1,r,...p)=>paths.push({t0,t1,r,p});
const IASm=vadd(san,avn).map(x=>x/2);const lam=mean(LAC);
const raPath=(a,b,off,n=5)=>{const o=[a];for(let i=1;i<n;i++)o.push(snap(vadd(vadd(a,vsub(b,a),i/n),off,Math.sin(i/n*Math.PI)),RAC));o.push(b);return o};
P(0,.35,.0009,...raPath(san,avn,[.012,0,.016]));P(0,.38,.0009,...raPath(san,avn,[-.03,0,.01]));P(0,.36,.0009,...raPath(san,avn,[.01,0,-.012]));
{const b=[san];for(const t of[.35,.7,1])b.push(snap(vadd(vadd(san,vsub(vadd(lam,[.03,.02,.01]),san),t),[0,.012,.004]),LAC));P(.02,.4,.0009,...b)}
P(.55,.62,.0016,avn,vadd(avn,vsub(his,avn),.5),his);
const L1=sPt(8,.78,LVC);P(.62,.68,.0014,his,L1);
P(.68,.82,.001,L1,sPt(35,.62,LVC),sPt(60,.45,LVC),sPt(100,.38,LVC));P(.68,.82,.001,L1,sPt(-20,.6,LVC),sPt(-45,.45,LVC),sPt(-85,.38,LVC));P(.68,.82,.001,L1,sPt(5,.55,LVC),sPt(5,.3,LVC),sPt(5,.12,LVC));
for(const [a,h] of [[100,.38],[-85,.38],[5,.12],[60,.45],[-45,.45]])for(const da of[-28,0,28]){const s=sPt(a,h,LVC);P(.82,.95,.0006,s,sPt(a+da,Math.min(h+.12,.5),LVC),sPt(a+da*1.6,h+.3,LVC))}
const rs=(th,h)=>{const l=sPt(th,h,LVC);return near(l,RVC)[1]};const pap=mean(pts('pra'));
const R1=rs(5,.72),R2=rs(5,.5),R3=rs(5,.3);P(.62,.8,.0013,his,R1,R2,R3);P(.8,.86,.0011,R3,vadd(R3,vsub(pap,R3),.5),pap);
{const fr=vadd(pap,[0,0,0]);for(const o of[[-.03,.012,.008],[-.018,.03,.012],[-.035,-.002,-.004],[0,.03,.012]])P(.86,.97,.0006,fr,snap(vadd(pap,o,.5),RVC),snap(vadd(pap,o),RVC))}
const cond={k:'cond',P:[],N:[],I:[],A:[]};
const tube=({t0,t1,r,p})=>{p=p.filter((q,i)=>!i||Math.hypot(...vsub(q,p[i-1]))>.0008);const c=[];const g=i=>p[Math.max(0,Math.min(p.length-1,i))];for(let i=0;i<p.length-1;i++)for(let j=0;j<8;j++){const t=j/8,a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);c.push([0,1,2].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t)))}c.push(p.at(-1));
 let u=[.3,.8,.5];const M=8,b=cond.P.length/3;c.forEach((q,i)=>{const T=vn(vsub(c[Math.min(i+1,c.length-1)],c[Math.max(i-1,0)]));u=vn(vadd(u,T,-vdot(u,T)));const w=vx(T,u);for(let m=0;m<M;m++){const a=m/M*2*Math.PI,n=vadd(u.map(x=>x*Math.cos(a)),w,Math.sin(a));cond.P.push(...vadd(q,n,r));cond.N.push(...n);cond.A.push(Math.round(255*(t0+(t1-t0)*i/(c.length-1))))}if(i)for(let m=0;m<M;m++){const A=b+(i-1)*M+m,B=b+(i-1)*M+(m+1)%M;cond.I.push(A,B,A+M,B,B+M,A+M)}})};
paths.forEach(tube);const ball=(c,r,t,sx=1)=>{const b=cond.P.length/3;for(let i=0;i<=10;i++)for(let j=0;j<=16;j++){const a=i/10*Math.PI,q=j/16*2*Math.PI,n=[Math.sin(a)*Math.cos(q),Math.cos(a),Math.sin(a)*Math.sin(q)];cond.P.push(c[0]+n[0]*r,c[1]+n[1]*r*sx,c[2]+n[2]*r);cond.N.push(...n);cond.A.push(Math.round(255*t))}for(let i=0;i<10;i++)for(let j=0;j<16;j++){const A=b+i*17+j;cond.I.push(A,A+1,A+17,A+1,A+18,A+17)}};ball(san,.0024,0,2.2);ball(avn,.0024,.4,1.2);
S.push(cond);
// ---- AO + fields
const occ=S.filter(s=>!['lvc','rvc','lac','rac','cond'].includes(s.k));const b=[];const i32=(...a)=>b.push(Buffer.from(new Int32Array(a).buffer)),f32=a=>b.push(Buffer.from(new Float32Array(a).buffer));
const all=S.filter(s=>s.k!=='cond'),nt=occ.reduce((a,s)=>a+s.I.length/3,0),nv=all.reduce((a,s)=>a+s.P.length/3,0);
const dens=k=>{const s=get(k),o=[];for(let i=0;i<s.I.length;i+=3){const t=[0,1,2].map(j=>[0,1,2].map(q=>s.P[s.I[i+j]*3+q]));o.push(...t[0],...mean(t),...mean([t[0],t[1]]),...mean([t[1],t[2]]))}return o};
const sets=[['lvc'],['rvc'],['lad','diag','sept'],['lcx','om'],['rca','conus','rvb','am','pda','plb']].map(a=>a.flatMap(dens));
i32(nt,nv,5);for(const s of occ){const o=new Float32Array(s.I.length*3);s.I.forEach((v,i)=>{for(let j=0;j<3;j++)o[i*3+j]=s.P[v*3+j]});f32(o)}for(const s of all)f32(s.P);for(const s of all)f32(s.N);for(const s of sets){i32(s.length/3);f32(s)}
const g0=[-.026,1.250,-.048],gs=.002,gd=[55,50,51];i32(...gd);f32([...g0,gs]);fs.writeFileSync('build/in.bin',Buffer.concat(b));cp.execFileSync('build/ao',['build/in.bin','build/out.bin']);const O=fs.readFileSync('build/out.bin');let off=0;for(const s of all){s.A=O.slice(off,off+=s.P.length/3).map(v=>Math.max(v,36))}const fld=O.slice(off);
// ends of vessels that lie inside a chamber are flagged (0) so the viewer can draw them as dark openings
const TR=['lac','rac','lvc','rvc'].map(k=>get(k));const inside=(p,s)=>{let c=0;const P=s.P;for(let i=0;i<s.I.length;i+=3){const a=s.I[i]*3,b=s.I[i+1]*3,d=s.I[i+2]*3;const [x,y]=[p[0]+1e-7,p[1]+1e-7];const e=(u,v)=>(P[v]-P[u])*(y-P[u+1])-(P[v+1]-P[u+1])*(x-P[u]);const A=e(a,b),B=e(b,d),C=e(d,a);if((A>0&&B>0&&C>0)||(A<0&&B<0&&C<0)){const t=A+B+C;const z=(P[d+2]*A+P[a+2]*B+P[b+2]*C)/t;if(z>p[2])c++}}return c&1};
for(const k of['lspv','lipv','rspv','ripv','svc','ivc','pt','cs']){const s=get(k);let c=0;for(let i=0;i<s.P.length;i+=3)if(TR.some(t=>inside(s.P.slice(i,i+3),t))){s.A[i/3]=0;c++}console.log('openings',k,c)}
// ---- pack
const lo=[9,9,9],hi=[-9,-9,-9];for(const s of S)s.P.forEach((x,i)=>{lo[i%3]=Math.min(lo[i%3],x);hi[i%3]=Math.max(hi[i%3],x)});const sc=Math.max(...hi.map((x,i)=>x-lo[i]));
const bufs=[];let at=0;const put=b=>{const o=at;bufs.push(b);at+=b.length;const pad=(4-at%4)%4;if(pad){bufs.push(Buffer.alloc(pad));at+=pad}return o};const parts=[];
for(const s of S){const n=s.P.length/3;if(n>65535)throw'big';const p=Buffer.alloc(n*8),q=Buffer.alloc(n*4);for(let i=0;i<n;i++){for(let j=0;j<3;j++){p.writeUInt16LE(Math.round((s.P[i*3+j]-lo[j])/sc*65535),i*8+j*2);q.writeInt8(Math.round(s.N[i*3+j]*127),i*4+j)}q.writeUInt8(s.A[i],i*4+3)}
 const e={k:s.k,n,c:s.I.length,p:put(p),q:put(q),i:put(Buffer.from(new Uint16Array(s.I).buffer))};if(morph[s.k]){const m=Buffer.alloc(n*4);morph[s.k].forEach((x,i)=>m.writeInt8(Math.round(x/MM*127),(i/3|0)*4+i%3));e.m=put(m)}parts.push(e)}
const r5=a=>Array.isArray(a)?a.map(r5):+a.toFixed(5);
const meta={lo:r5(lo),sc:+sc.toFixed(6),mm:+MM.toFixed(6),field:{o:g0,s:gs,d:gd,at:put(fld)},frame:{apex:r5(apex),axis:r5(axis),len:r5(len),sd:r5(sd),ant:r5(ant),mvc:r5(mvc),tvc:r5(tvc),avc:r5(ao[0]),pvc:r5(pu[0]),la:r5(mean(LAC)),ra:r5(mean(RAC)),san:r5(san),avn:r5(avn),his:r5(his)},parts};
const bin=Buffer.concat(bufs);fs.mkdirSync('..',{recursive:true});
fs.writeFileSync('../heart-data.js','// Geometry: BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0. Regrouped, trimmed and annotated.\nwindow.HEART_META='+JSON.stringify(meta)+';\nwindow.HEART_BIN="'+bin.toString('base64')+'";\n');
fs.writeFileSync('build/S.json',JSON.stringify(S.map(s=>({k:s.k,P:s.P.map(r5),I:s.I}))));
console.log('tris',S.reduce((a,s)=>a+s.I.length/3,0),'verts',nv,'bin MB',bin.length/1e6);
