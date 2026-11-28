const fs=require('node:fs'),P=require('node:path'),Z=require('node:zlib');
const SIG=Buffer.from([137,80,78,71,13,10,26,10]);
let T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}
let C=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^-1)>>>0};
let H=(t,d)=>{let b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'ascii');d.copy(b,8);b.writeUInt32BE(C(b.subarray(4,8+d.length)),8+d.length);return b};
let IH=(w,h,t)=>{let d=Buffer.alloc(13);d.writeUInt32BE(w,0);d.writeUInt32BE(h,4);d[8]=8;d[9]=t;return H('IHDR',d)};
let pa=(a,b,c)=>{let p=a+b-c,qa=Math.abs(p-a),qb=Math.abs(p-b),qc=Math.abs(p-c);return qa<=qb&&qa<=qc?a:qb<=qc?b:c};
function F(r,u,b,m){let n=r.length,o=Buffer.alloc(n);for(let i=0;i<n;i++){let a=i>=b?r[i-b]:0,up=u?u[i]:0,c=u&&i>=b?u[i-b]:0,x=r[i],v;if(m===0)v=x;else if(m===1)v=x-a;else if(m===2)v=x-up;else if(m===3)v=x-((a+up)>>1);else v=x-pa(a,up,c);o[i]=v&255}return o}
let seen=new Uint32Array(65536),stamp=0;
function S(rs,b,m){let n=rs[0].length,s=Buffer.alloc(rs.length*(n+1));for(let y=0;y<rs.length;y++){let r=rs[y],u=y?rs[y-1]:null,p=y*(n+1);if(m>=0){s[p]=m;F(r,u,b,m).copy(s,p+1)}else{let q=null,bm=0,bs=1/0;for(let k=0;k<5;k++){let f=F(r,u,b,k),sc=0;if(m===-3){stamp++;for(let i=1;i<n;i++){let pr=(f[i-1]<<8)|f[i];if(seen[pr]!==stamp){seen[pr]=stamp;sc++}}}else{for(let i=0;i<n;i++){let v=f[i];sc+=v<128?v:256-v;if(m===-2&&v)sc+=4}}if(sc<bs){bs=sc;q=f;bm=k}}s[p]=bm;q.copy(s,p+1)}}return s}
function SB(rs,b){let n=rs[0].length,s=Buffer.alloc(rs.length*(n+1));for(let y=0;y<rs.length;y++){let r=rs[y],u=y?rs[y-1]:null,p=y*(n+1),bm=0,bs=1/0,bq=null;let before=s.subarray(Math.max(0,p-32768),p);for(let k=0;k<5;k++){let f=F(r,u,b,k),tr=Buffer.alloc(n+1);tr[0]=k;f.copy(tr,1);let co=Z.deflateSync(tr,before.length?{level:4,memLevel:9,dictionary:before}:{level:4,memLevel:9}).length;if(co<bs){bs=co;bm=k;bq=f}}s[p]=bm;bq.copy(s,p+1)}return s}
function load(buf){if(!buf.subarray(0,8).equals(SIG))throw 0;let o=8,ids=[],w,h,ct,dep,il;while(o+8<=buf.length){let n=buf.readUInt32BE(o),ty=buf.toString('ascii',o+4,o+8),d=buf.subarray(o+8,o+8+n);if(ty==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);dep=d[8];ct=d[9];il=d[12]}else if(ty==='IDAT')ids.push(d);o+=12+n;if(ty==='IEND')break}if(ct!==6||dep!==8||il!==0||!w||!h)throw 0;let f=Z.inflateSync(Buffer.concat(ids)),st=w*4,rgba=Buffer.alloc(st*h);if(f.length!==h*(st+1))throw 0;for(let y=0;y<h;y++){let a=y*(st+1),m=f[a],d=y*st;if(m>4)throw 0;for(let x=0;x<st;x++){let lf=x>=4?rgba[d+x-4]:0,up=y?rgba[d+x-st]:0,ul=y&&x>=4?rgba[d+x-st-4]:0,p=0;if(m===1)p=lf;else if(m===2)p=up;else if(m===3)p=(lf+up)>>1;else if(m===4)p=pa(lf,up,ul);rgba[d+x]=(f[a+1+x]+p)&255}}return {w,h,rgba}}
let I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(let id of fs.readdirSync(I,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort()){
 let src=P.join(I,id,'image.png'),dst=P.join(O,id,'image.png');
 try{
  fs.mkdirSync(P.dirname(dst),{recursive:true});
  let buf=fs.readFileSync(src),{w,h,rgba}=load(buf);
  let ao=true,ag=true,cnt=new Map(),a01=true,tkey=-1,tok=true;
  for(let i=0;i<rgba.length;i+=4){
   let r=rgba[i],g=rgba[i+1],b=rgba[i+2],a=rgba[i+3];
   if(a!==255)ao=false;
   if(r!==g||g!==b)ag=false;
   if(a!==0&&a!==255)a01=false;
   if(a===0){let k=(r<<16)|(g<<8)|b;if(tkey===-1)tkey=k;else if(tkey!==k)tok=false}
   if(cnt){let k=((r<<24)|(g<<16)|(b<<8)|a)>>>0,v=cnt.get(k);if(v)cnt.set(k,v+1);else if(cnt.size<256)cnt.set(k,1);else cnt=null}
  }
  if(tkey>=0&&tok)for(let i=0;i<rgba.length;i+=4){if(rgba[i+3]===255&&(((rgba[i]<<16)|(rgba[i+1]<<8)|rgba[i+2])===tkey)){tok=false;break}}
  let cs=[];
  if(ag){cs.push({t:ao?0:4});if(!ao&&a01&&tok&&tkey>=0){let tr=Buffer.alloc(2);tr.writeUInt16BE((tkey>>16)&255,0);cs.push({t:0,tr})}}
  else{cs.push({t:ao?2:6});if(!ao&&a01&&tok&&tkey>=0){let tr=Buffer.alloc(6);tr.writeUInt16BE((tkey>>16)&255,0);tr.writeUInt16BE((tkey>>8)&255,2);tr.writeUInt16BE(tkey&255,4);cs.push({t:2,tr})}}
  if(cnt){
   for(let ord=0;ord<2;ord++){
    let es=[...cnt].sort((a,b)=>{let ta=(a[0]&255)<255?0:1,tb=(b[0]&255)<255?0:1;if(ta!==tb)return ta-tb;if(ord===0)return b[1]-a[1]||a[0]-b[0];let la=299*(a[0]>>>24)+587*((a[0]>>>16)&255)+114*((a[0]>>>8)&255),lb=299*(b[0]>>>24)+587*((b[0]>>>16)&255)+114*((b[0]>>>8)&255);return la-lb||a[0]-b[0]});
    let pl=Buffer.alloc(es.length*3),al=Buffer.alloc(es.length),last=-1,ix=new Map();
    for(let i=0;i<es.length;i++){let k=es[i][0];pl[i*3]=k>>>24;pl[i*3+1]=(k>>>16)&255;pl[i*3+2]=(k>>>8)&255;al[i]=k&255;if((k&255)!==255)last=i;ix.set(k,i)}
    cs.push({t:3,pl,tr:last>=0?al.subarray(0,last+1):null,ix,ord});
   }
  }
  let cands=[];
  for(let c of cs){
   let ty=c.t,bpp=ty===0||ty===3?1:ty===4?2:ty===2?3:4,n=w*bpp,rs=Array(h);
   for(let y=0;y<h;y++){
    let r=Buffer.alloc(n),o=0;
    for(let x=0;x<w;x++){
     let i=(y*w+x)*4,R=rgba[i],G=rgba[i+1],B=rgba[i+2],A=rgba[i+3];
     if(ty===0)r[o++]=R;
     else if(ty===4){r[o++]=R;r[o++]=A}
     else if(ty===2){r[o++]=R;r[o++]=G;r[o++]=B}
     else if(ty===6){r[o++]=R;r[o++]=G;r[o++]=B;r[o++]=A}
     else r[o++]=c.ix.get(((R<<24)|(G<<16)|(B<<8)|A)>>>0);
    }
    rs[y]=r;
   }
   c.rs=rs;c.bpp=bpp;
   let oh=57+(c.pl?12+c.pl.length:0)+(c.tr?12+c.tr.length:0);
   c.oh=oh;
   let modes=ty===3?(c.ord===0?[0,1,-1]:[0,-1,-3]):[0,1,2,4,-1,-3];
   for(let m of modes){
    let s=S(rs,bpp,m),z=Z.deflateSync(s,{level:6});
    cands.push({c,s,sz:oh+z.length,z});
   }
  }
  cands.sort((a,b)=>a.sz-b.sz);
  let best=cands[0];
  {let c=best.c,s=SB(c.rs,c.bpp),z=Z.deflateSync(s,{level:6}),sz=c.oh+z.length;if(sz<best.sz)best={c,s,sz,z};}
  for(let k=0;k<Math.min(2,cands.length);k++){
   let cd=cands[k],z=Z.deflateSync(cd.s,{level:9}),sz=cd.c.oh+z.length;
   if(sz<best.sz)best={c:cd.c,s:cd.s,sz,z};
  }
  {let z=Z.deflateSync(best.s,{level:9}),sz=best.c.oh+z.length;if(sz<best.sz)best={c:best.c,s:best.s,sz,z};}
  for(let opt of [{level:9,memLevel:9},{level:9,strategy:Z.constants.Z_FILTERED}]){
   let z=Z.deflateSync(best.s,opt),sz=best.c.oh+z.length;
   if(sz<best.sz)best={c:best.c,s:best.s,sz,z};
  }
  let c=best.c,a=[SIG,IH(w,h,c.t)];
  if(c.t===3)a.push(H('PLTE',c.pl));
  if(c.tr&&c.tr.length)a.push(H('tRNS',c.tr));
  a.push(H('IDAT',best.z));a.push(H('IEND',Buffer.alloc(0)));
  fs.writeFileSync(dst,Buffer.concat(a));
 }catch(e){
  try{fs.mkdirSync(P.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}catch(_){}
 }
}
