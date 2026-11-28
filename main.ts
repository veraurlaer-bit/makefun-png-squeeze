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
// zopfli-lite v4: sublen match finding + optimal parse + iterative Huffman.


const LEN_BASE=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const LEN_EXTRA=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
const DIST_BASE=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
const DIST_EXTRA=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
const CLEN_ORDER=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
const LEN_SYM=new Uint8Array(259), LEN_EB=new Uint8Array(259), LEN_EV=new Uint16Array(259);
for(let len=3;len<=258;len++){
  let s=28;
  if(len<258){ s=0; for(let i=0;i<29;i++){ if(LEN_BASE[i]<=len) s=i; else break; } }
  LEN_SYM[len]=s; LEN_EB[len]=LEN_EXTRA[s]; LEN_EV[len]=len-LEN_BASE[s];
}
const DIST_SYM=new Uint8Array(32769), DIST_EB=new Uint8Array(32769), DIST_EV=new Uint16Array(32769);
for(let d=1;d<=32768;d++){
  let s=0; for(let i=0;i<30;i++){ if(DIST_BASE[i]<=d) s=i; else break; }
  DIST_SYM[d]=s; DIST_EB[d]=DIST_EXTRA[s]; DIST_EV[d]=d-DIST_BASE[s];
}
// length-symbol boundary lengths (start of each symbol's range)
const LEN_BOUNDS=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];

function huffmanLengths(freq, maxBits){
  const n=freq.length;
  const lengths=new Uint8Array(n);
  const syms=[];
  for(let i=0;i<n;i++) if(freq[i]>0) syms.push(i);
  if(syms.length===0) return lengths;
  if(syms.length===1){ lengths[syms[0]]=1; return lengths; }
  let list=syms.map(s=>({w:freq[s], c:new Map([[s,1]])}));
  list.sort((a,b)=>a.w-b.w);
  for(let level=0; level<maxBits-1; level++){
    const packages=[];
    for(let i=0;i+1<list.length;i+=2){
      const a=list[i], b=list[i+1];
      const c=new Map(a.c);
      for(const [s,k] of b.c) c.set(s,(c.get(s)||0)+k);
      packages.push({w:a.w+b.w, c});
    }
    const leaves=syms.map(s=>({w:freq[s], c:new Map([[s,1]])}));
    list=leaves.concat(packages).sort((a,b)=>a.w-b.w);
  }
  const need=2*syms.length-2;
  const chosen=list.slice(0, need);
  for(const it of chosen) for(const [s,k] of it.c) lengths[s]+=k;
  return lengths;
}

function codesFromLengths(lengths){
  const blCount=new Uint32Array(16);
  for(const l of lengths) if(l) blCount[l]++;
  const nextCode=new Uint32Array(16);
  let code=0;
  for(let bits=1;bits<=15;bits++){ code=(code+blCount[bits-1])<<1; nextCode[bits]=code; }
  const codes=new Uint32Array(lengths.length);
  for(let i=0;i<lengths.length;i++){ const l=lengths[i]; if(l) codes[i]=nextCode[l]++; }
  return codes;
}

class BitWriter{
  constructor(){ this.bytes=[]; this.acc=0; this.nbits=0; }
  write(value, n){
    this.acc |= (value << this.nbits);
    this.nbits += n;
    while(this.nbits>=8){ this.bytes.push(this.acc & 255); this.acc>>>=8; this.nbits-=8; }
  }
  writeCode(code, len){
    let rev=0;
    for(let i=0;i<len;i++) rev=(rev<<1)|((code>>i)&1);
    this.write(rev, len);
  }
  finish(){
    if(this.nbits>0){ this.bytes.push(this.acc & 255); this.acc=0; this.nbits=0; }
    return Buffer.from(this.bytes);
  }
}

function adler32(buf){
  let a=1,b=0;
  for(let i=0;i<buf.length;i++){ a=(a+buf[i])%65521; b=(b+a)%65521; }
  return ((b<<16)|a)>>>0;
}

// Sublen match finding. For each position, store breakpoints (len,dist):
// sublen[len] = smallest dist achieving match length >= len... precisely:
// for exact length len, smallest dist with a match of length at least len.
// Breakpoints: maximal len for each distinct dist value, ascending len, ascending dist.
function findMatches(data, maxChain, budget){
  const n=data.length;
  const head=new Int32Array(65536).fill(-1);
  const prev=new Int32Array(n).fill(-1);
  const bpStart=new Int32Array(n+1);
  const bpLen=[], bpDist=[];
  const same=new Uint16Array(n+1);
  for(let i=n-1;i>=0;i--) same[i]= (i+1<n && data[i]===data[i+1]) ? Math.min(258, same[i+1]+1) : 1;
  for(let i=0;i<n;i++){
    bpStart[i]=bpLen.length;
    if(i+2<n){
      const h=(((data[i]<<16)^(data[i+1]<<8)^data[i+2])*2654435761>>>16)&65535;
      const maxLen=Math.min(258, n-i);
      let bestLength=2;
      if(i>0 && data[i-1]===data[i] && same[i]>=3){
        const rl=Math.min(same[i], maxLen);
        bpLen.push(rl); bpDist.push(1); bestLength=rl;
      }
      if(bestLength<maxLen && (!budget || budget.left>0)){
        let cand=head[h], tries=0;
        while(cand>=0 && i-cand<=32768 && tries<maxChain){
          // candidate only helps if its match exceeds bestLength: byte at bestLength must match
          if(data[cand+bestLength]===data[i+bestLength]){
            let l=0;
            while(l+4<=maxLen && data[cand+l]===data[i+l] && data[cand+l+1]===data[i+l+1] && data[cand+l+2]===data[i+l+2] && data[cand+l+3]===data[i+l+3]) l+=4;
            while(l<maxLen && data[cand+l]===data[i+l]) l++;
            if(l>bestLength){
              bpLen.push(l); bpDist.push(i-cand); bestLength=l;
              if(l>=maxLen) break;
            }
          }
          cand=prev[cand]; tries++; if(budget){ budget.tries++; if(--budget.left<=0) break; }
        }
      }
      prev[i]=head[h]; head[h]=i;
    }
  }
  bpStart[n]=bpLen.length;
  return {bpStart, bpLen:Uint16Array.from(bpLen), bpDist:Uint16Array.from(bpDist)};
}

function optimalParse(data, start, end, matches, litFreq, distFreq){
  const {bpStart,bpLen,bpDist}=matches;
  const n=end-start;
  const cost=new Float64Array(n+1);
  const choiceLen=new Uint16Array(n);
  const choiceDist=new Uint16Array(n);
  let totL=0, totD=0;
  for(let i=0;i<288;i++) totL+=litFreq[i];
  for(let i=0;i<32;i++) totD+=distFreq[i];
  const litCost=new Float64Array(288), distCost=new Float64Array(30);
  for(let i=0;i<288;i++) litCost[i]=Math.log2(totL)-Math.log2(litFreq[i]||1);
  for(let i=0;i<30;i++) distCost[i]=Math.log2(Math.max(totD,1))-Math.log2(distFreq[i]||1);
  const lenCost=new Float64Array(259);
  for(let l=3;l<=258;l++) lenCost[l]=litCost[257+LEN_SYM[l]]+LEN_EB[l];
  const distCostFull=new Float64Array(32769);
  for(let d=1;d<=32768;d++) distCostFull[d]=distCost[DIST_SYM[d]]+DIST_EB[d];
  for(let ii=n-1; ii>=0; ii--){
    const i=start+ii;
    let best=cost[ii+1] + litCost[data[i]];
    let bl=0, bd=0;
    const maxL=end-i;
    let prevL=2;
    for(let k=bpStart[i]; k<bpStart[i+1]; k++){
      let L=bpLen[k];
      if(L>maxL) L=maxL;
      if(L<=prevL){ if(L>=maxL) break; else continue; }
      const D=bpDist[k], dc=distCostFull[D];
      const lim=Math.min(L,32);
      for(let cl=prevL+1; cl<=lim; cl++){
        const c=cost[ii+cl] + lenCost[cl] + dc;
        if(c<best){ best=c; bl=cl; bd=D; }
      }
      if(L>32){
        for(let ci=0;ci<LEN_BOUNDS.length;ci++){
          const cl=LEN_BOUNDS[ci];
          if(cl<=Math.max(prevL,32)) continue;
          if(cl>L) break;
          const c=cost[ii+cl] + lenCost[cl] + dc;
          if(c<best){ best=c; bl=cl; bd=D; }
        }
        const c=cost[ii+L] + lenCost[L] + dc;
        if(c<best){ best=c; bl=L; bd=D; }
      }
      prevL=L;
      if(L>=maxL) break;
    }
    cost[ii]=best; choiceLen[ii]=bl; choiceDist[ii]=bd;
  }
  return {choiceLen, choiceDist, bits:cost[0]};
}

function greedyParse(data, start, end, matches){
  const {bpStart,bpLen,bpDist}=matches;
  const choiceLen=new Uint16Array(end-start), choiceDist=new Uint16Array(end-start);
  const longestAt=(i)=>{
    const cnt=bpStart[i+1]-bpStart[i];
    if(cnt===0) return [0,0];
    const k=bpStart[i]+cnt-1;
    const L=Math.min(bpLen[k], end-i);
    return L>=3 ? [L, bpDist[k]] : [0,0];
  };
  let i=start;
  while(i<end){
    const ii=i-start;
    let [bl,bd]=longestAt(i);
    if(bl>=3 && i+1<end){
      const [nl]=longestAt(i+1);
      if(nl>bl){ bl=0; bd=0; }
    }
    choiceLen[ii]=bl; choiceDist[ii]=bd;
    i+= bl===0?1:bl;
  }
  return {choiceLen, choiceDist};
}

function countFreq(data, start, end, choiceLen, choiceDist){
  const litFreq=new Uint32Array(288), distFreq=new Uint32Array(32);
  let i=start;
  while(i<end){
    const ii=i-start, l=choiceLen[ii];
    if(l===0){ litFreq[data[i]]++; i++; }
    else { litFreq[257+LEN_SYM[l]]++; distFreq[DIST_SYM[choiceDist[ii]]]++; i+=l; }
  }
  litFreq[256]=1;
  return {litFreq, distFreq};
}

function emitBlock(bw, data, start, end, choiceLen, choiceDist, litLen, distLen, isFinal){
  const litCodes=codesFromLengths(litLen), distCodes=codesFromLengths(distLen);
  let hlit=288; while(hlit>257 && litLen[hlit-1]===0) hlit--;
  let hdist=32; while(hdist>1 && distLen[hdist-1]===0) hdist--;
  const clSeq=[];
  for(let i=0;i<hlit;i++) clSeq.push(litLen[i]);
  for(let i=0;i<hdist;i++) clSeq.push(distLen[i]);
  const rle=[];
  for(let i=0;i<clSeq.length;){
    const v=clSeq[i];
    let run=1; while(i+run<clSeq.length && clSeq[i+run]===v) run++;
    if(v===0){
      let r=run;
      while(r>=11){ const take=Math.min(r,138); rle.push([18,7,take-11]); r-=take; }
      if(r>=3){ rle.push([17,3,r-3]); r=0; }
      while(r-->0) rle.push([0,0,0]);
    } else {
      rle.push([v,0,0]);
      let r=run-1;
      while(r>=3){ const take=Math.min(r,6); rle.push([16,2,take-3]); r-=take; }
      while(r-->0) rle.push([v,0,0]);
    }
    i+=run;
  }
  const clFreq=new Uint32Array(19);
  for(const [s] of rle) clFreq[s]++;
  const clLen=huffmanLengths(clFreq,7);
  const clCodes=codesFromLengths(clLen);
  let hclen=19; while(hclen>4 && clLen[CLEN_ORDER[hclen-1]]===0) hclen--;
  bw.write(isFinal?1:0,1);
  bw.write(2,2);
  bw.write(hlit-257,5);
  bw.write(hdist-1,5);
  bw.write(hclen-4,4);
  for(let i=0;i<hclen;i++) bw.write(clLen[CLEN_ORDER[i]],3);
  for(const [s,eb,ev] of rle){ bw.writeCode(clCodes[s], clLen[s]); if(eb) bw.write(ev,eb); }
  let i=start;
  while(i<end){
    const ii=i-start, l=choiceLen[ii];
    if(l===0){ bw.writeCode(litCodes[data[i]], litLen[data[i]]); i++; }
    else {
      const ls=LEN_SYM[l], ds=DIST_SYM[choiceDist[ii]];
      bw.writeCode(litCodes[257+ls], litLen[257+ls]);
      if(LEN_EB[l]) bw.write(LEN_EV[l], LEN_EB[l]);
      bw.writeCode(distCodes[ds], distLen[ds]);
      if(DIST_EB[choiceDist[ii]]) bw.write(DIST_EV[choiceDist[ii]], DIST_EB[choiceDist[ii]]);
      i+=l;
    }
  }
  bw.writeCode(litCodes[256], litLen[256]);
}

function deflateOpt(data, opts={}){
  const maxChain=opts.maxChain??128;
  const iterations=opts.iterations??3;
  const blockSize=opts.blockSize??262144;
  const matches=findMatches(data, maxChain, opts.budget);
  const bw=new BitWriter();
  const n=data.length;
  for(let start=0; start<n; start+=blockSize){
    const end=Math.min(n, start+blockSize);
    const isFinal=end===n;
    // initial lengths from greedy parse
    let parse=greedyParse(data, start, end, matches);
    let f=countFreq(data, start, end, parse.choiceLen, parse.choiceDist);
    for(let it=0; it<iterations; it++){
      parse=optimalParse(data, start, end, matches, f.litFreq, f.distFreq);
      f=countFreq(data, start, end, parse.choiceLen, parse.choiceDist);
    }
    parse=optimalParse(data, start, end, matches, f.litFreq, f.distFreq);
    f=countFreq(data, start, end, parse.choiceLen, parse.choiceDist);
    let litLen=huffmanLengths(f.litFreq,15);
    let distLen=huffmanLengths(f.distFreq,15);
    if(distLen.every(x=>x===0)) distLen[0]=1;
    emitBlock(bw, data, start, end, parse.choiceLen, parse.choiceDist, litLen, distLen, isFinal);
  }
  const body=bw.finish();
  const out=Buffer.alloc(2+body.length+4);
  out[0]=0x78; out[1]=0xDA;
  body.copy(out,2);
  out.writeUInt32BE(adler32(data), 2+body.length);
  return out;
}



let BUDGET={left:3500000000,tries:0};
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
    let s=S(rs,bpp,m),z=Z.deflateSync(s,{level:4});
    cands.push({c,s,sz:oh+z.length,z});
   }
  }
  cands.sort((a,b)=>a.sz-b.sz);
  let best=cands[0];
  {let c=best.c,s=SB(c.rs,c.bpp),z=Z.deflateSync(s,{level:4}),sz=c.oh+z.length;if(sz<best.sz)best={c,s,sz,z};}
  {let z=Z.deflateSync(best.s,{level:9}),sz=best.c.oh+z.length;if(sz<best.sz)best={c:best.c,s:best.s,sz,z};}
  {let big=best.s.length>1000000;let z=deflateOpt(best.s,{maxChain:big?384:768,iterations:big?2:3,blockSize:262144,budget:BUDGET}),sz=best.c.oh+z.length;if(sz<best.sz)best={c:best.c,s:best.s,sz,z};}
  if(best.s.length<=1000000&&cands.length>1&&cands[1].s!==best.s&&cands[1].sz<cands[0].sz*1.006){
   let cd=cands[1],z=deflateOpt(cd.s,{maxChain:768,iterations:3,blockSize:262144,budget:BUDGET}),sz=cd.c.oh+z.length;
   if(sz<best.sz)best={c:cd.c,s:cd.s,sz,z};
  }
  for(let o of [{level:9,strategy:Z.constants.Z_FILTERED},{level:9,strategy:Z.constants.Z_RLE}]){
   let z=Z.deflateSync(best.s,o),sz=best.c.oh+z.length;
   if(sz<best.sz)best={c:best.c,s:best.s,sz,z};
  }
  try{let back=Z.inflateSync(best.z);if(!back.equals(best.s))throw 0}catch(e){best.z=Z.deflateSync(best.s,{level:9})}
  let c=best.c,a=[SIG,IH(w,h,c.t)];
  if(c.t===3)a.push(H('PLTE',c.pl));
  if(c.tr&&c.tr.length)a.push(H('tRNS',c.tr));
  a.push(H('IDAT',best.z));a.push(H('IEND',Buffer.alloc(0)));
  fs.writeFileSync(dst,Buffer.concat(a));
 }catch(e){
  try{fs.mkdirSync(P.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}catch(_){}
 }
}
