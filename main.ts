import{mkdirSync as M,readdirSync as D,readFileSync as R,writeFileSync as W}from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const Z=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'];
const T=n=>{throw{e:n}},K=v=>v&&typeof v=='object',J=x=>isFinite(x)?x:T(5);
const Q=/(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),])/y;
const X=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const Y=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let m;
const U=v=>K(v)?T(v.e):typeof v!='string'?+v:((m=X.exec(v))?+m[1]/100**!!m[2]:T(1));
const S=v=>typeof v=='string'?v:v===null?'':K(v)?T(v.e):typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
const B=v=>K(v)?T(v.e):typeof v=='string'?(v=v.toLowerCase(),v=='true'?true:v=='false'?false:T(1)):!!v;
const A=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const V=(a,b)=>{
 if(a===null)a=[0,'',false][A(b)];
 if(b===null)b=[0,'',false][A(a)];
 const x=A(a),y=A(b);
 return x!==y?x<y?-1:1:(x===1&&(a=a.toLowerCase(),b=b.toLowerCase()),(a>b)-(a<b));
};
const E=Date.UTC(1899,11,30);
const cf=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
function P(src){
 const ts=[];let i=0,t;
 Q.lastIndex=0;
 while(Q.lastIndex<src.length&&(t=Q.exec(src)))ts.push(t);
 const rf=[];
 const op=v=>ts[i]&&ts[i][5]===v;
 const bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=[6,ts[i++][5],a,nx()];return a};
 const prim=()=>{
  const t=ts[i++];
  if(!t)throw new Error('e');
  if(t[1])return[0,+t[1]];
  if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){
   const p=t[3].replaceAll('$','').split(':');
   if(p.length===1){const q=Y(p[0]);rf.push([q[0],q[1],q[0],q[1]]);return[1,q[0],q[1]]}
   const a=Y(p[0]),b=Y(p[1]),g=[1,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
   rf.push(g.slice(1));
   return g;
  }
  if(t[4]){
   const w=t[4].toUpperCase();
   if(!op('('))return w==='TRUE'?[0,true]:w==='FALSE'?[0,false]:[2,w];
   i++;const a=[];
   if(!op(')'))for(;;){a.push(cmp());if(!op(','))break;i++}
   i++;return[5,w,a];
  }
  if(t[5]!=='(')throw new Error('p');
  const e=cmp();i++;return e;
 };
 const un=()=>op('-')||op('+')?[3,ts[i++][5],un()]:prim();
 const pc=()=>{let a=un();while(op('%')){i++;a=[4,a]}return a};
 const cc='<=<>=';const pw=bin(pc,'^'),pr=bin(pw,'*/'),sm=bin(pr,'+-'),ct=bin(sm,'&'),cmp=bin(ct,cc);
 return[cmp(),rf];
}
function wb(text){
 const at=new Map();
 for(const line of text.split('\n')){
  if(!line)continue;
  const t=line.indexOf('\t'),ref=line.slice(0,t),s=line.slice(t+1),f=s[0]==='=',p=f?P(s.slice(1)):null;
  const x={ref,c:ref.charCodeAt(0)-64,r:+ref.slice(1),f,a:p?p[0]:null,rf:p?p[1]:null,v:f?undefined:cf(s)};
  at.set(x.r*32+x.c,x);
 }
 const forms=[...at.values()].filter(x=>x.f);
 const deps=new Map();
 for(const x of forms){
  const s=new Set();
  for(const r of x.rf)for(const g of forms)if(g.c>=r[0]&&g.c<=r[2]&&g.r>=r[1]&&g.r<=r[3])s.add(g);
  deps.set(x,s);
 }
 const R=(f,s=new Set())=>{for(const w of deps.get(f))if(!s.has(w))s.add(w),R(w,s);return s};
 const circ=new Set();
 for(const f of forms)if(R(f).has(f))circ.add(f);
 const get=(c,r)=>{
  const x=at.get(r*32+c);
  if(!x||!x.f)return x?x.v:null;
  if(circ.has(x))return{e:6};
  if(x.v===undefined)try{x.v=ev(x.a)??0}catch(e){x.v=e}
  return x.v;
 };
 const rc=n=>n[0]===1?(n.length===3?[n[1],n[2],n[1],n[2]]:n.slice(1)):null;
 const cl=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
 const nm=a=>{
  const o=[];
  for(const n of a){
   const q=rc(n);
   if(q)for(const v of cl(q)){if(K(v))T(v.e);if(v===+v)o.push(v)}
   else o.push(U(ev(n)));
  }
  return o;
 };
 const lk=(v,l,t)=>{
  let f=-1;
  for(let k=0;k<l.length;k++){
   const x=l[k];
   if(x==null||K(x)||A(x)!==A(v))continue;
   const o=V(x,v);
   if(t===0){if(o===0)return k}
   else if(o*t<=0)f=k;
   else break;
  }
  return f;
 };
 const C=(f,l,h)=>(a,...r)=>{if(a.length<l||a.length>h)T(1);return f(a,...r)};
 const qr=n=>{const q=rc(n);if(!q)T(1);return q};
 const ia=n=>Math.trunc(U(ev(n)));
 const F={
  SUM:a=>J(nm(a).reduce((s,y)=>s+y,0)),
  AVERAGE:a=>{const x=nm(a);return x.length?J(x.reduce((s,y)=>s+y,0)/x.length):T(0)},
  MIN:a=>{const x=nm(a);return x.length?Math.min(...x):0},
  MAX:a=>{const x=nm(a);return x.length?Math.max(...x):0},
  COUNT:a=>{
   let n=0;
   for(const x of a){
    const q=rc(x);
    if(q){for(const v of cl(q))if(v===+v)n++;continue}
    try{const v=ev(x);if(v===+v)n++;else if(typeof v!='object'){U(v);n++}}catch{}
   }
   return n;
  },
  IF:C(a=>{
   const c=B(ev(a[0]));
   return c?ev(a[1]):a[2]?ev(a[2]):false;
  },2,3),
  VLOOKUP:C(a=>{
   const v=ev(a[0]);
   if(K(v))throw v;
   if(v===null)T(4);
   const t=qr(a[1]),c=ia(a[2]),p=a[3]?B(ev(a[3])):true;
   if(c<1)T(1);
   if(c>t[2]-t[0]+1)T(2);
   const k=lk(v,cl([t[0],t[1],t[0],t[3]]),p?1:0);
   if(k<0)T(4);
   return get(t[0]+c-1,t[1]+k);
  },3,4),
  INDEX:C(a=>{
   const t=qr(a[0]);
   let r=ia(a[1]),c=1;
   if(a[2])c=ia(a[2]);
   else if(t[1]===t[3]&&t[2]>t[0]){c=r;r=1}
   if(r<1||c<1)T(1);
   if(r>t[3]-t[1]+1||c>t[2]-t[0]+1)T(2);
   return get(t[0]+c-1,t[1]+r-1);
  },2,3),
  MATCH:C(a=>{
   const v=ev(a[0]);
   if(K(v))throw v;
   if(v===null)T(4);
   const t=qr(a[1]);
   let y=1;
   if(a[2])y=Math.sign(ia(a[2]));
   if(t[1]!==t[3]&&t[0]!==t[2])T(4);
   const k=lk(v,cl(t),y);
   if(k<0)T(4);
   return k+1;
  },2,3),
  CONCAT:a=>{
   let s='';
   for(const x of a){
    const q=rc(x);
    for(const v of q?cl(q):[ev(x)])s+=S(v);
   }
   return s;
  },
  LEFT:a=>side(a,1),
  RIGHT:a=>side(a,0),
  LEN:C(a=>S(ev(a[0])).length,1,1),
  DATE:C(a=>{
   const y=ia(a[0]),m=ia(a[1]),d=ia(a[2]);
   if(y<1900||y>9999)T(5);
   const s=(Date.UTC(y,m-1,d)-E)/864e5;
   if(s<61||s>2958465)T(5);
   return s;
  },3,3),
  YEAR:a=>part(a,0),
  MONTH:a=>part(a,1),
  DAY:a=>part(a,2)
 };
 const side=C((a,left)=>{
  const t=S(ev(a[0]));
  const n=a[1]?ia(a[1]):1;
  if(n<0)T(1);
  return left?t.slice(0,n):t.slice(-n||1/0);
 },1,2);
 const part=C((a,k)=>{
  let n=Math.floor(U(ev(a[0])));
  if(n<61||n>2958465)T(5);
  const t=new Date(E+n*864e5);
  return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];
 },1,1);
 function ev(n){
  switch(n[0]){
   case 0:return n[1];
   case 1:return n.length===3?get(n[1],n[2]):T(1);
   case 2:T(3);
   case 3:{const v=ev(n[2]);return n[1]=='+'?v:-U(v)}
   case 4:return U(ev(n[1]))/100;
   case 5:{const f=F[n[1]];return f?f(n[2]):T(3)}
   case 6:return bn(n[1],ev(n[2]),ev(n[3]));
  }
 }
 function bn(o,a,b){
  if(o==='&')return S(a)+S(b);
  if('=<>'.includes(o[0])){
   if(K(a))throw a;
   if(K(b))throw b;
   const x=V(a,b);
   return o==='='?x===0:o==='<>'?x!==0:o==='<'?x<0:o==='>'?x>0:o==='<='?x<=0:x>=0;
  }
  const x=U(a),y=U(b);
  if(o==='/')return y===0?T(0):J(x/y);
  if(o==='^'){
   if(x===0&&y===0)T(5);
   if(x===0&&y<0)T(0);
   const p=Math.pow(x,y);
   return p!==p?T(5):J(p);
  }
  return J(o==='+'?x+y:o==='-'?x-y:x*y);
 }
 const fm=v=>K(v)?Z[v.e]:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':''+(v||0);
 return[...at.values()].filter(x=>x.f).map(x=>x.ref+'\t'+fm(get(x.c,x.r))+'\n').join('');
}
for(const id of D(I))M(O+'/'+id,{recursive:true}),W(O+'/'+id+'/values.txt',wb(R(I+'/'+id+'/workbook.txt','utf8')));
