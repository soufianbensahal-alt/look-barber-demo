// Generador de QR (modo byte, corrección M, versiones 2 a 6), sin dependencias.
function qrMatrix(text){
 const bytes=[...new TextEncoder().encode(text)];
 const V=[[2,28,16,1],[3,44,26,1],[4,64,18,2],[5,86,24,2],[6,108,16,4]].find(v=>bytes.length<=v[1]-2);
 if(!V)return null;
 const [ver,nd,ne,nb]=V, size=17+4*ver;
 const bits=[];const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push(v>>i&1)};
 put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));
 put(0,Math.min(4,nd*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let p=236;data.length<nd;p^=236^17)data.push(p);
 const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255};
 const gen=Array(ne).fill(0);gen[ne-1]=1;
 for(let i=0,root=1;i<ne;i++,root=mul(root,2))for(let j=0;j<ne;j++){gen[j]=mul(gen[j],root);if(j+1<ne)gen[j]^=gen[j+1]}
 const blocks=[];for(let b=0;b<nb;b++){const d=data.slice(b*nd/nb,(b+1)*nd/nb),r=Array(ne).fill(0);
  for(const x of d){const f=x^r.shift();r.push(0);gen.forEach((g,i)=>r[i]^=mul(g,f))}blocks.push([d,r])}
 const all=[];for(const k of [0,1])for(let i=0;i<blocks[0][k].length;i++)blocks.forEach(b=>all.push(b[k][i]));
 const m=Array.from({length:size},()=>Array(size).fill(0)), fn=m.map(r=>r.slice());
 const set=(x,y,v)=>{if(x>=0&&y>=0&&x<size&&y<size){m[y][x]=v?1:0;fn[y][x]=1}};
 for(let i=0;i<size;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
 for(const [cx,cy] of [[3,3],[size-4,3],[3,size-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!=2&&d!=4)}
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(size-7+dx,size-7+dy,Math.max(Math.abs(dx),Math.abs(dy))!=1);
 const F=0x5412, f=i=>F>>i&1;
 for(let i=0;i<6;i++)set(8,i,f(i));set(8,7,f(6));set(8,8,f(7));set(7,8,f(8));for(let i=9;i<15;i++)set(14-i,8,f(i));
 for(let i=0;i<8;i++)set(size-1-i,8,f(i));for(let i=8;i<15;i++)set(8,size-15+i,f(i));set(8,size-8,1);
 let n=0;
 for(let right=size-1;right>=1;right-=2){if(right==6)right=5;
  for(let v=0;v<size;v++)for(let j=0;j<2;j++){const x=right-j,y=((right+1)&2)==0?size-1-v:v;
   if(fn[y][x])continue;const bit=n<all.length*8?all[n>>3]>>(7-(n&7))&1:0;n++;m[y][x]=bit^((x+y)%2==0?1:0)}}
 return m;
}
function qrSvg(text){
 const m=qrMatrix(text);if(!m)return '';
 let p='';m.forEach((r,y)=>r.forEach((v,x)=>{if(v)p+=`M${x+4} ${y+4}h1v1h-1z`}));
 const s=m.length+8;
 return `<svg class="qr" viewBox="0 0 ${s} ${s}" role="img" aria-label="Código QR" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
}
