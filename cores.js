// Leitura das cores dos looks. Tudo roda no aparelho: a foto não é enviada a nenhum serviço.
const Cores=(()=>{
const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0',MODELO='https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite',CACHE='camarim-modelo-v1',PRONTO='camarim-cores-pronto';
// Famílias usadas na paleta, na ordem de exibição.
const familias={Preto:'#141416',Branco:'#ffffff',Cinza:'#85868c',Azul:'#2563c9',Verde:'#23803f',Marrom:'#6b4a32',Bege:'#dcc3a1',Vermelho:'#cf2338',Rosa:'#e77fa6',Roxo:'#6f3a98',Laranja:'#e57a2d',Amarelo:'#e6c229'};
const nomes=[
['Preto','#111113','Preto'],['Preto lavado','#2a2a2c','Preto'],['Grafite','#46474b','Cinza'],['Chumbo','#5f6065','Cinza'],['Cinza','#85868a','Cinza'],['Cinza claro','#b4b5b9','Cinza'],['Prata','#cfd0d4','Cinza'],['Branco gelo','#e6e8ec','Branco'],['Branco','#f8f8f8','Branco'],['Off-white','#efe9dd','Branco'],
['Marinho','#1b2340','Azul'],['Azul noite','#232b3b','Azul'],['Jeans escuro','#34435c','Azul'],['Jeans','#56708f','Azul'],['Jeans claro','#93aac2','Azul'],['Azul royal','#1d3fa0','Azul'],['Azul','#2f6fc4','Azul'],['Azul-celeste','#7fb4e0','Azul'],['Azul gelo','#cddcec','Azul'],['Petróleo','#0e4d57','Azul'],['Turquesa','#1fa3a8','Azul'],
['Verde pinheiro','#0c3d2a','Verde'],['Verde-musgo','#3f4a2c','Verde'],['Verde militar','#565b3c','Verde'],['Oliva','#6b6a3a','Verde'],['Esmeralda','#00704a','Verde'],['Verde','#3c9148','Verde'],['Sálvia','#9aab8c','Verde'],['Menta','#bfe3cf','Verde'],['Verde-limão','#a8cf3a','Verde'],
['Café','#33241d','Marrom'],['Oliva escuro','#3a3327','Marrom'],['Chocolate','#4b3025','Marrom'],['Marrom','#6b4630','Marrom'],['Oliva terroso','#5b4e36','Marrom'],['Taupe','#85786a','Marrom'],['Caramelo','#a9713f','Marrom'],['Terracota','#a9543a','Marrom'],
['Camelo','#c19a6b','Bege'],['Cáqui','#b0a079','Bege'],['Bege','#d6c2a3','Bege'],['Areia','#e2d4bd','Bege'],['Nude','#dcb39b','Bege'],
['Vinho','#561326','Vermelho'],['Cereja','#930f2c','Vermelho'],['Vermelho','#c81f30','Vermelho'],['Coral','#ec6a5c','Vermelho'],
['Rosa-antigo','#b57b83','Rosa'],['Rosa','#e78fae','Rosa'],['Rosa-claro','#f3cdd8','Rosa'],['Pink','#da2c77','Rosa'],['Magenta','#a3105f','Rosa'],
['Berinjela','#3b1a3a','Roxo'],['Ameixa','#5f2a50','Roxo'],['Roxo','#6a3397','Roxo'],['Lilás','#b79ad3','Roxo'],['Lavanda','#dcd3ee','Roxo'],
['Ferrugem','#a3461c','Laranja'],['Laranja queimado','#d0602f','Laranja'],['Laranja','#e8742a','Laranja'],['Pêssego','#f4bb94','Laranja'],
['Mostarda','#c79a24','Amarelo'],['Amarelo','#efcb2f','Amarelo'],['Amarelo-claro','#f5e79c','Amarelo']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lin=Float64Array.from({length:256},(_,i)=>{let v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const f3=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
function lab(r,g,b){let R=lin[r],G=lin[g],B=lin[b],x=f3((.4124*R+.3576*G+.1805*B)/.95047),y=f3(.2126*R+.7152*G+.0722*B),z=f3((.0193*R+.1192*G+.9505*B)/1.08883);return [116*y-16,500*(x-y),200*(y-z)]}
const labHex=h=>lab(...rgb(h));
// Distância que pesa menos a luminosidade: sombra e luz mudam o claro/escuro, não o tom.
const dist=(p,q,w=.6)=>Math.hypot((p[0]-q[0])*w,p[1]-q[1],p[2]-q[2]);
const tabela=nomes.map(n=>({nome:n[0],familia:n[2],lab:labHex(n[1])}));
function nomear(h){let l=labHex(h),best=null,bd=1e9;for(let t of tabela){let d=dist(l,t.lab,.8);if(d<bd){bd=d;best=t}}return {hex:h,nome:best.nome,familia:best.familia}}
function mesma(x,y){let dl=Math.abs(x.l[0]-y.l[0]),ab=Math.hypot(x.l[1]-y.l[1],x.l[2]-y.l[2]),cx=Math.hypot(x.l[1],x.l[2]),cy=Math.hypot(y.l[1],y.l[2]);if(ab<5.5&&dl<(Math.min(x.l[0],y.l[0])>60?18:Math.min(x.l[0],y.l[0])>30?13:8))return true;
  if(cx<5||cy<5)return false;let t=Math.abs(Math.atan2(x.l[2],x.l[1])-Math.atan2(y.l[2],y.l[1]))*180/Math.PI;t=Math.min(t,360-t);return t<22&&(dl<12||(y.n<x.n*.4&&dl<34))}
function agrupar(px,k=7){ // px: [r,g,b,L,a,b]; k-means em Lab
  if(!px.length)return [];
  let passo=Math.max(1,Math.floor(px.length/9000)),s=px.filter((_,i)=>i%passo===0),cs=[s[Math.floor(s.length/2)].slice(3)];
  while(cs.length<k){let far=null,fd=0;for(let i=0;i<s.length;i+=3){let p=s[i].slice(3),m=Math.min(...cs.map(c=>dist(p,c)));if(m>fd){fd=m;far=p}}if(!far||fd<6)break;cs.push(far)}
  let g;for(let it=0;it<12;it++){g=cs.map(()=>({n:0,l:[0,0,0],m:[]}));for(let p of s){let b=0,bd=1e9;for(let j=0;j<cs.length;j++){let a=(p[3]-cs[j][0])*.6,c=p[4]-cs[j][1],e=p[5]-cs[j][2],d=a*a+c*c+e*e;if(d<bd){bd=d;b=j}}let q=g[b];q.n++;q.l[0]+=p[3];q.l[1]+=p[4];q.l[2]+=p[5];if(it===11)q.m.push(p)}g.forEach((q,j)=>{if(q.n)cs[j]=q.l.map(v=>v/q.n)})}
  let a=g.filter(q=>q.n).map(q=>({n:q.n,l:q.l.map(v=>v/q.n),m:q.m})).sort((x,y)=>y.n-x.n);
  // Junta tons que são a mesma cor em sombra ou luz.
  for(let i=0;i<a.length;i++)for(let j=a.length-1;j>i;j--)if(mesma(a[i],a[j])){a[i].n+=a[j].n;a[i].m=a[i].m.concat(a[j].m);a.splice(j,1)}
  let T=a.reduce((t,q)=>t+q.n,0);
  return a.sort((x,y)=>y.n-x.n).map(q=>{let med=c=>{let v=q.m.map(p=>p[c]).sort((x,y)=>x-y);return v[v.length>>1]};return {...nomear(hex([med(0),med(1),med(2)])),pct:q.n/T}});
}
function normalizar(a){let t=a.reduce((s,c)=>s+c.pct,0)||1;return a.map(c=>({...c,pct:Math.round(c.pct/t*1000)/1000})).sort((x,y)=>y.pct-x.pct)}
// Mesma família e mesmo nome viram uma cor só.
function unir(a){let out=[];for(let c of a){let o=out.find(x=>x.nome===c.nome);if(o)o.pct+=c.pct;else out.push({...c})}return out}
let seg=null;
async function segmentador(aviso){if(seg)return seg;return seg=(async()=>{
  aviso?.('Preparando o leitor de cores…');let m=await import(LIB+'/vision_bundle.mjs'),buf,cache=null;try{cache=await caches.open(CACHE);buf=await (await cache.match(MODELO))?.arrayBuffer()}catch{}
  if(!buf){aviso?.('Baixando o leitor de cores (só na primeira vez)…');let r=await fetch(MODELO);if(!r.ok)throw Error('Não foi possível baixar o leitor de cores.');if(cache)try{await cache.put(MODELO,r.clone())}catch{}buf=await r.arrayBuffer()}
  let s=await m.ImageSegmenter.createFromOptions(await m.FilesetResolver.forVisionTasks(LIB+'/wasm'),{baseOptions:{modelAssetBuffer:new Uint8Array(buf),delegate:'CPU'},runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false});
  try{localStorage.setItem(PRONTO,'1')}catch{}return s})().catch(e=>{seg=null;throw /fetch|import|network/i.test(e.message)?Error('Sem conexão para baixar o leitor de cores.'):e})}
function tela(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
async function imagem(src){let i=new Image;i.src=src;await i.decode();return i}
function mascara(s,c){let r=s.segment(c),m=r.categoryMask,a=Uint8Array.from(m.getAsUint8Array()),w=m.width,h=m.height;r.close?.();if(w===c.width&&h===c.height)return a;let o=new Uint8Array(c.width*c.height);for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)o[y*c.width+x]=a[Math.floor(y*h/c.height)*w+Math.floor(x*w/c.width)];return o}
function caixa(m,w,h){let a=w,b=h,c=0,d=0,n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){n++;if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}return {x:a,y:b,w:c-a+1,h:d-b+1,n}}
// Classes do modelo: 0 ambiente, 1 cabelo, 2 pele do corpo, 3 rosto, 4 roupa, 5 acessórios.
async function separar(src,aviso){let s=await segmentador(aviso);aviso?.('Separando o look do ambiente…');let img=await imagem(src),W=img.naturalWidth,H=img.naturalHeight,e=Math.min(1,720/Math.max(W,H)),w=Math.max(1,Math.round(W*e)),h=Math.max(1,Math.round(H*e)),c=tela(w,h),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);await new Promise(r=>setTimeout(r));
  let m=mascara(s,c),b=caixa(m,w,h);
  // Pessoa pequena na foto (espelho, corpo inteiro): olha de novo, mais de perto.
  if(b.n>w*h*.01&&b.w*b.h<w*h*.6){let p=.12*Math.max(b.w,b.h),x0=Math.max(0,Math.floor(b.x-p)),y0=Math.max(0,Math.floor(b.y-p)),x1=Math.min(w,Math.ceil(b.x+b.w+p)),y1=Math.min(h,Math.ceil(b.y+b.h+p)),cw=x1-x0,ch=y1-y0,z=Math.min(1/e,512/Math.max(cw,ch)),q=tela(Math.max(1,Math.round(cw*z)),Math.max(1,Math.round(ch*z)));q.getContext('2d').drawImage(img,x0/e,y0/e,cw/e,ch/e,0,0,q.width,q.height);let m2=mascara(s,q);if(caixa(m2,q.width,q.height).n){m.fill(0);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)m[(y+y0)*w+x+x0]=m2[Math.min(q.height-1,Math.floor(y*z))*q.width+Math.min(q.width-1,Math.floor(x*z))]}}
  return {m,w,h,canvas:c,dados:ctx.getImageData(0,0,w,h).data}}
// Tira manchas soltas que o modelo às vezes marca longe do corpo.
function limpar(m,w,h){let v=new Uint8Array(w*h),g=[],max=0,eh=i=>m[i]===4||m[i]===5;for(let i=0;i<m.length;i++)if(eh(i)&&!v[i]){let f=[i];v[i]=1;for(let k=0;k<f.length;k++){let p=f[k],x=p%w;for(let q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(q>=0&&q<m.length&&!v[q]&&eh(q)){v[q]=1;f.push(q)}}g.push(f);max=Math.max(max,f.length)}for(let f of g)if(f.length<max*.03)for(let p of f)m[p]=0}
function pixels(r,quer,borda=2){let out=[],{m,w,h,dados:d}=r;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x;if(!quer(m[i],x,y))continue;if(borda){let ok=true;for(let [a,b] of [[-borda,0],[borda,0],[0,-borda],[0,borda]]){let X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<w&&Y<h&&!quer(m[Y*w+X],X,Y)){ok=false;break}}if(!ok)continue}let p=i*4;out.push([d[p],d[p+1],d[p+2],...lab(d[p],d[p+1],d[p+2])])}return out}
// Foto só da peça ou do look estendido, sem ninguém vestindo: o que é parecido com as bordas é fundo.
function semPessoa(r){let {w,h}=r,f=Math.round(Math.min(w,h)*.06),borda=agrupar(pixels(r,(_,x,y)=>x<f||y<f||x>=w-f||y>=h-f,0),4).filter(c=>c.pct>.12).map(c=>labHex(c.hex)),d=r.dados,m=r.m;m.fill(0);for(let y=f;y<h-f;y++)for(let x=f;x<w-f;x++){let p=(y*w+x)*4,l=lab(d[p],d[p+1],d[p+2]);if(borda.every(b=>dist(l,b,.8)>13))m[y*w+x]=4}
  if(caixa(m,w,h).n<w*h*.04){m.fill(0);for(let y=Math.round(h*.25);y<h*.75;y++)for(let x=Math.round(w*.25);x<w*.75;x++)m[y*w+x]=4}}
// pecas: [{id,nome,cores:[{hex,nome,familia,pct}]}] das roupas marcadas no look.
function encaixar(cores,pecas){let a=cores.map(c=>({...c}));for(let p of pecas||[])for(let k of (p.cores||[]).filter((c,i)=>!i||c.pct>=.25).slice(0,2)){let l=labHex(k.hex),i=-1,bd=24;a.forEach((c,j)=>{if(c.peca)return;let d=dist(labHex(c.hex),l,.45);if(d<bd){bd=d;i=j}});let dados={hex:k.hex,nome:k.nome,familia:k.familia,peca:p.id};if(i>=0)a[i]={...a[i],...dados};else if(!a.some(c=>c.nome===k.nome))a.push({...dados,pct:.1})}return a}
async function ler(src,{pecas=[],aviso}={}){let r=await separar(src,aviso),area=r.w*r.h,quer=v=>v===4||v===5,n=0;for(let v of r.m)if(quer(v))n++;let pessoa=n>area*.012;if(pessoa)limpar(r.m,r.w,r.h);else semPessoa(r);aviso?.('Lendo as cores…');
  let px=pixels(r,quer);if(px.length<150)px=pixels(r,quer,0);
  let look=unir(agrupar(px)).filter((c,i)=>!i||c.pct>=.05);look=normalizar(unir(encaixar(look,pecas)).sort((a,b)=>(b.peca?1:0)-(a.peca?1:0)||b.pct-a.pct).slice(0,5));
  let amb=normalizar(unir(agrupar(pixels(r,v=>v===0),5)).filter(c=>c.pct>=.08).slice(0,4));
  return {cores:look,ambiente:amb,pessoa,mapa:r}}
// Cores de um recorte já pronto (4 = peça), sem precisar do modelo.
function daMascara(r){let q=v=>v===4,px=pixels(r,q);if(px.length<150)px=pixels(r,q,0);return px.length?normalizar(unir(agrupar(px)).filter((c,i)=>!i||c.pct>=.06).slice(0,5)):[]}
// Pinta a foto com o ambiente apagado, para conferir o que foi lido como look.
function destacar(canvas,r){let x=canvas.getContext('2d');canvas.width=r.w;canvas.height=r.h;let o=new ImageData(new Uint8ClampedArray(r.dados),r.w,r.h),d=o.data;for(let i=0;i<r.m.length;i++)if(r.m[i]!==4&&r.m[i]!==5){let p=i*4,g=(d[p]*.3+d[p+1]*.59+d[p+2]*.11)*.35+160;d[p]=d[p+1]=d[p+2]=g}x.putImageData(o,0,0)}
function amostra(r,x,y){let s=[[],[],[]];for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){let X=Math.round(x)+a,Y=Math.round(y)+b;if(X<0||Y<0||X>=r.w||Y>=r.h)continue;let p=(Y*r.w+X)*4;for(let k=0;k<3;k++)s[k].push(r.dados[p+k])}return nomear(hex(s.map(v=>v.sort((a,b)=>a-b)[v.length>>1])))}
// Quanto do look tem uma cor parecida com esta.
function parcela(r,h){let l=labHex(h),n=0,t=0;for(let i=0;i<r.m.length;i+=3)if(r.m[i]===4||r.m[i]===5){t++;let p=i*4;if(dist(l,lab(r.dados[p],r.dados[p+1],r.dados[p+2]))<12)n++}return Math.max(.08,Math.min(.9,t?n/t:.1))}
// Resumo: cada look vale o mesmo. matriz[a][b] = quanto da cor a aparece junto da cor b.
function resumo(looks){let total={},matriz={},pares={},peso={},n=0;for(let l of looks){let f={};for(let c of l.cores||[])f[c.familia]=(f[c.familia]||0)+c.pct;let ks=Object.keys(f);if(!ks.length)continue;n++;let soma=ks.reduce((s,k)=>s+f[k],0);for(let k of ks)f[k]/=soma;for(let a of ks){total[a]=(total[a]||0)+f[a];for(let b of ks)if(a!==b){(matriz[a]??={})[b]=(matriz[a][b]||0)+f[a]*f[b]/(1-f[a]);if(a<b)pares[a+'|'+b]=(pares[a+'|'+b]||0)+1,peso[a+'|'+b]=(peso[a+'|'+b]||0)+f[a]*f[b]}}}
  return {n,cores:Object.entries(total).map(([nome,v])=>({nome,pct:v/(n||1)})).sort((a,b)=>b.pct-a.pct),matriz,pares:Object.entries(pares).map(([k,v])=>({cores:k.split('|').sort((x,y)=>total[y]-total[x]),n:v,p:peso[k]})).sort((a,b)=>b.n-a.n||b.p-a.p)}}
// Roda de cores: arcos pela quantidade, fitas pelas combinações.
function roda(r){let S=340,c=S/2,R=160,Q=137,g=.022,n=r.cores.length,livre=2*Math.PI-(n>1?n*g:0),t=0,arc={},P=(a,k)=>[(c+k*Math.sin(a)).toFixed(2),(c-k*Math.cos(a)).toFixed(2)],out='';
  if(!n)return '';
  for(let k of r.cores){let a0=t,a1=t+k.pct*livre;arc[k.nome]={a0,a1,pos:a0,tot:k.pct*r.n};t=a1+(n>1?g:0)}
  let trecho={};for(let k of r.cores){let a=arc[k.nome],linha=r.matriz[k.nome]||{},ordem=r.cores.map(x=>x.nome).filter(x=>linha[x]).sort((x,y)=>{let m=z=>((arc[z].a0+arc[z].a1)/2-(a.a0+a.a1)/2+4*Math.PI)%(2*Math.PI);return m(y)-m(x)});for(let o of ordem){let w=linha[o]/a.tot*(a.a1-a.a0);trecho[k.nome+'|'+o]=[a.pos,a.pos+w];a.pos+=w}}
  let fitas=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let a=r.cores[i].nome,b=r.cores[j].nome,u=trecho[a+'|'+b],v=trecho[b+'|'+a];if(u&&v)fitas.push({a,b,u,v})}
  for(let {a,b,u,v} of fitas){let L=(s)=>s[1]-s[0]>Math.PI?1:0,k=Q-4;out+='<path class="fita" data-par="'+a+'|'+b+'" d="M'+P(u[0],k)+'A'+k+' '+k+' 0 '+L(u)+' 1 '+P(u[1],k)+'Q'+c+' '+c+' '+P(v[0],k)+'A'+k+' '+k+' 0 '+L(v)+' 1 '+P(v[1],k)+'Q'+c+' '+c+' '+P(u[0],k)+'Z" fill="'+familias[b]+'"/>'}
  for(let k of r.cores){let {a0,a1}=arc[k.nome];if(n===1){out+='<circle cx="'+c+'" cy="'+c+'" r="'+(R+Q)/2+'" fill="none" stroke="'+familias[k.nome]+'" stroke-width="'+(R-Q)+'"/>';break}let L=a1-a0>Math.PI?1:0;out+='<path class="arco" data-cor="'+k.nome+'" d="M'+P(a0,R)+'A'+R+' '+R+' 0 '+L+' 1 '+P(a1,R)+'L'+P(a1,Q)+'A'+Q+' '+Q+' 0 '+L+' 0 '+P(a0,Q)+'Z" fill="'+familias[k.nome]+'"/>'}
  return '<svg viewBox="0 0 '+S+' '+S+'" role="img" aria-label="'+r.cores.map(k=>k.nome+' '+Math.round(k.pct*100)+'%').join(', ')+'">'+out+'</svg>'}
return {separar,agrupar,lab,daMascara,familias,nomes,nomear,parcela,ler,destacar,amostra,normalizar,resumo,roda,imagem,labHex,dist,pronto:()=>{try{return localStorage.getItem(PRONTO)==='1'}catch{return false}}}
})();
