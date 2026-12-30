/* Geometri-motor: alle mål i model-mm. Hver del er en plade med omrids (2D) + placering i rummet.
   Del: {n navn, k 't'|'d' pladetykkelse, poly [ydre, huller...], sc ridselinjer, cl åbne snit, o,u,v placering, st trin, c farverolle} */
(function(root){
const C=root.ClipperLib,K=1000,PI=Math.PI,rad=d=>d*PI/180;
const toC=ps=>ps.map(p=>p.map(q=>({X:Math.round(q[0]*K),Y:Math.round(q[1]*K)})));
const frC=ps=>ps.map(p=>p.map(q=>[q.X/K,q.Y/K]));
function bool(op,a,b){const c=new C.Clipper(),r=new C.Paths();if(a.length)c.AddPaths(toC(a),C.PolyType.ptSubject,true);if(b.length)c.AddPaths(toC(b),C.PolyType.ptClip,true);c.Execute(op,r,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero);return frC(C.Clipper.CleanPolygons(r,2)).filter(p=>p.length>2)}
const ccw=p=>area(p)<0?p.slice().reverse():p;
function area(p){let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/2}
/* flader med huller beholder deres retning, enkelte omrids rettes ind */
const uni=(...l)=>bool(C.ClipType.ctUnion,l.flatMap(q=>q.length===1?[ccw(q[0])]:q),[]);
const sub=(a,b)=>b.length?bool(C.ClipType.ctDifference,a,b.map(ccw)):a;
const isec=(a,b)=>bool(C.ClipType.ctIntersection,a,b);
function off(ps,d,round){const c=new C.ClipperOffset(4,20),r=new C.Paths();c.AddPaths(toC(ps),round?C.JoinType.jtRound:C.JoinType.jtMiter,C.EndType.etClosedPolygon);c.Execute(r,d*K);return frC(r)}
const R=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const circ=(x,y,r,n=28)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*PI/n),y+r*Math.sin(i*2*PI/n)]);
const bb=ps=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of ps)for(const q of p){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}return[a,b,c,d]};
const inside=(ps,x,y)=>{let r=false;for(const p of ps)for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
/* klip linjestykker til et område med huller */
function clip(segs,ps){const E=[];for(const p of ps)for(let i=0,j=p.length-1;i<p.length;j=i++)E.push(p[j][0],p[j][1],p[i][0],p[i][1]);
 const out=[];for(const[a,b]of segs){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<.05)continue;const T=[0,1];
  for(let e=0;e<E.length;e+=4){const ex=E[e+2]-E[e],ey=E[e+3]-E[e+1],D=dx*ey-dy*ex;if(Math.abs(D)<1e-9)continue;const qx=E[e]-a[0],qy=E[e+1]-a[1],s=(qx*ey-qy*ex)/D,w=(qx*dy-qy*dx)/D;if(s>0&&s<1&&w>=0&&w<=1)T.push(s)}
  T.sort((x,y)=>x-y);for(let i=1;i<T.length;i++){if((T[i]-T[i-1])*L<.15)continue;const m=(T[i]+T[i-1])/2;if(inside(ps,a[0]+dx*m,a[1]+dy*m))out.push([[a[0]+dx*T[i-1],a[1]+dy*T[i-1]],[a[0]+dx*T[i],a[1]+dy*T[i]]])}}
 return out}
/* overfladestrukturer */
let NOTEX=false;
/* vingetegl: hver sten har en rund vulst og en flad skål, underkanten følger formen */
const TW=2.7,TH=3.9,WAVE=[[0,.12],[.07,.42],[.17,.56],[.27,.42],[.36,.12],[.5,.02],[.68,0],[.86,.03],[1,.12]];
const eave=(x0,x1,f)=>{const w=TW*f,q=[[x0-1,-2]];for(let x=x0;x<x1;x+=w)for(const a of WAVE.slice(0,-1))q.push([x+a[0]*w,a[1]*f]);q.push([x1+w,0],[x1+w,-2]);return ccw(q)};
function tex(kind,ps,f=1){if(!ps.length||!kind||NOTEX)return[];const[x0,y0,x1,y1]=bb(ps),s=[];let r=0;const rnd=i=>{const v=Math.sin(i*127.1+37)*43758.5;return v-Math.floor(v)};
 const H=(y)=>s.push([[x0,y],[x1,y]]),V=(x,a,b)=>s.push([[x,a],[x,b]]);
 if(kind==='mursten'||kind==='kvader'||kind==='skifer'){const h=(kind==='mursten'?1.5:kind==='skifer'?2.4:3.4)*f,w=(kind==='mursten'?3.2:kind==='skifer'?2.6:6.4)*f;
  for(let y=y0;y<y1;y+=h,r++){if(r)H(y);for(let x=x0+(r%2?w/2:0),i=0;x<x1;x+=w,i++){const q=kind==='kvader'?(rnd(r*91+i)-.5)*w*.35:0;if(x+q>x0+.2)V(x+q,y,y+h)}}}
 else if(kind==='braedder'){for(let x=x0+1.7*f;x<x1;x+=1.7*f)V(x,y0,y1)}
 else if(kind==='klink'){for(let y=y0+1.9*f;y<y1;y+=1.9*f)H(y)}
 else if(kind==='staal'){for(let x=x0+6*f;x<x1;x+=6*f)V(x,y0,y1)}
 else if(kind==='boelge'){for(let x=x0+1.1*f;x<x1;x+=1.1*f)V(x,y0,y1);for(let y=y0+18*f;y<y1;y+=18*f)H(y)}
 else if(kind==='tegl'){const h=TH*f,w=TW*f;for(let y=y0;y<y1;y+=h,r++)for(let x=x0;x<x1;x+=w){if(r)for(let i=1;i<WAVE.length;i++)s.push([[x+WAVE[i-1][0]*w,y+WAVE[i-1][1]*f],[x+WAVE[i][0]*w,y+WAVE[i][1]*f]]);V(x+.02*w,y+.15*f,y+h+.15*f);V(x+.36*w,y+.12*f,y+h*.8)}}
 else if(kind==='tagsten'){const h=2.6*f,w=2.6*f;for(let y=y0+h;y<y1+h;y+=h,r++)for(let x=x0-(r%2?w/2:0);x<x1;x+=w){const c=[0,.5,1].map(q=>0);const pt=[[0,0],[.18,-.42],[.5,-.6],[.82,-.42],[1,0]].map(q=>[x+q[0]*w,y+q[1]*h]);for(let i=1;i<5;i++)s.push([pt[i-1],pt[i]]);s.push([[x,y],[x,y+h*.42]])}}
 return clip(s,ps)}
/* åbninger */
function shape(o){const{x,z,w,h}=o,l=x-w/2,r=x+w/2;const arc=(cx,cy,ra,a0,a1,n)=>Array.from({length:n+1},(_,i)=>[cx+ra*Math.cos(a0+(a1-a0)*i/n),cy+ra*Math.sin(a0+(a1-a0)*i/n)]);
 if(o.s==='cirkel')return circ(x,z+h/2,Math.min(w,h)/2,32);
 if(o.s==='rund'){const q=Math.min(w/2,h);return[[l,z],[r,z],...arc(x,z+h-q,w/2,0,PI,16)]}
 if(o.s==='spids'){const q=Math.min(w*.866,h*.8),b=z+h-q,ra=(w*w/4+q*q)/w,a=Math.asin(Math.min(1,q/ra));return[[l,z],[r,z],...arc(r-ra,b,ra,0,a,8),...arc(l+ra,b,ra,PI-a,PI,8).slice(1)]}
 if(o.s==='bue'){const f=w*.16,ra=(w*w/4+f*f)/(2*f),a=Math.asin(w/2/ra);return[[l,z],[r,z],...arc(x,z+h-ra,ra,PI/2-a,PI/2+a,8)]}
 return R(l,z,r,z+h)}
function panes(o){const sh=shape(o),b=Math.max(Math.min(1,o.w*.12),o.fl||0),inn=off([sh],-b);if(!inn.length)return[];const bars=[],bw=.8;
 if(o.k==='lamel'){const n=Math.max(2,Math.round(o.h/2));for(let i=1;i<n;i++)bars.push(R(o.x-o.w,o.z+o.h*i/n-.5,o.x+o.w,o.z+o.h*i/n+.5))}
 else{const c=o.c||1,r=o.r||1;for(let i=1;i<c;i++)bars.push(R(o.x-o.w/2+o.w*i/c-bw/2,o.z-1,o.x-o.w/2+o.w*i/c+bw/2,o.z+o.h+1));for(let i=1;i<r;i++)bars.push(R(o.x-o.w,o.z+o.h*i/r-bw/2,o.x+o.w,o.z+o.h*i/r+bw/2))}
 return sub(inn,bars).filter(p=>Math.abs(area(p))>.4)}
const isD=o=>o.k==='dor'||o.k==='port';
/* stregskrift på 4x6 net */
const F={A:'0,0 2,6 4,0|.7,2 3.3,2',B:'0,0 0,6 3,6 4,5 4,4 3,3 0,3|3,3 4,2 4,1 3,0 0,0',C:'4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1',D:'0,0 0,6 2.5,6 4,4.5 4,1.5 2.5,0 0,0',E:'4,0 0,0 0,6 4,6|0,3 3,3',F:'0,0 0,6 4,6|0,3 3,3',G:'4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,3 2.4,3',H:'0,0 0,6|4,0 4,6|0,3 4,3',I:'2,0 2,6',J:'0,1 1,0 3,0 4,1 4,6',K:'0,0 0,6|4,6 0,2.5|1.4,3.6 4,0',L:'0,6 0,0 4,0',M:'0,0 0,6 2,3 4,6 4,0',N:'0,0 0,6 4,0 4,6',O:'1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0',P:'0,0 0,6 3,6 4,5 4,4 3,3 0,3',Q:'1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|2.6,1.4 4,0',R:'0,0 0,6 3,6 4,5 4,4 3,3 0,3|2,3 4,0',S:'4,5 3,6 1,6 0,5 0,4 1,3 3,3 4,2 4,1 3,0 1,0 0,1',T:'2,0 2,6|0,6 4,6',U:'0,6 0,1 1,0 3,0 4,1 4,6',V:'0,6 2,0 4,6',W:'0,6 1,0 2,4 3,0 4,6',X:'0,0 4,6|0,6 4,0',Y:'0,6 2,3 4,6|2,3 2,0',Z:'0,6 4,6 0,0 4,0','Æ':'0,0 1.8,6 4,6|1.8,6 1.8,0 4,0|.6,2 1.8,2|1.8,3 3.6,3','Ø':'1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|0,-.4 4,6.4','Å':'0,0 2,5 4,0|.8,2 3.2,2|2,5 1.3,5.8 2,6.6 2.7,5.8 2,5','Ä':'0,0 2,6 4,0|.7,2 3.3,2|.8,6.6 1.1,6.6|2.9,6.6 3.2,6.6','Ö':'1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|1,6.8 1.3,6.8|2.7,6.8 3,6.8','Ü':'0,6 0,1 1,0 3,0 4,1 4,6|1,6.8 1.3,6.8|2.7,6.8 3,6.8',0:'1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0',1:'1,5 2,6 2,0',2:'0,5 1,6 3,6 4,5 4,4 0,0 4,0',3:'0,6 4,6 2,3.6 4,2.4 4,1 3,0 1,0 0,1',4:'3,0 3,6 0,2 4,2',5:'4,6 0,6 0,3.4 3,3.4 4,2.4 4,1 3,0 0,0',6:'3.6,6 1,5 0,3 0,1 1,0 3,0 4,1 4,2 3,3 0,3',7:'0,6 4,6 1,0',8:'1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3',9:'.4,0 3,1 4,3 4,5 3,6 1,6 0,5 0,4 1,3 4,3','&':'4,0 .8,4.6 1.4,6 2.6,6 3,4.8 0,2 0,1 1,0 2.4,0 4,2.4','-':'1,3 3,3','.':'1.8,0 2.2,0',"'":'2,6 2,4.6','/':'0,0 4,6',':':'1.8,1 2.2,1|1.8,4 2.2,4'};
function text(str,cx,cy,h,maxW){str=String(str).toUpperCase();let s=h/6,adv=5.4,w=str.length*adv-1.4;if(maxW&&w*s>maxW)s=maxW/w;const x0=cx-w*s/2,y0=cy-3*s,out=[];[...str].forEach((c,i)=>{const g=F[c];if(g)g.split('|').forEach(l=>out.push(l.split(' ').map(p=>{const[a,b]=p.split(',');return[x0+(i*adv+ +a)*s,y0+ +b*s]})))});return out}

function build(S){NOTEX=!!S.notex;
 const t=S.t,td=S.td,fit=S.fit,M=v=>v*1000/S.scale,m=v=>v*S.scale/1000,RJ=S.rj||'skjult',tr=RJ==='skjult'?t+td:t,LU=M(S.luft??.05),TAB=RJ!=='lim',HID=(S.vj||'skjult')==='skjult',SK=HID?td:0,OD=x=>SK+(x==='bindingsvaerk'?td:0);
 const parts=[],faces=[],warn=[],steps=[];let cur='',grp='';
 const p=S.p[S.type],tf=S.tf||1;
 const I={a:0,x:0,y:0,z:0};
 const comp=(A,B)=>{const c=Math.cos(A.a),s=Math.sin(A.a);return{a:A.a+B.a,x:A.x+c*B.x-s*B.y,y:A.y+s*B.x+c*B.y,z:A.z+B.z}};
 const tp=(T,q)=>{const c=Math.cos(T.a),s=Math.sin(T.a);return[T.x+c*q[0]-s*q[1],T.y+s*q[0]+c*q[1],T.z+q[2]]};
 const tv=(T,q)=>{const c=Math.cos(T.a),s=Math.sin(T.a);return[c*q[0]-s*q[1],s*q[0]+c*q[1],q[2]]};
 const step=n=>{cur=n;if(!steps.includes(n))steps.push(n)};
 function add(a){let ps=a.poly.filter(q=>Math.abs(area(q))>.01);if(!ps.length)return;
  const outs=ps.filter(q=>area(q)>1),hol=ps.filter(q=>area(q)<0);
  for(const o of outs){const me=[o,...hol.filter(h=>{const c=h[0];return inside([o],c[0]+(h[1][0]-c[0])*.5,c[1]+(h[1][1]-c[1])*.5)})];const multi=outs.length>1,inn=l=>!multi||inside(me,(l[0][0]+l[l.length-1][0])/2,(l[0][1]+l[l.length-1][1])/2);
   parts.push({n:a.n,k:a.k||'t',poly:me,sc:(a.sc||[]).filter(inn),cl:a.cl||[],o:tp(a.T||I,a.o),u:tv(a.T||I,a.u),v:tv(a.T||I,a.v),st:cur,g:grp,c:a.c||'wall',bend:a.bend})}}
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],nX=[-1,0,0],nY=[0,-1,0];
 /* tapper: centre langs en længde, uden for spærrede intervaller */
 function tabs(L,av,m0){const w=Math.min(8,L*.3),n=Math.max(1,Math.round(L/38)),r=[];for(let i=0;i<n;i++){const c0=L*(i+.5)/n;for(const d of[0,3,-3,6,-6,9,-9,13,-13,17,-17]){const c=c0+d;if(c-w/2<m0||c+w/2>L-m0)continue;if(av.some(a=>c-w/2<a[1]&&c+w/2>a[0]))continue;if(r.some(q=>Math.abs(q[0]-c)<w+2))continue;r.push([c,w]);break}}return r}
 function avoid(x,hw,list,lo,hi){for(let d=0;d<hi-lo;d+=1)for(const s of[1,-1]){const q=x+d*s;if(q-hw<lo||q+hw>hi)continue;if(!list.some(a=>q-hw<a[1]&&q+hw>a[0]))return q}return null}
 const getOps=(keys,side,auto)=>{const O=(S.ops[S.type]||{});for(const k of keys)if(O[k]&&O[k][side])return O[k][side];return auto};
 function autoF(len,q){const out=[],n=q.n|0,zs=q.zs||0;for(let k=0;k<(q.nf||1);k++)for(let i=0;i<n;i++){const cx=len*(i+.5)/n;if(k===0&&q.door===i+1)out.push({k:q.dk||'dor',cx,z:zs,w:q.dw||1,h:q.dh||2.1,s:q.ds||q.s||'rekt',c:1,r:1});else out.push({k:q.wk||'vin',cx,z:zs+k*q.fh+(q.sill??.85),w:Math.min(q.w||1,len/n-.35),h:q.h||1.3,s:q.s||'rekt',c:q.c??2,r:q.r??3,sh:q.sh?1:0})}
  if(q.attic)out.push({k:'vin',cx:len/2,z:q.attic,w:.7,h:.8,s:q.s||'rekt',c:2,r:2});return out}
 /* flange: hullet i den indvendige væg er mindre end vinduet, så vinduet ligger an mod væggen inde i facadepladen */
 const flg=o=>o.k==='hul'?0:Math.max(0,Math.min(M(o.f??(isD(o)?S.fld:S.flv)??.1),o.w*.2,o.h*.2)),
  hInd=o=>o.k==='hul'?[shape(o)]:flg(o)>.02?off([shape(o)],-flg(o)):[shape(o)],
  hUd=o=>o.k==='hul'?[shape(o)]:S.direct&&!isD(o)?panes({...o,fl:flg(o)}):off([shape(o)],Math.max(.02,LU/2));
 function insert(o,n,T,fr,N,sk){ /* karm, dør eller port i selve åbningen */
  if(o.k==='hul')return;const sh=shape(o);if(!isD(o)&&S.direct)return;let poly=sk?[sh]:off([sh],-fit/2),sc=[],q=[];if(sk)o={...o,fl:flg(o)};const nm=o.k==='dor'?'Dør':o.k==='port'?'Port':o.k==='lamel'?'Lamelvindue':'Vindue';
  if(isD(o)){const b=off([sh],-.9);sc=b.map(c=>[...c,c[0]]);if(b.length){if(o.k==='port'){sc.push(...tex('braedder',b,.9));sc.push([[o.x,o.z],[o.x,o.z+o.h]]);}
     else{const l=o.x-o.w/2+2,r=o.x+o.w/2-2,mz=o.z+o.h*.45;if(r-l>1.5){sc.push([...R(l,o.z+2,r,mz),[l,o.z+2]],[...R(l,mz+1.2,r,o.z+o.h*.8),[l,mz+1.2]])}}}}
  else poly=sub(poly,panes(o));
  add({n:nm+' '+n,k:'d',poly,sc,T,o:fr.o.map((c,i)=>c+N[i]*(sk?td:td-t)),u:fr.u,v:fr.v,c:isD(o)?'door':'win'})}
 const FR=(W,D)=>({F:{o:[0,0,0],u:X,v:Z,n:nY,L:W},R:{o:[W,0,0],u:Y,v:Z,n:X,L:D},B:{o:[W,D,0],u:nX,v:Z,n:Y,L:W},L:{o:[0,D,0],u:nY,v:Z,n:nX,L:D}});
 const SN={F:'forside',R:'højre side',B:'bagside',L:'venstre side'};
 /* rygningssten: glat ryg med en rund krave ved hver samling */
 const tile=r=>r==='tegl'||r==='tagsten';
 const REN=.5; /* halv bredde af renden i det øverste lag */
 const crest=(a,e,top,r)=>{const L=e-a,n=Math.max(1,Math.round(L/(tile(r)?4.2:9))),q=[];for(let i=0;i<n;i++){const l=a+L*i/n,w=L/n;if(tile(r)){for(let k=0;k<=4;k++)q.push([l+.05+1.1*k/4,top+.45*Math.sin(PI*k/4)]);q.push([l+w,top])}else q.push([l,top],[l+w,top])}return q};
 function roofPart(nm,poly,sk,rt,T,bo,u,v,n){const at=h=>bo.map((c,i)=>c+n[i]*h);if(!sk){add({n:nm,poly,sc:tex(rt,poly,tf),T,o:at(t),u,v,c:'r:'+rt});return}
  add({n:nm+', plade',poly,T,o:at(t),u,v,c:'under'});const keep=cur;if(/Tag$/.test(cur))step(cur.replace(/Tag$/,'Tagsten'));const b=bb(sk);let f=sk;if(rt==='tegl')f=sub(sk,[eave(b[0],b[2],tf).map(q=>[q[0],q[1]+b[1]])]);add({n:nm+', '+(tile(rt)?'tagsten':'beklædning'),k:'d',poly:f,sc:tex(rt,f,tf),T,o:at(t+td),u,v,c:'r:'+rt});step(keep)}
 /* to tagflader over et rektangel W x D med rygning langs x */
 function panels(b){const{T,W,D,H,p:pt}=b,ta=Math.tan(pt),co=Math.cos(pt),si=Math.sin(pt),hip=b.roof==='hip',shed=b.roof==='shed',half=shed?D:D/2;
  for(const side of shed?['F']:['F','B']){const oe=side==='F'?b.oeF:b.oeB,Lv=(half+oe+(shed?b.oeB:0))/co,x0=-b.ogL,x1=W+b.ogR;let pl;
   if(hip)pl=[[-oe,0],[W+oe,0],[W-D/2,Lv],[D/2,Lv]];
   else if(b.ext){pl=h=>{const zs=[H-oe*ta,...(b.brk?b.brk(h):[]),H+half*ta].filter(z=>z>=H-oe*ta-1e-6&&z<=H+half*ta+1e-6).sort((a,c)=>a-c),rt=[];for(let i=0;i<zs.length;i++)for(const e of[-1e-4,1e-4]){if((i===0&&e<0)||(i===zs.length-1&&e>0))continue;const z=zs[i]+e;rt.push([W+b.ext(z,h)-.05,((z-H)/ta+oe)/co])}return[[x0,0],...rt,[x0,Lv]]}}
   else pl=R(x0,0,x1,Lv);
   const plan=h=>ccw(typeof pl==='function'?pl(h):pl),render=h=>(b.valleys||[]).filter(q=>q.side===side).flatMap(q=>{const g=q.poly(h,y=>(y+oe)/co);return RJ==='skjult'&&h>t?off([g],REN):[g]});
   const vy=y=>(y+oe)/co,cut=[];
   const hul=[];for(const h of(b.holes||[]))if(h.side===side){if(h.kv)hul.push(R(h.x0,vy(h.y0+t*si),h.x1,vy(h.y1)));else hul.push(R(h.x0,h.y0<-50?-1:vy(h.y0),h.x1,h.y1>half-.5?Lv+1:vy(h.y1)));cut.push(R(h.x0,h.y0<-50?-1:vy(h.y0),h.x1,h.y1>half-.5?Lv+1:vy(h.y1)))}
   let sk=null;if(RJ==='skjult'){sk=sub([plan(t+td)],[...hul,...render(t+td)]);const i=1.5;if(oe>2.2)cut.push(R(-999,-1,999,i));if(!hip){const gi=o=>Math.min(i,o-td-.4);if(gi(b.ogL)>.2)cut.push(R(x0-1,-1,x0+gi(b.ogL),999));if(gi(b.ogR)>.2&&!b.ext)cut.push(R(x1-gi(b.ogR),-1,x1+1,999))}}
   for(const s of(b.slots||[]))for(const[v,w]of s.v)cut.push(R(s.x0-fit/2,v+oe/co-w/2-fit/2,s.x1+fit/2,v+oe/co+w/2+fit/2));
   let poly=sub([plan(t)],[...cut,...render(t)]);
   const back=side==='B';const mirr=l=>back?l.map(q=>q.map(c=>[W-c[0],c[1]]).reverse()):l;poly=mirr(poly);if(sk)sk=mirr(sk);
   const n=back?[0,si,co]:[0,-si,co],bo=back?[W,D+oe,H-oe*ta]:[0,-oe,H-oe*ta];
   roofPart(b.nm+(shed?'':side==='F'?' for':' bag'),poly,sk,b.rtex,T,bo,back?nX:X,back?[0,-co,si]:[0,co,si],n)}
  if(hip){const oe=b.oeF,Lv=(D/2+oe)/co,pl=[[-oe,0],[D+oe,0],[D/2,Lv]];
   const vc=s=>(b.holes||[]).filter(h=>h.side===s).map(h=>R(h.x0,-1,h.x1,(h.y1+oe)/co)),mk=s=>[sub([pl],[...vc(s),...(RJ==='skjult'&&oe>2.2?[R(-999,-1,999,1.5)]:[])]),RJ==='skjult'?sub([pl],vc(s)):null],[iR,sR]=mk('R'),[iL,sL]=mk('L');
   roofPart(b.nm+' valm',iR,sR,b.rtex,T,[W+oe,0,H-oe*ta],Y,[-co,0,si],[si,0,co]);roofPart(b.nm+' valm',iL,sL,b.rtex,T,[-oe,D,H-oe*ta],nY,[co,0,si],[-si,0,co]);
   /* gratsten over de fire skrå kanter */
   const cg=co*co,gh=Math.acos(cg)/2,s0=td/2/Math.tan(gh)+.06,s1=tr*Math.cos(gh)+.6,rn=D/2+oe,len=Math.hypot(rn*Math.SQRT2,rn*ta),Lx=rn*Math.SQRT2/len,Lz=rn*ta/len,end=W-D<1?Math.max(3,2.2*tr*ta*.6):2.2;
   if(s1-s0>.7&&b.comb!==false)for(const[x,y,a,c]of[[-oe,-oe,1,1],[W+oe,-oe,-1,1],[W+oe,D+oe,-1,-1],[-oe,D+oe,1,-1]]){const u=[a*Math.SQRT1_2,c*Math.SQRT1_2,0],nn=[c*Math.SQRT1_2,-a*Math.SQRT1_2,0],P=(l,s)=>[l*Lx-s*Lz,l*Lz+s*Lx];const top=crest(0,len-end,s1,b.rtex);step(b.sk||cur);
    add({n:'Gratsten',k:'d',poly:[ccw([[0,s0],...top,[len-end,s0]].map(q=>P(...q)))],T,o:[x+nn[0]*td/2,y+nn[1]*td/2,H-oe*ta],u:a*c>0?u:u,v:Z,c:tile(b.rtex)?'roof':'trim'})}}
  /* rygningskam */
  if(!shed&&b.comb!==false){const z=H+half*ta,a=hip?D/2:-b.ogL,e=hip?W-D/2:b.ext?W+(b.cend?b.cend(z):b.ext(z,0))-.1:W+b.ogR,kp=cur;if(RJ==='skjult'&&/Tag$/.test(cur))step(cur.replace(/Tag$/,'Tagsten'));
   for(const k of tile(b.rtex)?[0,1,-1]:[0]){const h0=(Math.abs(k)+.5)*td/ta+.06,top=tr*co+(k?.35:.75);if(top-h0<.7||e-a<5)continue;const e2=k&&b.ext?e-2:e,q=ccw([[a,z+h0],...crest(a,e2,z+top,b.rtex),[e2,z+h0]]);
    add({n:k?'Rygning side':'Rygning',k:'d',poly:sub([q],(b.gaps||[]).map(g=>R(g[0]-.15,z-9,g[1]+.15,z+30))),T,o:[0,D/2-td/2+k*td,0],u:X,v:Z,c:tile(b.rtex)?'roof':'trim'})}step(kp)}}
 const slopeTabs=(L,n)=>n===3?[.18,.5,.82].map(f=>[L*f,Math.min(6,L*.18)]):[.3,.74].map(f=>[L*f,Math.min(6,L*.22)]);

 /* hoved-byggesten: kasse med vægge, dæk, tag */
 function body(b){
  const{T,W,D}=b;let H=b.H;const bl=s=>s===b.omit||(b.blind||[]).includes(s),lid=b.lid&&HID;if(lid)H-=t;const butt=b.butt&&HID,ov=b.tex==='bindingsvaerk'||b.tex2==='bindingsvaerk',od=OD(ov?'bindingsvaerk':b.tex),skin=HID&&!butt,zsp=b.tex2?((b.fl||[]).length>1?b.fl[0]:b.H):0,txt=z=>zsp&&z>=zsp-.01?b.tex2:b.tex;if(!lid&&(b.roof==='gable'||b.roof==='shed')&&!b.vcut){if(!bl('L'))b.ogL=Math.max(b.ogL||0,od);if(!bl('R'))b.ogR=Math.max(b.ogR||0,od)}const pt=b.p||0,ta=Math.tan(pt),co=Math.cos(pt),si=Math.sin(pt),roof=b.roof,om=b.omit,par=b.par||0,key=b.keys||['x'],sm=b.sm||{F:'F',R:'R',B:'B',L:'L'};
  const isG=roof==='gable'||roof==='step',zr=H+D/2*ta,fr=FR(W,D),sides=['F','B','L','R'].filter(s=>s!==om);
  const tx=b.tex==='bindingsvaerk'?'':b.tex;const xt=s=>skin&&!bl(s)?td:0;grp=b.name;
  const eS0=s=>s==='F'||s==='B';const planeZ=y=>isG?H+Math.min(y,D-y)*ta:roof==='shed'?H+y*ta:H;
  /* dæk */
  const decks=[];if(b.base!==false)decks.push({z:0,n:'Bund',base:1});
  if(b.deck&&b.fl)b.fl.forEach((z,i)=>{if(z-t>t+4&&z<H-(roof==='flat'?par+t+4:b.attic?-.01:9))decks.push({z:z-t,n:i===b.fl.length-1&&b.attic?'Loft':'Etagedæk'})});
  if(roof==='flat')decks.push({z:lid?H:H-par-t,n:'Fladt tag',roof:1});
  const attic=decks.find(d=>d.n==='Loft');
  /* vægomrids */
  const Hs={F:H,B:roof==='shed'?H+(D-t)*ta:H};
  const out={F:[R(0,0,W,H)],B:[R(0,0,W,Hs.B)]};
  for(const s of['L','R']){const y=q=>s==='R'?q:D-q;let g;
   if(isG){g=[ccw([[0,0],[D,0],[D,H],[D/2,zr],[0,H]])];if(roof==='step'){const ns=Math.max(3,Math.round(D/2/7)),w=D/2/ns;g=uni(g,...Array.from({length:ns},(_,i)=>[R(i*w,0,D-i*w,H+tr/co+(i+1)*w*ta+1)]))}}
   else if(roof==='shed')g=[ccw([[0,0],[D,0],[D,planeZ(y(D))],[0,planeZ(y(0))]])];
   else g=[R(0,0,D,H)];
   if(b.vcut)g=sub(g,[[[-1,-9],[D+1,-9],[D+1,0],[D,0],[D/2,D/2*b.vcut],[0,0],[-1,0]]]);out[s]=g}
  /* åbninger */
  const ops={};for(const s of['F','B','L','R'])ops[s]=[];
  for(const s of sides){const L=fr[s].L,ws=sm[s];if(b.blind&&b.blind.includes(s))continue;const raw=getOps(key,ws,(b.auto&&b.auto[ws])||[]),zone=(b.zones||[]).filter(z=>z.side===s);
   const fc={key:key[0],keys:key,side:ws,name:b.name,sn:SN[ws],L,out:out[s],raw,H,zone,lv:[m(b.mz||0),...(b.fl||[]).slice(0,b.attic?undefined:99).map(m)],top:m(H),gavl:(isG||roof==='shed')&&!eS0(s)};if(b.auto)faces.push(fc);
   const mg=skin?t+2:t+1.4,rund=o=>o.s==='rund'||o.s==='spids'||o.s==='cirkel',topAt=q=>{const y=s==='R'?q:s==='L'?D-q:0;return(s==='F'?H:s==='B'?Hs.B:planeZ(y))-(roof==='flat'&&!lid?par+t:0)-(eS0(s)?od*ta:0)-1.6},mxA=(o,x)=>rund(o)?Math.min(topAt(x-o.w*.3),topAt(x+o.w*.3)):Math.min(topAt(x-o.w/2),topAt(x+o.w/2));
   const hit=(o,x)=>ops[s].some(q=>Math.abs(q.x-x)<(q.w+o.w)/2+2&&o.z<q.z+q.h+2&&q.z<o.z+o.h+2)||zone.some(q=>x+o.w/2>q.x0-2.2&&x-o.w/2<q.x1+2.2&&o.z<q.z+1&&o.z+o.h>(q.zb||0));
   for(const o0 of [...raw].sort((a,c)=>isD(c)-isD(a))){const o={...o0,x:M(o0.cx),z:M(o0.z),w:M(o0.w),h:M(o0.h),src:o0};delete o0._bad;
    o.w=Math.min(o.w,L-2*mg);const cl=x=>Math.max(mg+o.w/2,Math.min(L-mg-o.w/2,x));o.x=cl(o.x);
    if(!isD(o)&&o.k!=='hul')o.z=Math.max(o.z,1.2);const mx=mxA(o,o.x);if(o.z+o.h>mx){o.z=Math.max(isD(o)?o.z:1.2,mx-o.h);o.h=Math.min(o.h,mx-o.z)}
    if(o.h<2||o.w<1.5){o0._bad='der er ikke plads i højden';continue}
    if(zone.some(q=>o.x>q.x0-1&&o.x<q.x1+1&&o.z<q.z+1&&o.z+o.h>(q.zb||0))){o0._bad='dækket af en tilbygning';continue}
    if(hit(o,o.x)){let ok=false;const w0=o.w,x0=o.x;for(const k of[1,.85,.7,.55]){o.w=w0*k;for(let d=0;d<L&&!ok;d+=.5)for(const g of[1,-1]){const x=x0+d*g;if(x-o.w/2<mg||x+o.w/2>L-mg||hit(o,x)||mxA(o,x)<o.z+o.h-.01)continue;o.x=x;ok=true;break}if(ok)break}
     if(!ok){o0._bad='der er ikke plads på facaden';warn.push(b.name+', '+SN[ws]+': der er ikke plads til alle vinduer og døre');continue}
     o0.cx=+m(o.x).toFixed(3);o0.w=+m(o.w).toFixed(3)}
    ops[s].push(o)}
   for(const z of zone)if(z.pass){const o={k:'hul',s:z.ps||'rekt',x:(z.x0+z.x1)/2,z:z.pz||0,w:Math.min(M(z.pw||.95),z.x1-z.x0-2*t-4),h:Math.min(M(z.ph||2),z.z-3,H-3)};if(o.w>3&&o.h>4)ops[s].push(o)}}
  /* huller, samlinger */
  const cut={F:[],B:[],L:[],R:[]},plus={F:[],B:[],L:[],R:[]};
  for(const s of sides)for(const o of ops[s])cut[s].push(...(skin&&!bl(s)?hInd(o):S.direct&&!isD(o)&&o.k!=='hul'?panes(o):[shape(o)]));
  const corner=(a,as,b2,bs,h)=>{if(butt){cut[b2].push(R(bs<1?-1:bs-t,-99,bs<1?t+.05:bs+1,999));return}let n=Math.max(3,Math.round(h/7));if((n%2===0)!==(roof==='step'))n++;for(let i=0;i<n;i++){const own=i%2,sd=own?a:b2,q=own?as:bs;const z0=i?h*i/n-fit/2:-1,z1=i<n-1?h*(i+1)/n+fit/2:h+(own?1:t*ta+2);cut[sd].push(R(q<1?-1:q-t,z0,q<1?t:q+1,z1))}};
  if(om!=='L'){corner('F',0,'L',D,Hs.F);corner('B',W,'L',0,Hs.B)}
  if(om!=='R'){corner('F',W,'R',0,Hs.F);corner('B',0,'R',D,Hs.B)}
  for(const s of sides)for(const x of((b.xslots||{})[s]||[]))cut[s].push(R(x[0]-fit/2,x[1]-fit/2,x[2]+fit/2,x[3]+fit/2));
  if(b.endTabs)for(const[z0,z1]of b.endTabs){if(!b.noT||!b.noT.F)plus.F.push(R(W-.5,z0,W+t,z1));if(!b.noT||!b.noT.B)plus.B.push(R(-t,z0,.5,z1))}
  /* indervægge */
  const rooms=[];const wx=[];if(b.nw&&b.deck){const av=[...ops.F.map(o=>[o.x-o.w/2-1,o.x+o.w/2+1]),...ops.B.map(o=>[W-o.x-o.w/2-1,W-o.x+o.w/2+1])];for(let i=1;i<=b.nw;i++){const q=avoid(W*i/(b.nw+1),t/2,av,t+6,W-t-6);if(q!=null&&!wx.some(c=>Math.abs(c-q)<t+4))wx.push(q)}wx.sort((a,c)=>a-c)}
  const x1i=om==='R'?W:W-t;
  decks.forEach((d,di)=>{let poly=[R(t+.05,t+.05,om==='R'?W-.05:W-t-.05,D-t-.05)];const add2=[];
   if(!butt&&!(lid&&d.roof))for(const s of sides){if(HID&&(b.blind||[]).includes(s))continue;const L=fr[s].L,av=ops[s].filter(o=>o.z-1<d.z+t&&o.z+o.h+1>d.z).map(o=>[o.x-o.w/2-.8,o.x+o.w/2+.8]);for(const x of((b.xslots||{})[s]||[]))av.push([x[0]-1.2,x[2]+1.2]);
    for(const[c,w]of tabs(L,av,t+2.5)){const top=(s==='F'||s==='B'?Hs[s]:H)-(d.z+t)<1.6?d.z+t+99:d.z+t+fit/2;cut[s].push(R(c-w/2-fit/2,d.base?-1:d.z-fit/2,c+w/2+fit/2,Math.min(top,(s==='F'||s==='B')?top:d.z+t+fit/2)));
     const a=c-w/2,e=c+w/2;add2.push(s==='F'?R(a,0,e,t+.5):s==='B'?R(W-e,D-t-.5,W-a,D):s==='R'?R(W-t-.5,a,W,e):R(0,D-e,t+.5,D-a))}}
   if(lid&&d.roof){const e=s=>bl(s)?0:td+.4;poly=[R(-e('L'),-e('F'),W+e('R'),D+e('B'))]}poly=uni(poly,...add2.map(q=>[q]));const hs=[];
   if(!d.roof&&d.n!=='Loft')for(const x of wx)for(const f of[.3,.75])hs.push(R(x-t/2-fit/2,D*f-3-fit/2,x+t/2+fit/2,D*f+3+fit/2));
   if(S.led&&!d.roof&&W>16&&D>16){const e=[t,...wx,x1i];for(let i=1;i<e.length;i++)if(e[i]-e[i-1]>S.led+5)hs.push(circ((e[i]+e[i-1])/2,D/2,S.led/2));if(W>30&&D>26&&S.cable)hs.push(circ(t+6.5,D-t-6.5,2.5))}
   for(const q of(b.ds||[]))if(d.roof||b.dsBase)hs.push(q);
   if(d.hatch)hs.push(d.hatch);
   poly=sub(poly,hs);step(b.pre+(d.base?'Bund og vægge':d.roof?'Tag':'Etagedæk og indervægge'));
   add({n:d.n,poly,sc:d.roof?tex(b.rtex,poly,tf):[],T,o:[0,0,d.z+t],u:X,v:Y,c:d.roof?(lid?'roof':'r:'+b.rtex):'floor'})});
  if(wx.length){const cz=decks.filter(d=>!d.roof),top=decks.find(d=>d.roof);cz.forEach((d,i)=>{if(d.n==='Loft')return;const z0=d.z+t,z1=(cz[i+1]||top||{z:H-7}).z-.1;if(z1-z0<8)return;for(const x of wx){step(b.pre+'Etagedæk og indervægge');const dw=M(.9),dh=Math.min(M(2),z1-z0-3);let q=uni([R(t+.1,z0,D-t-.1,z1)],[R(D*.3-3,z0-t,D*.3+3,z0+.5)],[R(D*.75-3,z0-t,D*.75+3,z0+.5)]);const dx=D*.525;if(D>30)q=sub(q,[R(dx-dw/2,z0-.01,dx+dw/2,z0+dh)]);add({n:'Indervæg',poly:q,T,o:[x+t/2,0,0],u:Y,v:Z,c:'floor'})}})}
  /* spær og tagtapper */
  const slots=[],holes=[...(b.holes||[])];
  if(isG||roof==='shed'||roof==='hip'){
   const L=(roof==='shed'?D:D/2)/co,tv0=b.tabs===false||!TAB?[]:slopeTabs(L,roof==='shed'?3:2),hit=(x0,x1,v,w,side)=>holes.some(h=>h.side===side&&x1>h.x0-.5&&x0<h.x1+.5&&v*co-w/2<h.y1+1&&v*co+w/2>h.y0-1)||(b.valleys||[]).some(q=>q.side===side&&x1>q.x0-9&&x0<q.x1+9&&v*co-w/2-1.5<Math.max(q.line(x0,t),q.line(x1,t)));
   const mk=(x0,x1,side)=>tv0.filter(([v,w])=>!hit(x0,x1,v,w,side)&&!hit(x0,x1,v,w,'F')&&!(roof!=='shed'&&hit(x0,x1,v,w,'B')));
   const tabP=(v,w,mir)=>{const q=[[v-w/2,-.4],[v+w/2,-.4],[v+w/2,t],[v-w/2,t]].map(([a,n])=>[a*co-n*si,H+a*si+n*co]);return ccw(mir?q.map(c=>[D-c[0],c[1]]):q)};
   if(roof!=='step'&&roof!=='hip')for(const s of['L','R'])if(s!==om){const x0=s==='L'?0:W-t,vs=mk(x0,x0+t);slots.push({x0,x1:x0+t,v:vs});for(const[v,w]of vs){if(roof==='shed')plus[s].push(tabP(v,w,s==='L'));else plus[s].push(tabP(v,w),tabP(v,w,true))}}
   let xs=[];const lo=roof==='hip'?D/2:roof==='step'?t:t+12,hi=roof==='hip'?W-D/2:roof==='step'?W-t:W-(om==='R'?4:t+12);
   if(b.truss!==false&&!b.vcut){if(hi-lo<t+3){if(roof==='hip')xs=[W/2-t/2]}else{const n=Math.max(roof==='gable'?1:2,Math.round((hi-lo)/50)+1);if(n===1)xs=[(lo+hi)/2-t/2];else for(let i=0;i<n;i++)xs.push(lo+(hi-lo-t)*i/(n-1));if(roof!=='step'&&roof!=='hip'&&W<45)xs=W>26?[W/2-t/2]:[]}}
   const lan=(b.gapT||[]);xs=xs.map(x=>{const q=avoid(x+t/2,t/2,lan,lo,hi);return q==null?null:q-t/2}).filter(x=>x!=null);
   const zb=attic?attic.z+t:Math.max(H-6,t+2),cap=roof==='hip'&&hi-lo<t+3?zr-t/2*ta-.1:1e6;
   for(const x of xs){const vs=roof==='hip'&&cap<1e6?[]:mk(x,x+t);slots.push({x0:x,x1:x+t,v:vs});
    let g=roof==='shed'?[[t+.1,zb],[D-t-.1,zb],[D-t-.1,planeZ(D-t-.1)],[t+.1,planeZ(t+.1)]]:[[t+.1,zb],[D-t-.1,zb],[D-t-.1,H+(t+.1)*ta],[D/2,zr],[t+.1,H+(t+.1)*ta]];
    let q=[ccw(g)];if(cap<1e6)q=isec(q,[R(-9,-9,D+9,cap)]);const inn=off(q,-Math.max(4,t*1.7)).filter(c=>Math.abs(area(c))>30);
    q=uni(q,...vs.flatMap(([v,w])=>roof==='shed'?[[tabP(v,w)]]:[[tabP(v,w)],[tabP(v,w,true)]]));if(inn.length)q=sub(q,inn);
    step(b.pre+'Spær');add({n:'Spær',poly:q,T,o:[x+t,0,0],u:Y,v:Z,c:'floor'})}}
  /* vægge ud */
  for(const s of sides){const f=fr[s];let poly=sub(uni(out[s],...plus[s].map(q=>[q])),cut[s]);
   let area0=out[s],sur=[],sc=[];const nb=(b.blind&&b.blind.includes(s));
   if(b.sur&&!nb)for(const o of ops[s])if(o.k!=='hul'){const sh=skin?(off([shape(o)],Math.max(.02,LU/2))[0]||shape(o)):shape(o),wd=b.sur==='ramme'?1.2:2.1,of=off([sh],wd);sur.push(...of);if(b.sur==='ramme')sc.push(...of.map(c=>[...c,c[0]]));else{sc.push(...of.map(c=>[...c,c[0]]));let acc=0;for(let i=0;i<sh.length;i++){const a=sh[i],c=sh[(i+1)%sh.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=(c[1]-a[1])/l,ny=-(c[0]-a[0])/l;for(let q=1.5-acc;q<l;q+=1.5){const x=a[0]+(c[0]-a[0])*q/l,y=a[1]+(c[1]-a[1])*q/l;sc.push([[x+nx*.05,y+ny*.05],[x+nx*wd,y+ny*wd]])}acc=(acc+l)%1.5}}}
   const segs=[];for(const l of sc)for(let i=1;i<l.length;i++)segs.push([l[i-1],l[i]]);
   const lines=nb?[]:[...clip(segs,poly),...tex(tx,sub(poly,sur),tf)];
   const sides2={F:['L','R'],R:['F','B'],B:['R','L'],L:['B','F']}[s],eS=s==='F'||s==='B',fz=(n,end)=>(b.zones||[]).some(z=>z.side===n&&z.sec&&(end?z.x1>fr[n].L-1:z.x0<1)),xa=eS&&!fz(sides2[0],1)?xt(sides2[0]):0,xb=eS&&!fz(sides2[1],0)?xt(sides2[1]):0,secs=(b.zones||[]).filter(z=>z.side===s&&z.sec).flatMap(z=>z.sec),topS=s==='B'&&roof==='shed'?H+D*ta-.05:H-(roof==='flat'?0:td*ta+.08);
   step(b.pre+(b.vcut?'Tagrytter':'Bund og vægge'));
   if(skin&&!nb){add({n:'Væg '+SN[sm[s]],poly,T,o:f.o,u:f.u,v:f.v,c:roof==='step'||roof==='flat'?b.col||'w:'+(b.tex2||b.tex):'floor'});
    let g=eS||roof==='hip'?[R(-xa,0,f.L+xb,topS)]:out[s];g=sub(g,[...ops[s].filter(o=>!(b.zones||[]).some(z=>z.pass&&z.side===s&&o.k==='hul'&&o.x>z.x0&&o.x<z.x1)).flatMap(hUd)]);if(secs.length)g=sub(g,secs);
    step(b.pre+'Facader');for(const[q,tk]of zsp?[[isec(g,[R(-99,-99,f.L+99,zsp)]),b.tex],[isec(g,[R(-99,zsp,f.L+99,9999)]),b.tex2]]:[[g,b.tex]]){const pg=q.filter(c=>Math.abs(area(c))>.5);if(pg.length)add({n:'Facade '+SN[sm[s]],k:'d',poly:pg,sc:[...clip(segs,pg),...tex(tk==='bindingsvaerk'?'':tk,sub(pg,sur),tf)],T,o:f.o.map((c,i)=>c+f.n[i]*td),u:f.u,v:f.v,c:b.col||'w:'+tk})}}
   else add({n:'Væg '+SN[sm[s]],poly,sc:lines,T,o:f.o,u:f.u,v:f.v,c:b.col||'w:'+b.tex});
   ops[s].forEach(o=>{step(b.pre+'Vinduer og døre');insert(o,'',T,f,f.n,skin&&!nb);if(o.sh&&!isD(o)){const w=o.w/2,xs=[-1,1].map(q=>o.x+q*(o.w/2+w/2+.4)),no=x=>x-w/2<.2||x+w/2>f.L-.2||ops[s].some(k=>k!==o&&o.z<k.z+k.h&&k.z<o.z+o.h&&Math.abs(k.x-x)<(k.w+w)/2+.3+(k.sh&&!isD(k)?k.w/2+.4:0))||(b.zones||[]).some(z=>z.side===s&&o.z<z.z&&x+w/2>z.x0-.5&&x-w/2<z.x1+.5);if(xs.some(no)){warn.push(b.name+': skodder er udeladt, hvor der ikke er plads mellem vinduerne');return}for(const x of xs){const r=R(x-w/2,o.z,x+w/2,o.z+o.h);const ins=off([r],-.7);add({n:'Skodde',k:'d',poly:[r],sc:[...ins.map(c=>[...c,c[0]]),...tex('klink',ins,.6)],T,o:f.o.map((c,i)=>c+f.n[i]*(td+OD(txt(o.z)))),u:f.u,v:f.v,c:'shut'})}}});
   if(ov&&!nb&&(eS0(s)&&b.tex2&&b.tex!=='bindingsvaerk'&&zsp>=Hs[s]?0:1)){const L=f.L,bw=Math.max(1.5,M(.15)),bs=[],low=(skin?2:1)*td*ta+.15,ht=s==='F'||s==='B'?Hs[s]-low:H-low;const po=[0,L-bw];for(const o of ops[s]){po.push(o.x-o.w/2-bw,o.x+o.w/2);bs.push(R(o.x-o.w/2-bw,o.z-bw,o.x+o.w/2+bw,o.z),R(o.x-o.w/2-bw,o.z+o.h,o.x+o.w/2+bw,o.z+o.h+bw))}
     po.sort((a,c)=>a-c);const all=[];po.forEach((x,i)=>{if(i){const g=x-po[i-1];const n=Math.floor(g/M(1.25));for(let k=1;k<n;k++)all.push(po[i-1]+g*k/n)}all.push(x)});const mx=isG?zr:roof==='shed'?H+D*ta:H;
     for(const x of all)bs.push(R(x,0,x+bw,s==='F'||s==='B'?ht:mx));
     for(const z of[0,...(b.fl||[]).map(z=>z-bw),ht-bw])if(z<ht)bs.push(R(0,z,L,z+bw));
     const lv=[0,...(b.fl||[]).filter(z=>z<ht-8),ht];for(let i=1;i<lv.length;i++){const a=lv[i-1],e=lv[i],w=Math.min(M(1.3),L*.2);const dg=(x0,x1)=>{const l=Math.hypot(x1-x0,e-a),nx=(e-a)/l*bw/2,ny=(x1-x0)/l*bw/2;return ccw([[x0-nx,a+ny],[x0+nx,a-ny],[x1+nx,e-ny],[x1-nx,e+ny]])};bs.push(dg(w,bw/2),dg(L-w,L-bw/2))}
     let g=uni(...bs.map(q=>[q]));if(isG||roof==='shed')if(s==='L'||s==='R'){g=uni(g,sub(out[s],off(out[s],-bw)));if(zr-H>14)g=uni(g,[R(0,H+(zr-H)*.45,L,H+(zr-H)*.45+bw)])}
     g=isec(g,s==='F'||s==='B'||roof==='hip'?[R(0,0,L,ht)]:[ccw(roof==='step'?[[0,0],[D,0],[D,H],[D/2,zr],[0,H]]:out[s][0])]);
     if(skin){const hx=H-2*td*ta-.15;const zq=(n,end)=>(b.zones||[]).some(z=>z.side===n&&z.sec&&(end?z.x1>fr[n].L-1:z.x0<1)),pv={F:'L',R:'F',B:'R',L:'B'}[s],nx={F:'R',R:'B',B:'L',L:'F'}[s];if(!bl(pv)&&!zq(pv,1))g=uni(g,[R(-td,0,.1,hx)]);if(!bl(nx)&&!zq(nx,0))g=uni(g,[R(L-.1,0,L+td,hx)])}g=sub(g,ops[s].flatMap(o=>off([shape(o)],Math.max(.02,LU/2))));{const q=(b.zones||[]).filter(z=>z.side===s&&z.sec).flatMap(z=>z.sec);if(q.length)g=sub(g,q)}
     if(zsp){if(b.tex!=='bindingsvaerk')g=isec(g,[R(-99,zsp,L+99,9999)]);else if(b.tex2!=='bindingsvaerk')g=isec(g,[R(-99,-99,L+99,zsp)])}
     step(b.pre+'Bindingsværk');add({n:'Bindingsværk '+SN[sm[s]],k:'d',poly:g.filter(q=>Math.abs(area(q))>1),T,o:f.o.map((c,i)=>c+f.n[i]*od),u:f.u,v:f.v,c:'timber'})}}
  if(b.auto)faces.slice(-sides.length).forEach(f=>f.dim=[W,D]);
  /* tag */
  if(roof!=='flat'&&roof!=='none'){step(b.pre+(b.vcut?'Tagrytter':'Tag'));const sg=roof==='step';panels({T,W,D,H,p:pt,roof,oeF:b.oeF||0,oeB:b.oeB||0,ogL:sg?-t:b.ogL||0,ogR:om==='R'?0:sg?-t:b.ogR||0,holes,valleys:b.valleys,slots,gaps:b.gaps,ext:om==='R'?(b.ext||(()=>0)):null,brk:b.brk,rtex:b.rtex,nm:'Tag',comb:b.comb})}
 }
 const zs0=(a,b,f)=>[f(a),f(b)].sort((x,y)=>x-y);
 /* tværsnit af en tilbygning, som facadepladen skal gå uden om */
 function section([a,b],H,tn,p,o,od,ext,top){const sw=Math.sin(p),cw=Math.cos(p),hw=(b-a)/2,q=[[R(a-od-.08,-5,b+od+.08,H)]],P=(d,h,m)=>m?[b-(d-h*sw),H+d*tn+h*cw]:[a+d-h*sw,H+d*tn+h*cw];
  const lag=RJ==='skjult'?[[0,t,o>2.2?1.5*cw:0],[t,t+td,0]]:[[0,t,0]];
  for(const[h0,h1,ind]of lag){let run=null;const n=80,d0=-o+ind;for(let i=0;i<=n+1;i++){const d=d0+(hw-d0)*i/n,ok=i<=n&&ext(H+d*tn,h1)>-od-.7;if(ok&&!run)run=[d,d];else if(ok)run[1]=d;else if(run){const[x,y]=run;{const X=x>d0+.01?x-.35:x,Y=y<hw-.01?y+.35:y;if(y-x>.05)for(const m of[0,1])q.push(off([ccw([P(X,h0,m),P(Y,h0,m),P(Y,h1,m),P(X,h1,m)])],.1))}run=null}}}
  const c=(a+b)/2,zr=H+hw*tn;if(top)q.push([R(c-hw*.02-1.5*td-.2,zr-.5,c+hw*.02+1.5*td+.2,zr+tr*cw+1.4)]);return uni(...q)}
 /* udbygning vinkelret på en tagfods-side */
 function wing(mb,w){const ta=Math.tan(mb.p||0),co=Math.cos(mb.p||0),si=Math.sin(mb.p||0),W=mb.W,D=mb.D,hip=mb.roof==='hip',flat=hip||mb.roof==='flat'||(mb.roof==='shed'&&w.side==='B'),H=flat?(mb.roof==='shed'?mb.H+(D-t)*ta:mb.H):mb.H,oe=flat&&!hip?0:w.side==='F'?mb.oeF:mb.oeB;
  const zmax=flat?H-oe*ta-tr*1.6-1.5:mb.H+(mb.roof==='shed'?D:D/2)*ta-.6;const H2=Math.min(w.H,H,flat?zmax-w.w/2*.3:H);let tw=Math.min(Math.tan(w.p),(zmax-H2)/(w.w/2));if(tw<.12)tw=.12;const pw=Math.atan(tw),zt=H2+w.w/2*tw+tr/Math.cos(pw)+1.6,low=flat||zt<H-oe*ta-.2;
  const kx=mb.roof==='step'?t+1.1:0,x0=Math.max(kx,Math.min(W-w.w-kx,w.x0)),x1=x0+w.w;
  const cw=Math.cos(pw),sw=Math.sin(pw),tk=Math.hypot(tw/ta,1/cw)*cw;
  /* h = lagets overside. Fladernes oversider mødes i én ret linje, og det øverste lag trækkes lidt tilbage til en rende */
  const yv=(z,h)=>(z+h*cw-H-h/co)/ta,ext=(z,h)=>{if(low)return 0;const y=yv(z,h);if(y>=-oe-h*si-1e-3)return y-(RJ==='skjult'&&h>t?REN*tk:0);return z+tr/cw<H-oe*ta-.3?0:-oe-tr*si-.3};
  const brk=h=>low?[]:[H+h/co-h*cw+(-oe-h*si)*ta,H-oe*ta-.3-tr/cw];
  const ez=[];const dz=[0,...(mb.fl||[]).map(z=>z-t),...(w.fl||[]).map(z=>z-t)];for(let z=t+3;z<H2-7&&ez.length<4;z+=2)if(!dz.some(d=>z<d+t+1.5&&z+5>d-1.5)){ez.push([z,z+5]);z+=Math.max(9,H2*.3)}
  mb.xslots=mb.xslots||{};(mb.xslots[w.side]=mb.xslots[w.side]||[]);const sx=w.side==='F'?x=>x:x=>W-x;
  for(const[a,c]of ez)for(const q of[[x0,x0+t],[x1-t,x1]]){if(q[0]<t+1||q[1]>W-t-1)continue;const s=q.map(sx).sort((a,b)=>a-b);mb.xslots[w.side].push([s[0],a,s[1],c])}
  const cend=z=>{if(low)return 0;const y=(z-H-tr/co)/ta-.3;return y>0?y:Math.min(0,ext(z,tr))};
  const zs=[sx(x0),sx(x1)].sort((a,b)=>a-b);(mb.zones=mb.zones||[]).push({side:w.side,x0:zs[0],x1:zs[1],sec:section(zs0(x0,x1,sx),H2,tw,pw,w.b.oeF||0,Math.max(OD(w.b.tex),OD(mb.tex2==='bindingsvaerk'?mb.tex2:mb.tex)),ext,cend(H2+w.w/2*tw)>-1),z:low?zt:H,pass:1,pz:w.pz||0,ps:w.ps});
  const ow=w.b.oeF||0;if(!low)(mb.valleys=mb.valleys||[]).push({side:w.side,x0,x1,line:(x,h)=>(H2+Math.min(x-x0,x1-x)*tw+h/cw-H-h*co)/ta,poly:(h,v)=>{const q=(d)=>v((H2+d*tw+h/cw-H-h*co)/ta),a=-ow-h*sw;return ccw([[x0+a,-500],[x1-a,-500],[x1-a,q(a)],[(x0+x1)/2,q(w.w/2)],[x0+a,q(a)]])}});
  if(!low)(mb.gapT=mb.gapT||[]);
  const L=w.l,T=comp(mb.T,w.side==='F'?{a:PI/2,x:x1,y:-L,z:0}:{a:-PI/2,x:x0,y:D+L,z:0});
  return{...w.b,T,W:L,D:w.w,H:H2,p:pw,roof:'gable',omit:'R',ext,brk,cend,endTabs:ez,noT:w.side==='F'?{F:x1>W-t-1,B:x0<t+1}:{F:x0<t+1,B:x1>W-t-1},sm:w.side==='F'?{F:'R',L:'F',B:'L'}:{F:'L',L:'B',B:'R'}}}
 function dormer(mb,d){const ta=Math.tan(mb.p),co=Math.cos(mb.p),si=Math.sin(mb.p),half=mb.roof==='shed'?mb.D:mb.D/2,zrm=mb.H+half*ta,w=d.w,yd=d.y,zb=y=>mb.H+y*ta,zt=y=>zb(y)+tr/co;const Hd=Math.min(zt(yd)+d.h,zrm-1.5),tw=Math.max(.1,Math.min(Math.tan(d.p),(zrm-.5-Hd)/(w/2))),pd=Math.atan(tw),X2=(Hd-mb.H-tr/co)/ta-yd;if(X2<t+2)return;
  const x0=d.x0,x1=x0+w;(mb.holes=mb.holes||[]).push({kv:1,side:d.side,x0:x0-.08,x1:x1+.08,y0:yd,y1:yd+X2+tr*si+.1});
  const T=comp(mb.T,d.side==='F'?{a:PI/2,x:x1,y:yd,z:0}:{a:-PI/2,x:x0,y:mb.D-yd,z:0});
  return()=>{grp='Kviste';step('Kviste');const z0=zb(yd),fo=ccw([[0,z0],[w,z0],[w,Hd],[w/2,Hd+w/2*tw],[0,Hd]]);const o={k:'vin',s:d.s,c:2,r:2,x:w/2,w:w-2*t-1.6,z:zt(yd)+1.2,h:Hd-zt(yd)-2.6};let poly=[fo];const f={o:[0,w,0],u:nY,v:Z,n:nX};
   if(o.w>2&&o.h>2){poly=sub(poly,S.direct?panes(o):[shape(o)]);insert(o,'i kvist',T,f,nX)}
   add({n:'Kvist front',poly,sc:tex(d.tex,poly,tf),T,o:f.o,u:f.u,v:f.v,c:'wall'});
   const ck=[[t+.05,zb(yd+t)],[X2,zb(yd+X2)],[X2,Hd],[t+.05,Hd]];
   add({n:'Kvist side',poly:[ccw(ck)],T,o:[0,0,0],u:X,v:Z,c:'wall'});add({n:'Kvist side',poly:[ccw(ck.map(c=>[-c[0],c[1]]))],T,o:[0,w,0],u:nX,v:Z,c:'wall'});
   panels({T,W:0,D:w,H:Hd,p:pd,roof:'gable',oeF:M(.15),oeB:M(.15),ogL:M(.2),ogR:0,ext:z=>(z-mb.H-tr/co)/ta-yd,rtex:mb.rtex,nm:'Kvisttag',cend:z=>(z-mb.H-tr/co)/ta-yd-.3})}}
 function chimney(mb,c){const ta=Math.tan(mb.p||0),co=Math.cos(mb.p||0),D=mb.D,flat=mb.roof==='flat',zt=y=>flat?mb.H-(mb.par||0):mb.roof==='shed'?mb.H+y*ta+tr/co:mb.H+Math.min(y,D-y)*ta+tr/co,n=Math.max(2,Math.round(c.w/t)),w=n*t,y0=c.y-c.d/2,y1=c.y+c.d/2,top=(flat?mb.H:mb.roof==='shed'?zt(y1):mb.H+D/2*ta+tr/co)+c.h,x0=c.x-w/2;
  (mb.gaps=mb.gaps||[]).push([x0,x0+w]);const pf=[[y0,zt(y0)],...(!flat&&mb.roof!=='shed'&&y0<D/2&&y1>D/2?(mb.roof!=='hip'&&c.d/2>tr*Math.sin(mb.p)+.6?[-1,0,1].map(q=>[D/2+q*tr*Math.sin(mb.p),q?zt(D/2+q*tr*Math.sin(mb.p)):mb.H+D/2*ta+.12]):[[D/2,zt(D/2)]]):[]),[y1,zt(y1)],[y1,top],[y0,top]];
  return()=>{grp='Skorsten';step('Skorstene');for(let i=0;i<n;i++)add({n:'Skorsten lag',poly:[ccw(pf)],sc:i===n-1||i===0?tex('mursten',[ccw(pf)],tf*.8):[],T:mb.T,o:[x0+(i+1)*t,0,0],u:Y,v:Z,c:'brick'});
   add({n:'Skorsten krone',k:'d',poly:sub([R(x0-.7,y0-.7,x0+w+.7,y1+.7)],[R(c.x-1,c.y-1,c.x+1,c.y+1)]),T:mb.T,o:[0,0,top+td],u:X,v:Y,c:'trim'})}}
 function stair(T,h,w,run,rise){const n=Math.max(1,Math.round(h/rise)),r=h/n,q=[[0,0],[0,h]];for(let i=0;i<n;i++)q.push([run*(i+1),h-r*i],[run*(i+1),h-r*(i+1)]);if(h>18){q[0]=[0,h-r*1.8-1];q.push([run*(n-1.6),0])}const k=Math.max(1,Math.round(w/t));for(let i=0;i<k;i++)add({n:'Trappe lag',poly:[ccw(q)],T,o:[0,i*t,0],u:X,v:Z,c:'base'});return{w:k*t,L:run*n}}
 function rail(L,h,dz=0,kind){const s=.9,n=Math.max(1,Math.round(L/(kind==='stakit'?2.4:9))),q=[],Zq=x=>dz*x/L;for(let i=0;i<=n;i++){const x=(L-s)*i/n;q.push([[x,Zq(x)],[x+s,Zq(x+s)],[x+s,Zq(x+s)+h+(kind==='stakit'?.6:0)],[x,Zq(x)+h+(kind==='stakit'?.6:0)]])}for(const f of kind==='stakit'?[.2,.8]:[.5,1]){const z=h*f;q.push([[0,z-s],[L,dz+z-s],[L,dz+z],[0,z]])}return uni(...q.map(c=>[ccw(c)]))}
 function sign(T,f,str,x,z,h,ov){if(!str)return;const w=Math.min(f.L-4,str.length*h*.62+3);step('Skilte og detaljer');grp='Skilt';const r=R(x-w/2,z-h/2,x+w/2,z+h/2);add({n:'Skilt',k:'d',poly:[r],sc:[...off([r],-.5).map(c=>[...c,c[0]]),...text(str,x,z,h*.52,w-2.4)],T,o:f.o.map((c,i)=>c+f.n[i]*(td+(ov||0))),u:f.u,v:f.v,c:'sign'})}
 function canopy(mb,c){/* halvtag på konsolramme langs forsiden */const a=rad(9),ta=Math.tan(a),co=Math.cos(a),si=Math.sin(a),y1=-OD(mb.tex)-.1,dc=c.d,zt=y=>c.z+y*ta,xs=[];const av=c.av,n=Math.max(2,Math.round(c.w/32)+1);for(let i=0;i<n;i++){const q=avoid(c.x0+4+(c.w-8)*i/(n-1),t/2,[...av,...xs.map(x=>[x-t-3,x+t+3])],c.x0+t,c.x0+c.w-t);if(q!=null)xs.push(q)}
  return()=>{grp='Halvtag';step('Halvtag');const Lv=(dc+y1+2)/co,vs=TAB?[Lv*.3,Lv*.75]:[],y0=-dc-2;for(const x of xs){const tb=vs.map(v=>[[v-2,-.3],[v+2,-.3],[v+2,t],[v-2,t]].map(([q,k])=>[y0+q*co-k*si,zt(y0)+q*si+k*co]));const pw=2.4,py=-dc;let q=uni([ccw([[py,zt(py)-2.6],[y1,zt(y1)-2.6],[y1,zt(y1)],[py,zt(py)]])],[R(py,0,py+pw,zt(py))],[R(y1-1.8,zt(y1)-Math.min(12,c.z*.5),y1,zt(y1)-.5)],[ccw([[py+pw-.5,zt(py)-8.5],[py+8.5,zt(py)-1],[py+6,zt(py)-1],[py+pw-.5,zt(py)-6]])],...tb.map(q=>[ccw(q)]));add({n:'Halvtagsramme',poly:q,T:mb.T,o:[x+t/2,0,0],u:Y,v:Z,c:'timber'})}
   let pl=sub([R(c.x0,0,c.x0+c.w,Lv)],xs.flatMap(x=>vs.map(v=>R(x-t/2-fit/2,v-2-fit/2,x+t/2+fit/2,v+2+fit/2))));roofPart('Halvtag',pl,RJ==='skjult'?[R(c.x0,0,c.x0+c.w,Lv)]:null,'staal',mb.T,[0,y0,zt(y0)],X,[0,co,si],[0,-si,co])}}
 /* Byg selv: fløje, kasser og tårne på en hvilken som helst side af hovedhuset. Alt regnes i hovedhusets eget koordinatsystem */
 function extras(b,list,q){const main=[],later=[],used={F:[],B:[],L:[],R:[]},W=b.W,D=b.D,ta=Math.tan(b.p||0),co=Math.cos(b.p||0),si=Math.sin(b.p||0),sm=b.sm||{F:'F',R:'R',B:'B',L:'L'},inv={};for(const k in sm)inv[sm[k]]=k;const odm=OD(b.tex2==='bindingsvaerk'?b.tex2:b.tex),gab=b.roof==='gable'||b.roof==='step',flat=b.roof==='flat',ridge=b.H+D/2*ta+tr/co;
  const under=(s,a,c)=>flat?b.H:b.roof==='shed'?(s==='B'?b.H+D*ta:s==='F'?b.H-b.oeF*ta:b.H+Math.max(0,a)*ta):s==='F'||s==='B'||b.roof==='hip'?b.H-b.oeF*ta:b.H+Math.min(a,D-c)*ta;
  const comp2=m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,sm[v]])),sx=(s,x)=>s==='B'?W-x:s==='L'?D-x:x,zs=q.zs||0;
  const ord=list.map((e,i)=>({...e,i})).sort((a,c)=>'FBLR'.indexOf(inv[a.side])-'FBLR'.indexOf(inv[c.side]));
  for(const e of ord){const s=inv[e.side],eb=s==='F'||s==='B',L=eb?W:D,nm=({floej:'Fløj',kasse:'Udbygning',taarn:'Tårn'}[e.kind])+' '+(e.i+1),ew=e.kind==='taarn'?Math.min(e.w,m(L)+4):e.w,w=e.kind==='floej'?Math.min(M(ew),eb?L:L-2.4):Math.min(M(ew),L),l=e.kind==='taarn'?w:M(e.l),oe=M(e.kind==='taarn'?.15:.3),ode=OD(e.tex),mar=ode+oe+2.5;
   const av=[...used[s]];if(!eb){if(used.F.some(u=>s==='R'?u[1]>W-1:u[0]<1))av.push([-99,mar]);if(used.B.some(u=>s==='R'?u[1]>W-1:u[0]<1))av.push([D-mar,D+99])}
   const want=(L-w)*e.pos/100+w/2,c=avoid(want,w/2,av,-.01,L+.01);if(c==null){warn.push(nm+': der er ikke plads på den side. Gør den smallere, eller vælg en anden side');continue}
   const q0=Math.max(0,c-w/2),q1=Math.min(L,c+w/2);used[s].push([q0-mar,q1+mar]);
   const fl=Array.from({length:e.nf},(_,k)=>M(zs+(k+1)*e.fh)),wz={zs,fh:e.fh,nf:e.nf,w:e.ww,h:e.wh,sill:.85,s:e.ws,c:2,r:e.wh>1.6?4:3},base={name:nm,keys:['t'+e.id],pre:nm+': ',tex:e.tex,rtex:e.rtex,sur:e.sur,deck:S.deck,fl,mz:M(zs)};
   const front=(len,n,door)=>autoF(len,{...wz,n:Math.max(n,door?1:0),door:door?Math.ceil(Math.max(n,1)/2):0}),ns=Math.max(1,Math.round(m(l)/2.8));
   if(e.kind==='floej'&&eb){const x=wing(b,{side:s,x0:q0,w,l,H:M(zs+e.nf*e.fh+.3),p:rad(e.pitch),fl,pz:M(zs),b:{...base,attic:true,oeF:oe,oeB:oe,ogL:Math.max(M(.35),ode+.6)}});x.sm=comp2(x.sm);x.auto={[x.sm.L]:front(m(w),e.n,e.dor),[x.sm.F]:autoF(m(l),{...wz,n:ns}),[x.sm.B]:autoF(m(l),{...wz,n:ns})};main.push(x)}
   else if(e.kind==='floej'){/* fløj i forlængelse af huset */
    let tc=Math.tan(rad(e.pitch)),Hc=M(zs+e.nf*e.fh+.3);const lim=t2=>{const cc=Math.cos(Math.atan(t2)),h=tr/cc;if(!gab)return under(s,q0,q1)-w/2*t2-h-1.6;const u=y=>b.H+Math.min(y,D-y)*ta;let r=1e9;for(let k=0;k<=20;k++){const d=-oe-h+(w+2*oe+2*h)*k/20,y=q0+d;r=Math.min(r,u(y)-(Math.min(d,w-d)*t2)-h-(Math.abs(d-w/2)<2?1.5:.3))}return r};
    while(lim(tc)<Math.min(Hc,M(zs+2.3))&&tc>.15)tc*=.93;const h0=Hc;Hc=Math.min(Hc,lim(tc));if(Hc<M(1.9)){warn.push(nm+': hovedhuset er for lavt til en fløj her');continue}if(Hc<h0-.5)warn.push(nm+' er gjort lavere, så taget kommer ind under hovedhusets tag');
    const pc=Math.atan(tc),ez=[];const dz=[0,...(b.fl||[]).map(z=>z-t),...fl.map(z=>z-t)];for(let z=t+3;z<Hc-7&&ez.length<4;z+=2)if(!dz.some(d=>z<d+t+1.5&&z+5>d-1.5)){ez.push([z,z+5]);z+=Math.max(9,Hc*.3)}
    b.xslots=b.xslots||{};b.xslots[s]=b.xslots[s]||[];const t0=q0<t+1,t1=q1>D-t-1;for(const[a,k]of ez)for(const[y0,y1,no]of[[q0,q0+t,t0],[q1-t,q1,t1]]){if(no)continue;const z=[sx(s,y0),sx(s,y1)].sort((g,h)=>g-h);b.xslots[s].push([z[0],a,z[1],k])}
    const z=[sx(s,q0),sx(s,q1)].sort((g,h)=>g-h);(b.zones=b.zones||[]).push({side:s,x0:z[0],x1:z[1],z:Hc+w/2*tc+5,sec:section(z,Hc,tc,pc,oe,Math.max(ode,odm),()=>0,1),pass:1,pz:M(zs)});
    const R1=s==='R';const x={...base,attic:true,T:comp(b.T,R1?{a:PI,x:W+l,y:q1,z:0}:{a:0,x:-l,y:q0,z:0}),W:l,D:w,H:Hc,p:pc,roof:'gable',omit:'R',ext:()=>0,cend:()=>0,endTabs:ez,noT:R1?{F:t1,B:t0}:{F:t0,B:t1},oeF:oe,oeB:oe,ogL:Math.max(M(.3),ode+.6),sm:comp2(R1?{F:'B',B:'F',L:'R',R:'L'}:{F:'F',B:'B',L:'L',R:'R'})};x.auto={[x.sm.F]:autoF(m(l),{...wz,n:ns}),[x.sm.B]:autoF(m(l),{...wz,n:ns}),[x.sm.L]:front(m(w),e.n,e.dor)};main.push(x)}
   else{/* lukket kasse eller tårn, limes uden på facaden */
    const tw=e.kind==='taarn',ro=tw?{spir:'hip',pyr:'hip',kam:'step',sadel:'gable',flad:'flat'}[e.tag]||'hip':e.tag==='pult'?'shed':'flat';let ot=ro==='flat'?0:tw?Math.max(oe,ode+.5):M(.25);let pt=ro==='flat'?0:e.tag==='spir'?Math.atan(M(e.sph)/(w/2)):e.tag==='pyr'?rad(40):tw?rad(48):rad(e.pitch);
    const par=ro==='flat'?M(.35):0;let H=M(zs+e.nf*e.fh+(ro==='flat'?.25:.3))+par+(ro==='flat'?t:0);const lowT=under(s,q0-ode-ot,q1+ode+ot)-.6,apex=()=>H+(ro==='hip'||ro==='gable'?w/2*Math.tan(pt)+tr/Math.cos(pt)+1:ro==='step'?w/2*Math.tan(pt)+8*Math.tan(pt)+4:ro==='shed'?l*Math.tan(pt)+tr/Math.cos(pt):0);
    let high=false;if(!tw){if(ro==='shed')while(apex()>lowT&&pt>rad(6))pt*=.93;if(apex()>lowT){H-=apex()-lowT;warn.push(nm+' er gjort lavere, så den går ind under tagets udhæng')}if(H<M(1.9)){warn.push(nm+': hovedhuset er for lavt til den her');continue}}
    else if(apex()>lowT){high=true;const need=(eb?b.H+(ot+ode)*ta+tr/co:b.roof==='step'?ridge+9*ta+2.5:b.roof==='hip'?b.H+(ot+ode)*ta+tr/co:b.roof==='shed'?b.H+Math.min(D,q1+ot+ode)*ta+tr/co:flat?b.H:b.H+Math.min(D/2,Math.max(Math.min(q1+ot+ode,D),D-Math.max(q0-ot-ode,0)))*ta+tr/co+1.6)+ot*Math.tan(pt)+1;if(H<need){H=need;warn.push(nm+' er gjort højere, så det går fri af hovedtaget')}}
    const gp=odm+ode+.05,T0={F:{a:0,x:q0,y:-l-gp},B:{a:PI,x:q1,y:D+l+gp},R:{a:PI/2,x:W+l+gp,y:q0},L:{a:-PI/2,x:-l-gp,y:q1}}[s],sm0={F:{F:'F',R:'R',B:'B',L:'L'},B:{F:'B',B:'F',L:'R',R:'L'},R:{F:'R',L:'F',R:'B',B:'L'},L:{F:'L',L:'B',R:'F',B:'R'}}[s];
    const z=[sx(s,q0),sx(s,q1)].sort((g,h)=>g-h);(b.zones=b.zones||[]).push({side:s,x0:z[0]-ode,x1:z[1]+ode,z:high?H+99:apex()});
    if(high){const mm=ode+.3,H0=b.holes=b.holes||[],oeS=s==='F'?b.oeF:b.oeB;if(eb||b.roof==='hip'){if(!flat){const a=q0-mm,c2=q1+mm;if(b.roof==='shed'&&s==='B')H0.push({side:'F',x0:a,x1:c2,y0:D+odm,y1:9999});else H0.push({side:s,x0:s==='L'?D-c2:a,x1:s==='L'?D-a:c2,y0:-99,y1:tr*si-odm})}}
     else if(b.roof==='gable'||b.roof==='shed'){const X=s==='R'?[W+odm,W+999]:[-999,-odm],hf=b.roof==='shed'?D:D/2;for(const[sd,a,c2]of b.roof==='shed'?[['F',q0-mm,q1+mm]]:[['F',q0-mm,q1+mm],['B',D-q1-mm,D-q0+mm]])if(a<hf)H0.push({side:sd,x0:X[0],x1:X[1],y0:a<0?-99:a,y1:c2>=hf?9999:c2+tr*si});if(b.roof==='gable'&&q0-mm<D/2+2&&q1+mm>D/2-2)(b.gaps=b.gaps||[]).push(s==='R'?[W+odm,W+999]:[-999,-odm])}}
    const x={...base,T:comp(b.T,{...T0,z:0}),W:w,D:l,H,p:pt,par,roof:ro,attic:false,oeF:ot,oeB:ro==='shed'?0:ot,ogL:ro==='shed'?Math.max(M(.2),ode+.6):ro==='gable'?Math.max(ot,ode+.6):0,ogR:ro==='shed'?Math.max(M(.2),ode+.6):ro==='gable'?Math.max(ot,ode+.6):0,sm:comp2(sm0),blind:tw?[]:['B'],truss:true};
    if(tw)x.zones=[{side:'B',x0:-99,x1:w+99,z:high?(eb?b.H+M(1.2):ridge+2):H+99}];
    const nn=Math.max(1,Math.min(e.n,Math.floor(m(w)/1.1)));x.auto={[x.sm.F]:front(m(w),tw?nn:e.n,e.dor),[x.sm.L]:autoF(m(l),{...wz,n:tw?nn:Math.max(1,Math.round(m(l)/2.8))}),[x.sm.R]:autoF(m(l),{...wz,n:tw?nn:Math.max(1,Math.round(m(l)/2.8))}),[x.sm.B]:tw?autoF(m(w),{...wz,n:nn}):[]};main.push(x)}}
  return main}
 const RT={sadel:'gable',kam:'step',valm:'hip',pult:'shed',flad:'flat'};
 /* fælles hus-opsætning */
 function house(q){ /* q: parametre i m, T, keys, party{L,R} */
  const w=M(q.w),d=M(q.d),zs=q.zs||0,roof=RT[q.roof],pt=rad(q.pitch),ry=q.ry&&roof!=='hip'||(roof==='hip'&&w<d),fl=[];for(let i=1;i<=q.nf;i++)fl.push(M(zs+i*q.fh));const par=roof==='flat'?M(.35):0,H=M(zs+q.nf*q.fh+(roof==='flat'?.25:q.knee))+par+(roof==='flat'?t:0);
  const oe=roof==='flat'?0:M(q.oe),og=roof==='flat'?0:Math.max(M(q.og),OD(q.tex)?OD(q.tex)+.6:0),pl=q.party||{},sh=q.shut;
  const wz={zs,fh:q.fh,nf:q.nf,w:q.ww,h:q.wh,sill:q.sill,s:q.ws,c:q.wc,r:q.wr};const gz=zs+q.nf*q.fh+Math.max(q.knee*.4,.25);
  const auto={F:autoF(q.w,{...wz,n:q.nF,door:q.door,sh,dk:q.dk,dw:q.dw,dh:q.dh,ds:q.ws==='bue'?'bue':'rekt'}),B:autoF(q.w,{...wz,n:q.nB,door:q.doorB,sh:0}),L:autoF(q.d,{...wz,n:q.nS}),R:autoF(q.d,{...wz,n:q.nS})};
  if(roof==='gable'||roof==='step'){const hh=(ry?q.w:q.d)/2*Math.tan(pt);if(q.gw&&hh>1.7){const g=ry?['F','B']:['L','R'];for(const s of g)auto[s].push({k:'vin',cx:(ry?q.w:q.d)/2,z:gz+.15,w:Math.min(.9,hh*.35),h:Math.min(1.1,hh*.4),s:q.ws,c:2,r:2})}}
  const b={name:q.name,keys:q.keys,tex2:q.tex2||'',pre:q.pre||'',H,p:pt,roof,par,fl,attic:roof!=='flat',deck:S.deck,nw:S.nw||0,tex:q.tex,rtex:q.rtex,sur:q.sur,auto,truss:true,tabs:q.tabs,mz:zs};
  if(!ry){Object.assign(b,{T:q.T,W:w,D:d,oeF:oe,oeB:oe,ogL:pl.L?0:og,ogR:pl.R?0:og});b.blind=['L','R'].filter(s=>pl[s])}
  else{const m1={L:'F',F:'R',R:'B',B:'L'};Object.assign(b,{T:comp(q.T,{a:PI/2,x:w,y:0,z:0}),W:d,D:w,oeF:pl.R&&roof!=='flat'?-tr*Math.sin(pt)-.05:oe,oeB:pl.L&&roof!=='flat'?-tr*Math.sin(pt)-.05:oe,ogL:og,ogR:og,sm:m1});b.blind=['F','B'].filter(s=>pl[m1[s]])}
  b.front=ry?'L':'F';b.ry=ry;return b}
 function doorSteps(b,q){const f=FR(b.W,b.D);for(const s of['F','R','B','L']){if(s===b.omit||(b.blind||[]).includes(s)||!b.auto)continue;const ws=(b.sm||{F:'F',R:'R',B:'B',L:'L'})[s];const l=getOps(b.keys,ws,b.auto[ws]);for(const o of l)if(o.k==='dor'&&!o._bad&&o.z>.08&&o.z<1.3){step('Trapper');grp='Trapper';const x=M(o.cx),w=Math.round(M(o.w+.5)/t)*t,a={F:-PI/2,R:0,B:PI/2,L:PI}[s],oo=f[s];const g=OD(b.tex);const pos=oo.o.map((c,i)=>c+oo.u[i]*(x-w/2)+oo.n[i]*(g+.05));const ps2=oo.o.map((c,i)=>c+oo.u[i]*(x+w/2)+oo.n[i]*(g+.05));/* ly peger langs +u */const T=comp(b.T,{a,x:pos[0],y:pos[1],z:0});stair(T,M(o.z)-.1,w,M(.3),M(.18))}}}

 const G={};
 G.hus=()=>{const b=house({...p,T:I,name:p.ext?'Hovedhus':'Hus',keys:['hus'],pre:''});const later=[],flat=b.roof==='flat';
  let wb=null;if(p.wing&&b.roof!=='hip'){const side=p.wside==='bag'?'B':'F';wb=wing(b,{side,x0:(b.W-M(p.wgw))*p.wpos/100,w:M(p.wgw),l:M(p.wgl),H:M(p.zs+p.wnf*p.fh+p.knee),p:rad(p.pitch),fl:Array.from({length:p.wnf},(_,i)=>M(p.zs+(i+1)*p.fh)),pz:M(p.zs),
    b:{name:'Vinkel',keys:['vinkel'],pre:'Vinkel: ',tex:p.tex,rtex:p.rtex,sur:p.sur,deck:S.deck,attic:true,fl:Array.from({length:p.wnf},(_,i)=>M(p.zs+(i+1)*p.fh)),oeF:M(p.oe),oeB:M(p.oe),ogL:M(p.og)}});
    const qz={zs:p.zs,fh:p.fh,nf:p.wnf,w:p.ww,h:p.wh,sill:p.sill,s:p.ws,c:p.wc,r:p.wr,sh:p.shut};const nl=Math.max(1,Math.round(p.wgl/2.6)),ng=Math.max(1,Math.round(p.wgw/2.6));const sm=wb.sm;wb.auto={};wb.auto[sm.L]=autoF(p.wgw,{...qz,n:ng});wb.auto[sm.F]=autoF(p.wgl,{...qz,n:nl,sh:0});wb.auto[sm.B]=autoF(p.wgl,{...qz,n:nl,sh:0})}
  const wside=wb?(p.wside==='bag'?'B':'F'):null,wzone=wb?b.zones[0]:null;
  const ex=p.ext?extras(b,p.ext,p):[];
  if(p.nd&&(b.roof==='gable'||b.roof==='step')&&p.pitch>=30){const w=M(p.kw),n=p.nd,av=wside==='F'?[[wzone.x0-3,wzone.x1+3]]:ex.length?[...(b.valleys||[]).filter(v=>v.side==='F').map(v=>[v.x0-6,v.x1+6]),...(b.holes||[]).filter(v=>v.side==='F').map(v=>[v.x0-4,v.x1+4])]:[];const used=[];for(let i=0;i<n;i++){const c=avoid(b.W*(i+.5)/n,w/2+1.5,[...av,...used],t+2,b.W-t-2);if(c==null)continue;used.push([c-w/2-3,c+w/2+3]);const f=dormer(b,{side:'F',x0:c-w/2,w,y:b.D/2*p.ky/100,h:M(p.kh),p:rad(35),s:p.ws==='cirkel'?'rekt':p.ws,tex:p.tex==='bindingsvaerk'?'':p.tex});if(f)later.push(f)}(b.gapT=b.gapT||[]).push(...used.map(u=>[u[0]+2,u[1]-2]))}
  let lan=null;if(p.lan&&(b.roof==='gable'||b.roof==='step')){const lb=M(p.lanb),ll=Math.min(M(p.lanl),b.W-2*t-14),ya=(b.D-lb)/2,x0=(b.W-ll)/2,ta=Math.tan(b.p);b.holes=b.holes||[];for(const s of['F','B'])b.holes.push({side:s,x0:x0-.08,x1:x0+ll+.08,y0:ya,y1:999});(b.gapT=b.gapT||[]).push([x0-.5,x0+ll+.5]);(b.gaps=b.gaps||[]).push([x0-1.5-M(.2),x0+ll+1.5+M(.2)]);
    const hh=tr/Math.cos(b.p)+M(p.lanh);lan={T:comp(b.T,{a:0,x:x0,y:ya,z:b.H+ya*ta}),W:ll,D:lb,H:hh,p:rad(20),roof:'gable',base:false,vcut:ta,oeF:M(.25),oeB:M(.25),ogL:M(.2),ogR:M(.2),tex:p.tex==='bindingsvaerk'?'braedder':p.tex,rtex:p.rtex,name:'Tagrytter',keys:['rytter'],pre:'Tagrytter: ',truss:false,tabs:false,butt:1};const zz=m(tr/Math.cos(b.p))+.12;const lo=[{k:'lamel',cx:m(ll)/2,z:zz,w:m(ll)*.72,h:Math.max(.3,p.lanh-.35),s:'rekt'}];lan.auto={F:lo,B:lo.map(o=>({...o})),L:[],R:[]}}
  const nc=p.nc|0;for(let i=0;i<nc;i++){const f0=nc===1?p.cx/100:(i+.5)/nc;const w=M(.6);const c=avoid(b.W*f0,w/2+1.5,(b.gaps||[]).concat(b.gapT||[]),3,b.W-3);if(c!=null&&!(b.roof==='hip'&&(c<b.D/2+3||c>b.W-b.D/2-3)&&b.W-b.D>8))later.push(chimney(b,{x:c,y:b.roof==='shed'||flat?b.D*.6:b.D/2,w,d:M(.6),h:M(.8)}))}
  const g=OD(p.tex);
  if(p.ramp&&!(wside==='F')&&!(b.zones||[]).some(z=>z.side===b.front)){const wr=Math.min(b.ry?b.D:b.W,M(p.rw)),hr=M(p.rh);const x0=((b.ry?b.D:b.W)-wr)*p.rx/100;later.push(()=>body({T:{a:0,x:x0,y:-M(p.rd)-g-.05,z:0},W:wr,D:M(p.rd),H:hr,roof:'flat',par:0,base:false,name:'Læsserampe',lid:1,blind:['B'],pre:'Rampe: ',tex:'kvader',rtex:'',keys:['rampe'],col:'base'}));(b.zones=b.zones||[]).push({side:b.front,x0:x0-1,x1:x0+wr+1,z:hr-.3-1,zb:-5})}
  if(p.can&&wside!=='F'&&!b.ry&&!(b.zones||[]).some(z=>z.side==='F')){const l=getOps(b.keys,'F',b.auto.F),top=b.H-b.oeF*Math.tan(b.p)-4;const cw=Math.min(b.W,M(p.cw)),z=Math.min(M(p.zs+2.75),top-t);later.push(canopy(b,{x0:(b.W-cw)/2,w:cw,d:M(p.cd),z,av:l.filter(o=>M(o.z)<z).map(o=>[M(o.cx-o.w/2)-1.2,M(o.cx+o.w/2)+1.2])}))}
  const fri=!(b.zones||[]).some(z=>z.side===b.front&&z.zb===undefined);body(b);if(wb)body(wb);ex.forEach(body);if(lan)body(lan);later.forEach(f=>f());
  if(p.trin&&!p.ramp){doorSteps(b);ex.forEach(x=>doorSteps(x))}const f=FR(b.W,b.D)[b.front];sign(b.T,f,p.sign,f.L*p.sx/100,M(p.sz),M(.55),g)};
 G.byg=G.hus;
 G.raekke=()=>{let x=0;const later=[],n=p.n,steps0=[];let col=['wall','wall2','wall3','wall4'];for(let i=0;i<n;i++){const dz=p.trap?i*p.trap:0,al=p.vari;const nm='Hus '+(i+1);const q={...p,w:p.w,zs:p.zs,knee:p.knee+dz+(al&&i%2?.35:0),T:{a:0,x,y:p.forsk&&i%2?M(p.forsk):0,z:0},name:nm,keys:['h'+(i+1),'alle'],pre:'',party:{L:i>0,R:i<n-1},nS:p.nS,door:p.spejl&&i%2?p.nF+1-p.door:p.door,ry:p.ry};
   const b=house(q);b.col=col[i%4];if(p.nc&&b.roof!=='flat'&&!b.ry){const f=chimney(b,{x:b.W-Math.max(4,M(.45)),y:b.roof==='shed'?b.D*.6:b.D/2,w:M(.6),d:M(.8),h:M(.7)});later.push(f)}
   if(p.nd&&!b.ry&&b.roof==='gable'&&p.pitch>=30){const w=M(p.kw),f=dormer(b,{side:'F',x0:b.W/2-w/2,w,y:b.D/2*p.ky/100,h:M(p.kh),p:rad(35),s:p.ws==='cirkel'?'rekt':p.ws,tex:p.tex==='bindingsvaerk'?'':p.tex});if(f){later.push(f);b.gapT=[[b.W/2-w/2-1,b.W/2+w/2+1]]}}
   const now=steps.length;body(b);later.splice(0).forEach(f=>f());if(p.trin)doorSteps(b);x+=M(p.w)+.1}
  };
 G.kirke=()=>{const w=M(p.sw),l=M(p.sl),h=M(p.sh),pt=rad(p.pitch),kam=p.gavl==='kam',ro=kam?'step':'gable';const wo={s:p.ws,w:p.ww,h:Math.min(p.wh,p.sh-1.6),sill:1.1,fh:9,nf:1,c:2,r:4};
  const n={T:I,W:l,D:w,H:h,p:pt,roof:ro,oeF:M(.25),oeB:M(.25),ogL:p.tower?SK:Math.max(M(.2),SK+.6),ogR:SK,name:'Skib',keys:['skib'],pre:'Skib: ',tex:p.tex,rtex:p.rtex,sur:p.sur,deck:false,auto:{F:autoF(p.sl,{...wo,n:p.nv}),B:autoF(p.sl,{...wo,n:p.nv}),L:p.tower?[]:[{k:'dor',cx:p.sw/2,z:0,w:1.5,h:2.6,s:p.ws,c:1,r:1}],R:p.kor?[]:[{k:'vin',cx:p.sw/2,z:1.6,w:1.2,h:2.6,s:p.ws,c:2,r:4}]}};
  const todo=[];
  if(p.kor){const cw=Math.min(M(p.kw),w-6),cl=M(p.kl),tp2=Math.tan(pt);const ch=Math.min(M(p.kh),h+(w-cw)/2*tp2-tr/Math.cos(pt)-1.5),y0=(w-cw)/2;const ez=[];for(let z=t+3;z<ch-7;z+=Math.max(12,ch*.4))ez.push([z,z+5]);n.xslots={R:ez.flatMap(([a,c])=>[[y0,a,y0+t,c],[y0+cw-t,a,y0+cw,c]])};n.zones=[{side:'R',x0:y0,x1:y0+cw,z:ch+cw/2*tp2+4,sec:section([y0,y0+cw],ch,tp2,pt,M(.2),SK,()=>0,1),pass:1,pw:m(cw)*.55,ph:m(ch)*.8,ps:p.ws==='spids'?'spids':'rund'}];
   const ko={...wo,h:Math.min(p.wh,m(ch)-1.6)};todo.push({T:{a:PI,x:l+cl,y:y0+cw,z:0},W:cl,D:cw,H:ch,p:pt,roof:'gable',omit:'R',ext:()=>0,endTabs:ez,oeF:M(.2),oeB:M(.2),ogL:M(.15),name:'Kor',keys:['kor'],pre:'Kor: ',tex:p.tex,rtex:p.rtex,sur:p.sur,sm:{F:'B',B:'F',L:'R'},auto:{F:autoF(p.kl,{...ko,n:1}),B:autoF(p.kl,{...ko,n:1}),R:autoF(m(cw),{...ko,n:1,h:ko.h*1.05})}})}
  if(p.porch){const pw=wing(n,{side:'F',x0:l*.14,w:M(3.2),l:M(2.8),H:M(2.5),p:pt,b:{name:'Våbenhus',keys:['vaaben'],pre:'Våbenhus: ',tex:p.tex,rtex:p.rtex,sur:p.sur,oeF:M(.15),oeB:M(.15),ogL:M(.15)}});pw.auto={F:[{k:'dor',cx:1.6,z:0,w:1.2,h:2.1,s:p.ws,c:1,r:1}],L:[],R:[]};todo.push(pw)}
  if(p.tower){const a=M(p.tb),H=M(p.th),spir=p.tag==='spir'||p.tag==='pyr',tpz=p.tag==='spir'?Math.atan(M(p.sph)/(a/2)):p.tag==='pyr'?rad(45):rad(50);const zg=p.th-3.1;const zn=m(h+w/2*Math.tan(pt))+.6;const gl=()=>[-1,1].map(q=>({k:'lamel',cx:p.tb/2+q*p.tb*.17,z:zg,w:Math.min(.8,p.tb*.2),h:1.9,s:p.ws,c:1,r:1}));
   const lo={k:'vin',cx:p.tb/2,z:3.4,w:.7,h:1.3,s:p.ws,c:2,r:2};const tb={T:{a:0,x:-a-.05-2*SK,y:(w-a)/2,z:0},W:a,D:a,H,p:tpz,roof:spir?'hip':'step',oeF:spir?M(.12):M(.2),oeB:spir?M(.12):M(.2),ogL:0,ogR:0,name:'Tårn',keys:['taarn'],pre:'Tårn: ',tex:p.tex,rtex:p.rtex,sur:p.sur,deck:true,fl:[M(p.th-3.7)],attic:false,
    auto:{F:[...gl(),lo],B:[...gl(),{...lo}],L:[...gl(),{k:'dor',cx:p.tb/2,z:0,w:1.4,h:2.5,s:p.ws,c:1,r:1}],R:zg>zn?gl():[]}};tb.zones=[{side:'R',x0:-9,x1:a+9,z:h+w/2*Math.tan(pt)-Math.max(0,0)}];tb._x=spir&&p.kors;todo.push(tb)}
  body(n);todo.forEach(b=>{body(b);if(b._x){grp='Tårn';step('Skilte og detaljer');const zr=b.H+b.D/2*Math.tan(b.p),z0=zr+1/Math.tan(b.p)+tr*.5,h2=M(1.7),c=0;add({n:'Kors',k:'d',poly:uni([R(-.6,z0,.6,z0+h2+4)],[R(-M(.45),z0+4+h2*.55,M(.45),z0+4+h2*.55+1.2)]),T:b.T,o:[b.W/2,b.D/2-td/2,0],u:X,v:Z,c:'trim'})}})};
 G.signal=()=>{const q={...p,nf:2,knee:p.knee,zs:0,T:I,name:'Signalpost',keys:['signal'],door:p.stue?1:0,nF:p.nF,nB:p.nB,nS:0,gw:0,ry:false,sur:p.sur,oe:p.oe,og:p.og};const b=house(q),fh=p.fh;const big=(len,n)=>Array.from({length:n},(_,i)=>({k:'vin',cx:.35+(len-.7)*(i+.5)/n,z:fh+.85,w:(len-.7)/n-.2,h:1.45,s:'rekt',c:Math.max(2,Math.round(len/n/.8)),r:2}));const low=(len,n)=>Array.from({length:n},(_,i)=>({k:'vin',cx:len*(i+.5)/n,z:1.2,w:1,h:.9,s:p.ws,c:2,r:2}));
  const lw=M(p.lw),ly=M(1.5);b.auto.F=[...big(p.w,p.nF),...low(p.w,p.nF)];b.auto.B=[...big(p.w,1).map(o=>({...o,w:1.2,c:2})),...low(p.w,1)];b.auto.L=[...big(p.d,p.nS2),{k:'dor',cx:p.d/2,z:0,w:.95,h:2.05,s:p.ws==='bue'?'bue':'rekt',c:1,r:1}];b.auto.R=[{k:'dor',cx:p.d-m(ly)/2-.1,z:fh,w:.9,h:2,s:'rekt',c:1,r:1},...(p.d>3?[{k:'vin',cx:(p.d-m(ly))/2,z:fh+.85,w:Math.min(1.6,p.d-m(ly)-.7),h:1.45,s:'rekt',c:2,r:2}]:[])];
  body(b);grp='Udvendig trappe';step('Udvendig trappe');const ov=OD(p.tex),x0=b.W+ov+.05,zt=M(fh),D=b.D,k=Math.max(2,Math.round(lw/t))*t,y0=D-ly;
  const run=M(.24),rise=M(.2);const n=Math.max(1,Math.round(zt/rise));
  const legs=[y0+2+t,D-1];let pl=[R(x0,y0,x0+k,D)],sl=[];for(const y of legs)sl.push(R(x0+k/2-3-fit/2,y-t-fit/2,x0+k/2+3+fit/2,y+fit/2));
  add({n:'Repos',poly:sub(pl,sl),sc:tex('klink',sub(pl,sl),1),o:[0,0,zt],u:X,v:Y,c:'timber'});
  for(const y of legs){let q=uni(sub([R(x0,0,x0+k,zt-t)],[R(x0+2,-1,x0+k-2,zt-t-7)]),[R(x0+k/2-3,zt-t-1,x0+k/2+3,zt)]);q=uni(q,[ccw([[x0+1.5,zt-t-15],[x0+k-2,zt-t-8.5],[x0+k-2,zt-t-6.5],[x0+1.5,zt-t-13]])]);add({n:'Reposben',poly:q,o:[0,y-t,0],u:X,v:Z,c:'timber'})}
  const T={a:-PI/2,x:x0,y:y0-.05,z:0};stair(T,zt-.05,k,run,rise);
  step('Rækværk');const rh=M(1);add({n:'Rækværk repos',k:'d',poly:rail(ly,rh+t),o:[x0+k+td,y0,zt-t],u:Y,v:Z,c:'trim'});add({n:'Rækværk ende',k:'d',poly:rail(k,rh+t),o:[x0+k,D+td,zt-t],u:nX,v:Z,c:'trim'});
  const Ls=run*n;add({n:'Rækværk trappe',k:'d',poly:rail(Ls,rh,zt-rise),o:[x0+k+td,y0-.05-Ls,rise*.3],u:Y,v:Z,c:'trim'});
  sign(b.T,FR(b.W,b.D).F,p.sign,b.W/2,M(fh+.28),M(.5),ov)};
 G.remise=()=>{const tr=t;const n=p.n,al=rad(p.al)/2,wf=M(p.wf),L=M(p.dep),H=M(p.h),pt=rad(p.pitch),ta=Math.tan(pt),co=Math.cos(pt),si=Math.sin(pt),tg=Math.tan(al),r1=al>1e-4?wf/2/tg:0,oe=M(.3),og=M(.25);const wb=wf+2*L*tg,ty=p.tex;
  const TT=k=>{const i=k-(n-1)/2;if(al<1e-4)return{a:0,x:-i*wf,y:0,z:0};const a=i*2*al;return{a,x:-r1*Math.sin(a),y:-r1+r1*Math.cos(a),z:0}};
  const Lr=L/Math.cos(al),in0=t/2/Math.cos(al)+.1;const ft=[.12,.4,.68,.9].map(f=>f*Lr);
  grp='Remise';step('Bund');for(let k=0;k<n;k++){const so=HID?td+1.2:0,e0=k===0?t/2+so:0,e1=k===n-1?t/2+so:0;const X1=y=>wf/2+y*tg;let q=[ccw([[-X1(-so)-e1,-so],[X1(-so)+e0,-so],[X1(L+so)+e0,L+so],[-X1(L+so)-e1,L+so]])];const cu=[];for(const s of[-1,1])for(const f of ft){const a=s*al,c=Math.cos(al),d=[Math.sin(al)*s,c],nn=[c*s,-Math.sin(al)];const o=[s*wf/2+d[0]*f,d[1]*f];cu.push(ccw([[-4,-t/2],[4,-t/2],[4,t],[-4,t]].map(([u,v])=>[o[0]+d[0]*(u+Math.sign(u)*fit/2)+nn[0]*(v<0?v-fit/2:v),o[1]+d[1]*(u+Math.sign(u)*fit/2)+nn[1]*(v<0?v-fit/2:v)])))}
    for(const s of[-1,1])cu.push(R(s*(wf*.36)-2.5-fit/2,HID?-fit/2:-1,s*(wf*.36)+2.5+fit/2,t+fit/2),R(s*(wb*.25)-3-fit/2,L-t-fit/2,s*(wb*.25)+3+fit/2,HID?L+fit/2:L+1));if(S.led)cu.push(circ(0,L*.5,S.led/2));
    q=sub(q,cu);const g=16.5/2*(87/S.scale)*1;const sc=clip([[[-g,0],[-g,L]],[[g,0],[g,L]],[[-g-.9,0],[-g-.9,L]],[[g+.9,0],[g+.9,L]]],q);add({n:'Bund stand '+(k+1),poly:q,sc,T:TT(k),o:[0,0,t],u:X,v:Y,c:'floor'})}
  step('Vægge');const zc=a=>H+Math.min(a,L-a)*ta-.12-t/2*Math.sin(al)*ta;
  for(let k=0;k<=n;k++){const end=k===0||k===n;const T0=k<n?TT(k):TT(n-1),s=k<n?1:-1;/* ret side af stand k, eller venstre side af sidste */const T=comp(T0,{a:-s*al,x:s*wf/2,y:0,z:0});
    let g=[ccw([[0,t],[Lr,t],[Lr,zc(L)],[Lr/2,zc(L/2)],[0,zc(0)]])];g=uni(g,...ft.map(f=>[R(f-4,0,f+4,t+.5)]));
    let ops=[],E0=null;if(end){const raw=getOps(['ende'+(k?2:1),'ende'],k?'L':'R',autoF(m(Lr),{n:p.nw,fh:9,nf:1,w:1.2,h:2,sill:1.3,s:p.ws,c:2,r:4}));faces.push({key:'ende'+(k?2:1),keys:['ende'+(k?2:1)],side:k?'L':'R',name:k?'Endevæg 2':'Endevæg 1',sn:'',L:Lr,out:g,raw,H,zone:[]});ops=raw.map(o=>({...o,x:M(k?m(Lr)-o.cx:o.cx),z:M(o.z),w:M(o.w),h:M(o.h)})).filter(o=>o.x-o.w/2>3&&o.x+o.w/2<Lr-3&&o.z+o.h<zc(o.x)-1.5&&o.z>=t);E0=sub([ccw([[0,t],[Lr,t],[Lr,zc(L)-td*.3],[Lr/2,zc(L/2)-td*.3],[0,zc(0)-td*.3]])],ops.flatMap(hUd));g=sub(g,ops.flatMap(o=>HID?hInd(o):S.direct&&!isD(o)?panes(o):[shape(o)]))}
    else{const cs=[],nb=Math.max(2,Math.round(Lr/45));for(let i=0;i<nb;i++){const a=Lr*i/nb+3,e=Lr*(i+1)/nb-3;cs.push(R(a+3,t+4,e-3,H-5))}g=sub(g,cs)}
    /* ydersiden skal vende ud: højre ende (+x) har normal +x */
    const flip=k>0,poly=flip?g.map(q=>q.map(c=>[-c[0],c[1]]).reverse()):g;const fr={o:flip?[-t/2,0,0]:[t/2,0,0],u:flip?nY:Y,v:Z},N=flip?nX:X;
    add({n:end?'Endevæg':'Skillevæg',poly,sc:end&&!HID?tex(ty,poly,tf):[],T,...fr,c:end&&!HID?'wall':'floor'});if(end&&HID){const g2=flip?E0.map(q=>q.map(c=>[-c[0],c[1]]).reverse()):E0;step('Facader');add({n:'Facade endevæg',k:'d',poly:g2,sc:tex(ty,g2,tf),T,o:[N[0]*(t/2+td),0,0],u:fr.u,v:Z,c:'w:'+ty});step('Vægge')}ops.forEach(o=>{const oo=flip?{...o,x:-o.x}:o;step('Vinduer og porte');insert(oo,'',T,fr,N,HID);step('Vægge')})}
  for(let k=0;k<n;k++){const T=TT(k);const xf=wf/2-in0,xb=wb/2-t*tg-in0;let f=uni([R(-xf,t,xf,H)],...[-1,1].map(s=>[R(s*wf*.36-2.5,0,s*wf*.36+2.5,t+.5)]));const gt={k:'port',s:p.gs,x:0,z:t,w:Math.min(M(p.gw),2*(wf*.36-3.2)),h:Math.min(M(p.gh),H-t-2)};
    const key=['port'+(k+1),'port'];f=sub(f,HID?hInd(gt):[shape(gt)]);const sf=p.sur?off([shape(gt)],1.8):[],yt=t/2+td;step('Vægge');const pyn=g=>[...clip(sf.flatMap(c=>c.map((q,i)=>[q,c[(i+1)%c.length]])),g),...tex(ty,sub(g,sf),tf)];add({n:'Portvæg',poly:f,sc:HID?[]:pyn(f),T,o:[0,0,0],u:X,v:Z,c:HID?'floor':'wall'});if(HID){const tl=al>1e-4?td*tg+.05:.03,g=sub([R(-wf/2-(k===n-1?yt-.03:-tl),t,wf/2+(k===0?yt-.03:-tl),H-td*ta-.15)],hUd(gt));step('Facader');add({n:'Facade port',k:'d',poly:g,sc:pyn(g),T,o:[0,-td,0],u:X,v:Z,c:'w:'+ty});step('Vægge')}step('Vinduer og porte');insert(gt,'stand '+(k+1),T,{o:[0,0,0],u:X,v:Z},nY,HID);
    const raw=getOps(['bag'+(k+1),'bag'],'B',autoF(m(2*xb),{n:Math.max(1,Math.round(m(2*xb)/2.8)),fh:9,nf:1,w:1.2,h:2,sill:1.3,s:p.ws,c:2,r:4}));let bk=uni([R(-xb,t,xb,H)],...[-1,1].map(s=>[R(s*wb*.25-3,0,s*wb*.25+3,t+.5)]));faces.push({key:'bag',keys:['bag'],side:'B',name:'Bagvæg stand '+(k+1),sn:'',L:2*xb,out:[R(0,t,2*xb,H)],raw,H,zone:[]});const ops=raw.map(o=>({...o,x:M(o.cx)-xb,z:M(o.z),w:M(o.w),h:M(o.h)})).filter(o=>Math.abs(o.x)+o.w/2<xb-1&&o.z+o.h<H-1.4&&o.z>=t+1);bk=sub(bk,ops.flatMap(o=>HID?hInd(o):S.direct&&!isD(o)?panes(o):[shape(o)]));const fr={o:[0,L,0],u:nX,v:Z};step('Vægge');add({n:'Bagvæg',poly:bk,sc:HID?[]:tex(ty,bk,tf),T,...fr,c:HID?'floor':'wall'});if(HID){const g=sub([R(-wb/2-(k===0?yt-.03:-.03),t,wb/2+(k===n-1?yt-.03:-.03),H-td*ta-.15)],ops.flatMap(hUd));step('Facader');add({n:'Facade bagvæg',k:'d',poly:g,sc:tex(ty,g,tf),T,o:[0,L+td,0],u:nX,v:Z,c:'w:'+ty});step('Vægge')}step('Vinduer og porte');ops.forEach(o=>insert(o,'',T,fr,Y,HID));
    step('Tag');for(const s of[0,1]){const Lv=(L/2+oe)/co,yy=v=>s?L+oe-v*co:-oe+v*co,ex=k===0?og:-.08,ew=k===n-1?og:-.08;let q=[[0,0],[0,1]].map(()=>0)&&[[-(wf/2+yy(0)*tg)-ew,0],[wf/2+yy(0)*tg+ex,0],[wf/2+yy(Lv)*tg+ex,Lv],[-(wf/2+yy(Lv)*tg)-ew,Lv]];if(s)q=q.map(c=>[-c[0],c[1]]);let pl=[ccw(q)];
      if(p.sky&&!s){const o={k:'vin',s:'rekt',x:0,z:Lv*.45,w:wf*.4,h:Lv*.28,c:4,r:2};pl=sub(pl,S.direct?panes(o):[shape(o)]);insert(o,'i tag',T,{o:[0,-oe,H-oe*ta].map((c,i)=>c+[0,-si,co][i]*tr),u:X,v:[0,co,si]},[0,-si,co])}
      const nn=s?[0,si,co]:[0,-si,co],bo=s?[0,L+oe,H-oe*ta]:[0,-oe,H-oe*ta];add({n:s?'Tag bag':'Tag for',poly:pl,sc:tex(p.rtex,pl,tf),T,o:bo.map((c,i)=>c+nn[i]*tr),u:s?nX:X,v:s?[0,-co,si]:[0,co,si],c:'roof'})}}
  };
 G.dreje=()=>{const Rr=M(p.dia)/2,rim=9,ly=3,Lb=2*Rr-1.6,ztop=t+ly*t;grp='Drejeskive';step('Grav');const g=16.5/2*(87/S.scale);
  const cl=(r)=>{const c=circ(0,0,r,96);return[...c,c[0]]};add({n:'Bundskive',poly:sub([circ(0,0,Rr+rim,128)],[circ(0,0,p.axel/2,24)]),sc:[cl(Rr-4),cl(Rr-5.2),cl(Rr)],o:[0,0,t],u:X,v:Y,c:'base'});
  for(let k=0;k<ly;k++)for(let i=0;i<4;i++){const a0=i*PI/2+(k%2)*PI/4,N=32,arc=(r,rev)=>{const q=Array.from({length:N+1},(_,j)=>{const a=a0+PI/2*j/N;return[r*Math.cos(a),r*Math.sin(a)]});return rev?q.reverse():q};const pl=[ccw([...arc(Rr+rim),...arc(Rr,true)])];add({n:'Gravring lag '+(k+1),poly:pl,sc:k===ly-1?clip(Array.from({length:60},(_,j)=>{const a=j*PI/30;return[[Rr*Math.cos(a),Rr*Math.sin(a)],[(Rr+rim)*Math.cos(a),(Rr+rim)*Math.sin(a)]]}),pl):[],o:[0,0,t+(k+1)*t],u:X,v:Y,c:'base'})}
  step('Bro');const bw=M(p.bw),cb=p.hut?M(2.6):0,ch=M(2.4);let dk=[R(-Lb/2,-bw/2,Lb/2,bw/2)];dk=isec(dk,[circ(0,0,Rr-.7,128)]);if(p.hut)dk=uni(dk,[R(-cb/2-2,bw/2-1,cb/2+2,bw/2+ch+2)]);const gy=[-g-2,g+2],tb=[-.36,-.12,.12,.36].map(f=>f*Lb),sl=[];for(const y of gy)for(const x of tb)sl.push(R(x-4-fit/2,y-t/2-fit/2,x+4+fit/2,y+t/2+fit/2));sl.push(circ(0,0,p.axel/2,24));dk=sub(dk,sl);const zd=ztop;
  const sg=[];for(const y of[-g,-g-.9,g,g+.9])sg.push([[-Lb/2,y],[Lb/2,y]]);for(let x=-Lb/2+2;x<Lb/2;x+=2.6)sg.push([[x,-bw/2],[x,-g-1.4]],[[x,-g+.5],[x,g-.5]],[[x,g+1.4],[x,bw/2]]);
  add({n:'Brodæk',poly:dk,sc:clip(sg,dk),o:[0,0,zd],u:X,v:Y,c:'timber'});for(const y of gy){const lx=Lb/2-5;add({n:'Brodrager',poly:uni([ccw([[-lx,zd-t],[lx,zd-t],[lx,zd-t-1.6],[lx*.6,t+.7],[-lx*.6,t+.7],[-lx,zd-t-1.6]])],...tb.map(x=>[R(x-4,zd-t-.5,x+4,zd)])),o:[0,y-t/2,0],u:X,v:Z,c:'metal'})}
  add({n:'Drejeleje',poly:sub([circ(0,0,5.5)],[circ(0,0,p.axel/2,24)]),o:[0,0,2*t],u:X,v:Y,c:'metal'});
  step('Rækværk');const rl=Math.sqrt(Math.max(1,(Rr-1)**2-(bw/2+td)**2))*2-3;add({n:'Rækværk',k:'d',poly:rail(rl,M(1)+t),o:[-rl/2,-bw/2-td,zd-t],u:X,v:Z,c:'trim'});if(p.hut){const l=(rl-cb-5)/2;for(const s of[0,1])add({n:'Rækværk',k:'d',poly:rail(l,M(1)+t),o:[s?rl/2:-cb/2-2.5,bw/2+td,zd-t],u:nX,v:Z,c:'trim'});
   body({T:{a:0,x:-cb/2,y:bw/2+.6,z:zd+.02},W:cb,D:ch,H:M(2.3),p:rad(28),roof:'hip',oeF:M(.2),oeB:M(.2),name:'Førerhus',keys:['hut'],pre:'Førerhus: ',tex:'braedder',rtex:'staal',truss:false,butt:1,auto:{F:[{k:'vin',cx:1.3,z:1,w:1.5,h:.9,s:'rekt',c:3,r:1}],B:[{k:'vin',cx:1.3,z:1,w:1.5,h:.9,s:'rekt',c:3,r:1}],L:[{k:'dor',cx:1.2,z:.15,w:.8,h:1.85,s:'rekt'}],R:[{k:'vin',cx:1.2,z:1,w:1.1,h:.9,s:'rekt',c:2,r:1}]}})}};
 G.bro=()=>{if(p.art==='viadukt'){const n=p.n,a=M(p.span),pw=Math.max(2*t+3,M(p.pier)),hs=M(p.hs),r=a/2,cr=Math.max(t+4,M(p.cr)),w=M(p.w),L=n*a+(n+1)*pw,Hd=hs+r+cr,Ht=Hd+M(p.par);grp='Viadukt';
   const ar=Array.from({length:n},(_,i)=>({s:'rund',k:'hul',x:pw+i*(a+pw)+r,z:-1,w:a,h:hs+r+1}));const dt=tabs(L,[],4),cz=[];for(let z=4;z<hs-7;z+=Math.max(14,hs*.45))cz.push(z);const px=[];for(let i=0;i<=n;i++){const x=i*(a+pw);px.push(x,x+pw-t)}
   let f=sub([R(0,0,L,Ht)],[...ar.map(shape),...dt.map(([c,q])=>R(c-q/2-fit/2,Hd-t-fit/2,c+q/2+fit/2,Hd+fit/2)),...px.flatMap(x=>cz.map(z=>R(x-fit/2,z-fit/2,x+t+fit/2,z+6+fit/2)))]);
   const sur=ar.flatMap(o=>off([shape(o)],3.4)),sc=[];for(const o of ar){for(let i=0;i<=22;i++){const q=PI*i/22;sc.push([[o.x+r*Math.cos(q),hs+r*Math.sin(q)],[o.x+(r+3.4)*Math.cos(q),hs+(r+3.4)*Math.sin(q)]])}for(let i=0;i<40;i++)sc.push([0,1].map(k=>[o.x+(r+3.4)*Math.cos(PI*(i+k)/40),hs+(r+3.4)*Math.sin(PI*(i+k)/40)]))}
   sc.push([[0,Hd+.5],[L,Hd+.5]],[[0,Hd-1],[L,Hd-1]]);const lines=[...clip(sc,f),...tex(p.tex,sub(f,ar.map(o=>shape({...o,w:a+6.8,h:o.h+3.4,z:o.z})).map(q=>isec([q],[R(-9,hs,L+9,Ht)])).flat()),tf)];
   step('Sider');const mir=q=>q.map(c=>[L-c[0],c[1]]);add({n:'Broside',poly:f,sc:HID?[]:lines,o:[0,0,0],u:X,v:Z,c:'wall'});add({n:'Broside',poly:f.map(q=>mir(q).reverse()),sc:HID?[]:lines.map(mir),o:[L,w,0],u:nX,v:Z,c:'wall'});
   if(HID){step('Facader');const g=sub([R(0,0,L,Ht)],ar.map(shape)),l2=[...clip(sc,g),...tex(p.tex,sub(g,ar.map(o=>shape({...o,w:a+6.8,h:o.h+3.4,z:o.z})).map(q=>isec([q],[R(-9,hs,L+9,Ht)])).flat()),tf)];add({n:'Facade',k:'d',poly:g,sc:l2,o:[0,-td,0],u:X,v:Z,c:'wall'});add({n:'Facade',k:'d',poly:g.map(q=>mir(q).reverse()),sc:l2.map(mir),o:[L,w+td,0],u:nX,v:Z,c:'wall'})}
   step('Bropiller');px.forEach((x,i)=>{const q=uni([R(t+.05,0,w-t-.05,hs-.05)],...cz.flatMap(z=>[[R(0,z,t+.5,z+6)],[R(w-t-.5,z,w,z+6)]]));add({n:'Pillevæg',poly:q,sc:tex(p.tex,q,tf),o:i%2?[x+t,0,0]:[x,w,0],u:i%2?Y:nY,v:Z,c:'wall'})});
   step('Buer');const bl=PI*(r+td/2),bwid=w-2*t-.2;for(const o of ar){const cl=[];let k=0;for(let y=1.2;y<bl-1;y+=1.25,k++){const seg=(bwid+0)/2;if(k%2)cl.push([[1.4,y],[seg-1,y]],[[seg+1,y],[bwid-1.4,y]]);else cl.push([[-.01,y],[seg*.5-1,y]],[[seg*.5+1,y],[seg*1.5-1,y]],[[seg*1.5+1,y],[bwid+.01,y]])}
     add({n:'Bøjelig bue',k:'d',poly:[R(0,0,bwid,bl)],cl,o:[o.x,t+.1,hs],u:Y,v:Z,c:'wall2',bend:{r,w:bwid}})}
   step('Kørebane');let dk=uni([R(0,t+.05,L,w-t-.05)],...dt.flatMap(([c,q])=>[[R(c-q/2,0,c+q/2,t+.5)],[R(c-q/2,w-t-.5,c+q/2,w)]]));if(S.led&&0)dk=dk;const g=16.5/2*(87/S.scale);add({n:'Brodæk',poly:dk,sc:p.spor?clip([-g,-g-.9,g,g+.9].map(q=>[[0,w/2+q],[L,w/2+q]]),dk):[],o:[0,0,Hd],u:X,v:Y,c:'floor'});
   if(p.par>0.2){step('Dæksten');for(const[a0,a1]of[[-SK-.6,t+.6],[w-t-.6,w+SK+.6]])add({n:'Dæksten',k:'d',poly:[R(0,a0,L,a1)],sc:clip(Array.from({length:Math.floor(L/7)},(_,i)=>[[7*(i+1),-9],[7*(i+1),w+9]]),[R(0,a0,L,a1)]),o:[0,0,Ht+td],u:X,v:Y,c:'trim'})}}
  else{const L=M(p.gl),h=M(p.gh),w=M(p.w),z0=M(p.hs),n=Math.max(2,Math.round(L/h/.95)),bt=2.2,dw=1.8;grp='Gitterbro';const bar=(a,c,wd)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=(c[1]-a[1])/l*wd/2,ny=-(c[0]-a[0])/l*wd/2;return ccw([[a[0]-nx,a[1]-ny],[a[0]+nx,a[1]+ny],[c[0]+nx,c[1]+ny],[c[0]-nx,c[1]-ny]])};
   const bs=[R(0,0,L,bt+t+1.4),R(L/n*.5,h-bt,L-L/n*.5,h)];for(let i=0;i<n;i++){const a=L*i/n,c=L*(i+1)/n,mm=(a+c)/2;bs.push(bar([a+1,bt],[mm,h-1],i===0?dw*1.4:dw),bar([mm,h-1],[c-1,bt],i===n-1?dw*1.4:dw));if(i)bs.push(R(a-dw/2,0,a+dw/2,h))}
   const dt=tabs(L,[],5),dz=1.4;let g=isec(uni(...bs.map(q=>[q])),[R(0,0,L,h)]);g=sub(g,dt.map(([c,q])=>R(c-q/2-fit/2,dz-fit/2,c+q/2+fit/2,dz+t+fit/2)));const dots=[];for(let i=0;i<=n;i++)for(const q of[-1,1]){const x=L*i/n+q*1.6,c=circ(x,bt+t+.2,.35,8);if(x>1&&x<L-1)dots.push([...c,c[0]])}
   step('Dragere');add({n:'Gitterdrager',poly:g,sc:dots,o:[0,0,z0],u:X,v:Z,c:'metal'});add({n:'Gitterdrager',poly:g.map(q=>q.map(c=>[L-c[0],c[1]]).reverse()),sc:dots.map(q=>q.map(c=>[L-c[0],c[1]])),o:[L,w,z0],u:nX,v:Z,c:'metal'});
   step('Kørebane');const dk=uni([R(0,t+.05,L,w-t-.05)],...dt.flatMap(([c,q])=>[[R(c-q/2,0,c+q/2,t+.5)],[R(c-q/2,w-t-.5,c+q/2,w)]])),gg=16.5/2*(87/S.scale),sg=[-gg,-gg-.9,gg,gg+.9].map(q=>[[0,w/2+q],[L,w/2+q]]);for(let x=2;x<L;x+=5.5)sg.push([[x,t+1],[x,w-t-1]]);add({n:'Brodæk',poly:dk,sc:p.spor?clip(sg,dk):tex('klink',dk,1.5),o:[0,0,z0+dz+t],u:X,v:Y,c:'floor'});
   if(p.land){const ld=M(2.2);for(const s of[0,1])body({T:{a:0,x:s?L-M(.8):-ld+M(.8),y:-3,z:0},W:ld,D:w+6,H:z0-.02,roof:'flat',par:0,base:false,lid:1,name:'Landfæste '+(s+1),pre:'Landfæste: ',tex:p.tex,rtex:'',keys:['land'],col:'wall'})}}};
 G.perron=()=>{const L=M(p.l),w=M(p.w),h=M(p.h),c=w/2,pt=rad(p.pitch),ta=Math.tan(pt),co=Math.cos(pt),si=Math.sin(pt),rw=M(p.rw)/2,zs=M(p.h+p.rh),n=p.n,ds=[],xs=[],rl=L*p.rl/100,rx=(L-rl)/2;for(let i=0;i<n;i++)xs.push(rx+rl*(n===1?.5:.07+.86*i/(n-1)));
  for(const x of xs)ds.push(R(x-t/2-fit/2,c-3.5-fit/2,x+t/2+fit/2,c+3.5+fit/2));const mid=n>1?(xs[0]+xs[1])/2:L*.2,bx=[];for(let i=0;i<p.bk;i++)bx.push(L*(i+.5)/p.bk+(i%2?6:-6));const sw=Math.min(M(3),L*.3);let sx=n>1?(xs[Math.floor((n-1)/2)]+xs[Math.floor((n-1)/2)+1])/2:L*.7;if(p.sign)for(const q of[-1,1])ds.push(R(sx+q*sw*.36-1.5-fit/2,c-td/2-fit/2,sx+q*sw*.36+1.5+fit/2,c+td/2+fit/2));
  body({T:I,W:L,D:w,H:h,roof:'flat',par:0,base:false,lid:1,name:'Perron',pre:'Perron: ',tex:p.tex,rtex:'',keys:['perron'],ds,col:'base'});parts.filter(q=>q.n==='Fladt tag').forEach(q=>{q.n='Perrondæk';q.c='floor';q.sc.push(...clip([[[0,5],[L,5]],[[0,w-5],[L,w-5]]],q.poly))});
  if(p.tag!=='ingen'){grp='Perrontag';step('Søjler');const vee=p.tag==='v',zt=y=>zs+(vee?Math.abs(y-c):rw-Math.abs(y-c))*ta,vl=TAB?[rw*.45/co,rw*.8/co]:[],e0=vee?tr*si:0;for(const x of xs){const arm=s=>{const pts=[[c,zt(c)],[c+s*(rw-1.5),zt(c+s*(rw-1.5))],[c+s*(rw-1.5),zt(c+s*(rw-1.5))-1.6],[c+s*2,zt(c)-(vee?6:5)],[c,zt(c)-6]];return[ccw(pts)]};const tb=(s,v)=>{const y=vee?c+s*v*co:c+s*(rw-v*co),z=zt(y),d=vee?[s*co,si]:[-s*co,si],nn=vee?[-s*si,co]:[s*si,co];return[ccw([[-2,-.4],[2,-.4],[2,t],[-2,t]].map(([a,k])=>[y+d[0]*a+nn[0]*k,z+d[1]*a+nn[1]*k]))]};
     const q=uni(arm(1),arm(-1),[ccw([[c-2.6,h],[c+2.6,h],[c+1.6,zt(c)-4],[c-1.6,zt(c)-4]])],[R(c-3.5,h-t,c+3.5,h+1.5)],...[1,-1].flatMap(s=>vl.map(v=>tb(s,v))));add({n:'Perronsøjle',poly:q,o:[x+t/2,0,0],u:Y,v:Z,c:'metal'})}
   step('Tag');for(const s of[1,-1]){const Lv=(rw-e0)/co;let pl=sub([R(rx,0,rx+rl,Lv)],xs.flatMap(x=>vl.map(v=>{const q=v-(vee?e0/co:0);return R(x-t/2-fit/2,q-2-fit/2,x+t/2+fit/2,q+2+fit/2)})));const inv=(vee?s===1:s===-1);let hel=[R(rx,0,rx+rl,Lv)];if(!inv)[pl,hel]=[pl,hel].map(z=>z.map(q=>q.map(a=>[-a[0],a[1]]).reverse()));const nn=inv?[0,-si,co]:[0,si,co],y0=vee?c+s*e0:c+s*rw,z0=vee?zs+e0*ta:zs;roofPart('Perrontag',pl,RJ==='skjult'?hel:null,p.rtex,I,[0,y0,z0],inv?X:nX,[0,inv?co:-co,si],nn)}}
  step('Inventar');grp='Inventar';if(p.sign){const z=h+M(1.6),hh=M(.75);add({n:'Stationsskilt',k:'d',poly:uni([R(sx-sw/2,z,sx+sw/2,z+hh)],...[-1,1].flatMap(q=>[[R(sx+q*sw*.36-.8,h,sx+q*sw*.36+.8,z+.5)],[R(sx+q*sw*.36-1.5,h-t,sx+q*sw*.36+1.5,h+.8)]])),sc:text(p.sign,sx,z+hh/2,hh*.55,sw-3),o:[0,c-td/2,0],u:X,v:Z,c:'sign'})}
  for(const x0 of bx){const bl=M(1.7);if([...xs,...(p.sign?[sx-sw*.36,sx+sw*.36]:[])].some(x=>Math.abs(x-x0)<bl/2+3&&0))continue;const y=c-M(.95)-3,sh=M(.42),bd=M(.45);for(const q of[1.5,bl-1.5-td])add({n:'Bænk ben',k:'d',poly:uni([R(y,h,y+bd,h+sh)],[R(y+bd-1.2,h,y+bd,h+M(.85))]),o:[x0-bl/2+q+td,0,0],u:Y,v:Z,c:'metal'});add({n:'Bænk sæde',k:'d',poly:[R(x0-bl/2,y-.3,x0+bl/2,y+bd-1.25)],sc:[[[x0-bl/2,y+1.2],[x0+bl/2,y+1.2]]],o:[0,0,h+sh+td],u:X,v:Y,c:'timber'});add({n:'Bænk ryg',k:'d',poly:[R(x0-bl/2,h+sh+td+.3,x0+bl/2,h+M(.88))],o:[0,y+bd-1.25-td,0],u:X,v:Z,c:'timber'})}};
 G.hegn=()=>{const L=M(p.l),h=M(p.h);for(let i=0;i<p.n;i++){const y=i*18,T={a:0,x:0,y,z:0};grp='Sektion '+(i+1);if(p.art==='stakit'||p.art==='bane'){step('Hegn');const ft=tabs(L,[],2);const r=rail(L,h,0,p.art);add({n:p.art==='bane'?'Banehegn':'Stakit',k:'d',poly:uni(r,...ft.map(([c])=>[R(c-2.5,-t,c+2.5,.9)])).concat([]),T,o:[0,0,t],u:X,v:Z,c:'trim'});step('Fodstykker');add({n:'Fodskinne',poly:sub([R(0,-3,L,3+td)],ft.map(([c])=>R(c-2.5-fit/2,-fit/2,c+2.5+fit/2,td+fit/2))),T,o:[0,0,t],u:X,v:Y,c:'base'})}
   else{const ark=p.art==='arkade',nb=Math.max(1,Math.round(L/M(3.2)));let f=[R(0,0,L,h)];const os=ark?Array.from({length:nb},(_,k)=>({k:'hul',s:'rund',x:L*(k+.5)/nb,z:-1,w:L/nb-6,h:Math.max(6,h-5)+1})):[];const ft=[.1,.5,.9].map(q=>q*L);step('Mur');
     const sur=os.flatMap(o=>off([shape(o)],2));f=sub(f,os.map(shape));if(ark){add({n:'Mur forplade',poly:f,sc:[...clip(sur.flatMap(c=>c.map((q,i)=>[q,c[(i+1)%c.length]])),f),...tex(p.tex,sub(f,sur),tf)],T,o:[0,-t,0],u:X,v:Z,c:'wall'})}
     const bz=HID?[]:[h*.2,h*.62].filter(z=>z+4<h-1);const bp=sub([R(0,0,L,h)],ft.flatMap(x=>bz.map(z=>R(x-t/2-fit/2,z-fit/2,x+t/2+fit/2,z+4+fit/2))));add({n:ark?'Mur bagplade':'Mur',poly:bp,sc:tex(p.tex,bp,tf),T,o:[0,0,0],u:X,v:Z,c:ark?'wall2':'wall'});
     step('Støtter');for(const x of ft)add({n:'Støtte',poly:uni([ccw([[t,0],[t+Math.min(12,h*.4+3),0],[t+2,h-1.5],[t,h-1.5]])],...bz.map(z=>[R(0,z,t+.5,z+4)])),T,o:[x+t/2,0,0],u:Y,v:Z,c:'floor'});
     step('Dæksten');add({n:'Dæksten',k:'d',poly:[R(0,(ark?-t:0)-.8,L,t+.8)],sc:Array.from({length:Math.floor((L-1)/6)},(_,k)=>[[6*(k+1),(ark?-t:0)-.8],[6*(k+1),t+.8]]),T,o:[0,0,h+td],u:X,v:Y,c:'trim'})}}};
 G[S.type]();
 parts.forEach((q,i)=>q.i=i);
 parts.sort((a,b)=>steps.indexOf(a.st)-steps.indexOf(b.st)||a.i-b.i).forEach((q,i)=>{q.id=i+1;const w=cross(q.u,q.v);q.w=w;q.th=q.k==='t'?t:td});
 return{parts,faces,warn:[...new Set(warn)],steps:steps.filter(s=>parts.some(q=>q.st===s))}}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

/* pladelægning: skyline, største først, evt. drejet 90 grader */
function nest(parts,S){const res=[],big=[],mg=S.gap,k2=S.kerf/2;for(const k of['t','d']){const its=parts.filter(p=>p.k===k).map(p=>{const b=bb(p.poly);return{p,b,w:b[2]-b[0]+2*k2,h:b[3]-b[1]+2*k2}}).sort((a,b)=>Math.max(b.w,b.h)-Math.max(a.w,a.h));let sh=[];const W=S.sw-2*S.edge,H=S.sh-2*S.edge;
  const place=(s,it)=>{let best=null;for(const rot of[0,1]){const w=(rot?it.h:it.w)+mg,h=(rot?it.w:it.h)+mg;if(w>W+mg+.001||h>H+mg+.001)continue;for(let i=0;i<s.sky.length;i++){const x=s.sky[i][0];if(x+w>W+mg+.001)continue;let y=0,j=i,waste=0;while(j<s.sky.length&&s.sky[j][0]<x+w-1e-6){y=Math.max(y,s.sky[j][1]);j++}if(y+h>H+mg+.001)continue;const sc=y+h+x*.001;if(!best||sc<best.sc)best={sc,x,y,w,h,rot}}}
   if(!best)return false;const{x,y,w,h,rot}=best,ns=[];let after=null;for(let i=0;i<s.sky.length;i++){const a=s.sky[i][0],e=i+1<s.sky.length?s.sky[i+1][0]:W+mg,l=s.sky[i][1];if(e<=x+1e-6||a>=x+w-1e-6)ns.push([a,l]);else{if(a<x-1e-6)ns.push([a,l]);if(e>x+w+1e-6)after=[x+w,l]}}ns.push([x,y+h]);if(after)ns.push(after);ns.sort((a,b)=>a[0]-b[0]);s.sky=ns;s.it.push({p:it.p,b:it.b,x:x+S.edge,y:y+S.edge,rot,w:w-mg,h:h-mg});return true};
  for(const it of its){if(Math.min(it.w,it.h)>Math.min(W,H)+.001||Math.max(it.w,it.h)>Math.max(W,H)+.001){big.push(it.p);continue}if(sh.some(s=>place(s,it)))continue;const s={k,sky:[[0,0]],it:[]};sh.push(s);place(s,it)}res.push(...sh)}
 res.forEach((s,i)=>s.nr=i+1);return{sheets:res,big}}
/* punkt i delens plan -> plade (y nedad, set fra ydersiden) */
const onSheet=(it,k2)=>it.rot?([x,y])=>[it.x+k2+(y-it.b[1]),it.y+k2+(x-it.b[0])]:([x,y])=>[it.x+k2+(x-it.b[0]),it.y+k2+(it.b[3]-y)];
function sheetGeo(s,S,num){const cut=[],open=[],sc=[],nu=[];for(const it of s.it){const f=onSheet(it,S.kerf/2),P=it.p.poly,ps=S.kerf>0?off(P,S.kerf/2):P;const hs=[],os=[];ps.forEach(q=>(area(q)<0?hs:os).push(q.map(f)));it.p.cl.forEach(l=>open.push(l.map(f)));it.p.sc.forEach(l=>sc.push(l.map(f)));cut.push(...hs,...os);
  if(num){const o=P[0],h=2.4;let best=[(it.b[0]+it.b[2])/2,(it.b[1]+it.b[3])/2],bd=-1;for(let i=1;i<10;i++)for(let j=1;j<10;j++){const x=it.b[0]+(it.b[2]-it.b[0])*i/10,y=it.b[1]+(it.b[3]-it.b[1])*j/10;if(!inside(P,x,y))continue;let d=1e9;for(const q of P)for(let a=0,b=q.length-1;a<q.length;b=a++){const A=q[b],B=q[a],vx=B[0]-A[0],vy=B[1]-A[1],l=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((x-A[0])*vx+(y-A[1])*vy)/l));d=Math.min(d,Math.hypot(x-A[0]-vx*t,y-A[1]-vy*t))}if(d>bd){bd=d;best=[x,y]}}const c=f(best);nu.push({c,id:it.p.id,r:bd,l:text(String(it.p.id),0,0,Math.min(h,bd*1.1)).map(q=>q.map(([x,y])=>[c[0]+x,c[1]-y]))})}}
 return{cut,open,sc,nu}}
const f2=v=>+v.toFixed(3);
/* rotation 90 spejler ikke: tjek fortegn */
const path=(l,c)=>'M'+l.map(q=>f2(q[0])+' '+f2(q[1])).join('L')+(c?'Z':'');
function svg(s,S,num){const g=sheetGeo(s,S,num);return`<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${S.sw}mm" height="${S.sh}mm" viewBox="0 0 ${S.sw} ${S.sh}">\n<g id="RIDS" fill="none" stroke="#0000ff" stroke-width="0.1"><path d="${g.sc.map(l=>path(l)).join('')}"/></g>\n${num?`<g id="NUMRE" fill="none" stroke="#00a000" stroke-width="0.1"><path d="${g.nu.flatMap(n=>n.l).map(l=>path(l)).join('')}"/></g>\n`:''}<g id="SKAER" fill="none" stroke="#ff0000" stroke-width="0.1">${g.open.length?`<path d="${g.open.map(l=>path(l)).join('')}"/>`:''}${g.cut.map(l=>`<path d="${path(l,1)}"/>`).join('')}</g>\n</svg>`}
function dxf(s,S,num){const g=sheetGeo(s,S,num),o=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','TABLES','0','TABLE','2','LAYER','70','3'];for(const[n,c]of[['SKAER',1],['RIDS',5],['NUMRE',3]])o.push('0','LAYER','2',n,'70','0','62',c,'6','CONTINUOUS');o.push('0','ENDTAB','0','ENDSEC','0','SECTION','2','ENTITIES');
 const pl=(l,la,c)=>{if(l.length===2&&!c){o.push('0','LINE','8',la,'10',f2(l[0][0]),'20',f2(S.sh-l[0][1]),'11',f2(l[1][0]),'21',f2(S.sh-l[1][1]));return}o.push('0','POLYLINE','8',la,'66','1','70',c?1:0);for(const q of l)o.push('0','VERTEX','8',la,'10',f2(q[0]),'20',f2(S.sh-q[1]));o.push('0','SEQEND')};
 g.sc.forEach(l=>pl(l,'RIDS'));if(num)g.nu.forEach(n=>n.l.forEach(l=>pl(l,'NUMRE')));g.open.forEach(l=>pl(l,'SKAER'));g.cut.forEach(l=>pl(l,'SKAER',1));o.push('0','ENDSEC','0','EOF');return o.join('\n')}
/* prøvestykke: slidser med forskellig pasning + en tap */
function prove(S){const v=[-.1,-.05,0,.05,.1,.15,.2,.3],mk=(poly,sc,id)=>({p:{poly,sc,cl:[],id},b:bb(poly),x:0,y:0,rot:0}),L=v.length*13+4;const a=mk([R(0,0,L,24),...v.map((f,i)=>R(6+i*13,11,6+i*13+S.t+f,20).reverse())],v.flatMap((f,i)=>text((f<0?'-':'')+Math.abs(f).toFixed(2),7+i*13,5,2.6)),1),b=mk([[[0,0],[24,0],[24,14],[16.5,14],[16.5,20],[7.5,20],[7.5,14],[0,14]]],text('TAP',12,7,3),2);a.x=S.edge;a.y=S.edge;b.x=S.edge;b.y=S.edge+28;return{it:[a,b],k:'t',nr:0}}
root.GEO={prove,off,build,nest,sheetGeo,svg,dxf,path,shape,panes,bb,inside,area,cross,isD,onSheet};
})(typeof window!=='undefined'?window:globalThis);
