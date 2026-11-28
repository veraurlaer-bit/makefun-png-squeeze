const fs=require('node:fs'),P=require('node:path'),Z=require('node:zlib');
const SIG=Buffer.from([137,80,78,71,13,10,26,10]);
let T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}
let C=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^-1)>>>0};
let H=(t,d)=>{let b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'ascii');d.copy(b,8);b.writeUInt32BE(C(b.subarray(4,8+d.length)),8+d.length);return b};
let IH=(w,h,t)=>{let d=Buffer.alloc(13);d.writeUInt32BE(w,0);d.writeUInt32BE(h,4);d[8]=8;d[9]=t;return H('IHDR',d)};
let pa=(a,b,c)=>{let p=a+b-c,qa=Math.abs(p-a),qb=Math.abs(p-b),qc=Math.abs(p-c);return qa<=qb&&qa<=qc?a:qb<=qc?b:c};
function F(r,u,b,m){let n=r.length,o=Buffer.alloc(n);for(let i=0;i<n;i++){let a=i>=b?r[i-b]:0,up=u?u[i]:0,c=u&&i>=b?u[i-b]:0,x=r[i],v;if(m===0)v=x;else if(m===1)v=x-a;else if(m===2)v=x-up;else if(m===3)v=x-((a+up)>>1);else v=x-pa(a,up,c);o[i]=v&255}return o}
function S(rs,b,m){let n=rs[0].length,s=Buffer.alloc(rs.length*(n+1));for(let y=0;y<rs.length;y++){let r=rs[y],u=y?rs[y-1]:null,p=y*(n+1);if(m>=0){s[p]=m;F(r,u,b,m).copy(s,p+1)}else{let q=null,bm=0,bs=1/0;for(let k=0;k<5;k++){let f=F(r,u,b,k),sc=0;for(let i=0;i<n;i++){let v=f[i];sc+=v<128?v:256-v}if(sc<bs){bs=sc;q=f;bm=k}}s[p]=bm;q.copy(s,p+1)}}return s}
function PNG(t,s,pl,tr,w,h){let a=[SIG,IH(w,h,t)];if(t===3)a.push(H('PLTE',pl));if(tr&&tr.length)a.push(H('tRNS',tr));a.push(H('IDAT',Z.deflateSync(s,{level:9})));a.push(H('IEND',Buffer.alloc(0)));return Buffer.concat(a)}
function load(buf){if(!buf.subarray(0,8).equals(SIG))throw 0;let o=8,ids=[],w,h,ct;while(o+8<=buf.length){let n=buf.readUInt32BE(o),ty=buf.toString('ascii',o+4,o+8),d=buf.subarray(o+8,o+8+n);if(ty==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9]}else if(ty==='IDAT')ids.push(d);o+=12+n;if(ty==='IEND')break}if(ct!==6||!w||!h)throw 0;let f=Z.inflateSync(Buffer.concat(ids)),rgba=Buffer.alloc(w*h*4);for(let y=0;y<h;y++){let a=y*(w*4+1);f.copy(rgba,y*w*4,a+1,a+1+w*4)}return {w,h,rgba}}
let I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(let id of fs.readdirSync(I,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort()){
 let src=P.join(I,id,'image.png'),dst=P.join(O,id,'image.png');
 try{
  fs.mkdirSync(P.dirname(dst),{recursive:true});
  let buf=fs.readFileSync(src),{w,h,rgba}=load(buf);
  let ao=true,ag=true,cnt=new Map();
  for(let i=0;i<rgba.length;i+=4){
   let r=rgba[i],g=rgba[i+1],b=rgba[i+2],a=rgba[i+3];
   if(a!==255)ao=false;
   if(r!==g||g!==b)ag=false;
   if(cnt){let k=((r<<24)|(g<<16)|(b<<8)|a)>>>0,v=cnt.get(k);if(v)cnt.set(k,v+1);else if(cnt.size<256)cnt.set(k,1);else cnt=null}
  }
  let t=ag?(ao?0:4):(ao?2:6),cs=[t],pl,tr,ix;
  if(cnt){
   let es=[...cnt].sort((a,b)=>b[1]-a[1]);
   pl=Buffer.alloc(es.length*3);let al=Buffer.alloc(es.length),last=-1;ix=new Map();
   for(let i=0;i<es.length;i++){let k=es[i][0],r=k>>>24,g=(k>>>16)&255,b=(k>>>8)&255,a=k&255;pl[i*3]=r;pl[i*3+1]=g;pl[i*3+2]=b;al[i]=a;if(a!==255)last=i;ix.set(k,i)}
   if(last>=0)tr=al.subarray(0,last+1);
   cs.push(3);
  }
  let best=null;
  for(let ty of cs){
   let bpp=ty===0||ty===3?1:ty===4?2:ty===2?3:4,n=w*bpp,rs=Array(h);
   for(let y=0;y<h;y++){
    let r=Buffer.alloc(n),o=0;
    for(let x=0;x<w;x++){
     let i=(y*w+x)*4,R=rgba[i],G=rgba[i+1],B=rgba[i+2],A=rgba[i+3];
     if(ty===0)r[o++]=R;
     else if(ty===4){r[o++]=R;r[o++]=A}
     else if(ty===2){r[o++]=R;r[o++]=G;r[o++]=B}
     else if(ty===6){r[o++]=R;r[o++]=G;r[o++]=B;r[o++]=A}
     else {let k=((R<<24)|(G<<16)|(B<<8)|A)>>>0;r[o++]=ix.get(k)}
    }
    rs[y]=r;
   }
   for(let m of [0,4,-1]){
    let out=PNG(ty,S(rs,bpp,m),ty===3?pl:null,ty===3?tr:null,w,h);
    if(!best||out.length<best.length)best=out;
   }
  }
  fs.writeFileSync(dst,best);
 }catch(e){
  try{fs.mkdirSync(P.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}catch(_){}
 }
}
