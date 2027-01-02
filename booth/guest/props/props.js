var tf=Object.defineProperty;var ef=(i,t,e)=>()=>{if(e)throw e[0];try{return i&&(t=i(i=0)),t}catch(n){throw e=[n],n}};var nf=(i,t)=>{for(var e in t)tf(i,e,{get:t[e],enumerable:!0})};var qd={};nf(qd,{default:()=>Xd});async function Xd(){let i=document.createElement("canvas");i.width=i.height=64;let t=i.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"rgba(255,250,215,1)"),e.addColorStop(.3,"rgba(255,200,70,0.85)"),e.addColorStop(1,"rgba(255,110,20,0)"),t.fillStyle=e,t.fillRect(0,0,64,64);let n=[],s=[],r=null,o=0;return(a,{w:l,h,palms:f,hands:c=[],faces:d=[],now:u})=>{let p=c.length?c.map(m=>({x:[0,5,9,13,17].reduce((b,v)=>b+m[v].x,0)/5*l,y:[0,5,9,13,17].reduce((b,v)=>b+m[v].y,0)/5*h})):f.length?f:d.map(m=>({x:m[10].x*l,y:Math.max(h*.05,(2*m[10].y-m[152].y)*h)})),_=Math.min(.05,r===null?0:(u-r)/1e3);r=u,o+=_*70;let g=Math.floor(o);o-=g;for(let{x:m,y:b}of p){let v=s.reduce((y,A)=>Math.hypot(A.x-m,A.y-b)<Math.hypot(y.x-m,y.y-b)?A:y,{x:m,y:b}),x=Math.hypot(v.x-m,v.y-b)<h*.25?v:{x:m,y:b},E=g+Math.min(12,Math.floor(Math.hypot(m-x.x,b-x.y)/h*60));for(let y=0;y<E;y++){let A=Math.random(),P=Math.random()*7,M=h*(.03+.19*Math.random());n.push({x:x.x+(m-x.x)*A+(Math.random()-.5)*h*.04,y:x.y+(b-x.y)*A+(Math.random()-.5)*h*.04,vx:Math.cos(P)*M,vy:Math.sin(P)*M,size:h*(.02+.06*Math.random()),age:0,life:.5+.6*Math.random()})}}s.length=0,s.push(...p),a.save(),a.globalCompositeOperation="lighter";for(let m=n.length-1;m>=0;m--){let b=n[m];if(b.age+=_,b.age>=b.life){n.splice(m,1);continue}b.vy+=h*.35*_,b.x+=b.vx*_,b.y+=b.vy*_;let v=1-b.age/b.life,x=b.size*(.4+.6*v);a.globalAlpha=v,a.drawImage(i,b.x-x/2,b.y-x/2,x,x)}a.restore()}}var Yd=ef(()=>{"use strict"});var yr={about:"How far the fused cursor (slow MediaPipe + fast flow) looks ahead. More lead costs more overshoot; none is wrong. Smoothing and look-ahead are on in all three. Picked on 8 recorded IPN people, not yet checked on fresh ones (scripts/neglag/README.md). For createReplayFilter's settings.",steady:{leadMs:0,easeMs:1e9},even:{leadMs:20,easeMs:1e9},ahead:{leadMs:90,easeMs:1e9}};var rf={q:.00122,noise:5.6,fast:13.6,leadMs:0,maxMs:250,missMs:420,gate:280,width:1920,height:1080},of=40;function vr(i={}){let t={...rf,...i},e=null,n=[],s,r=l=>l.flatMap(h=>[(h?.x??NaN)*t.width,(h?.y??NaN)*t.height,(h?.z??NaN)*t.width]),o=l=>[0,1].map(h=>{let f=0,c=0;for(let d=h;d<l.length;d+=3)Number.isFinite(l[d])&&(f+=l[d],c++);return c?f/c:0});function a(l,{t:h,z:f,slow:c}){let d=(c?t.noise:t.fast)**2,u=l&&Math.hypot(...o(f).map((y,A)=>y-o(l.x)[A]))>t.gate;if(!l||c&&(f.length!==l.x.length||h-l.t>t.missMs||u))return c?{t:h,slowT:h,x:f.map(y=>Number.isFinite(y)?y:0),u:f.map(()=>0),a:d,b:0,c:1}:l;if(f.length!==l.x.length||u)return l;let p=h-l.t,{a:_,b:g,c:m}=l;_+=2*p*g+p*p*m+t.q*p**3/3,g+=p*m+t.q*p*p/2,m+=t.q*p;let b=_/(_+d),v=g/(_+d),x=[],E=[];for(let y=0;y<f.length;y++){let A=l.x[y]+p*l.u[y],P=Number.isFinite(f[y])?f[y]-A:0;x[y]=A+b*P,E[y]=l.u[y]+v*P}return{t:h,slowT:c?h:l.slowT,x,u:E,a:_-b*_,b:g-b*g,c:m-v*g}}return{add(l,h,f="slow"){if(!h?.length||!h.some(u=>Number.isFinite(u?.x)&&Number.isFinite(u?.y)))return;let c=f==="slow";if(e&&l<=e.t)return;let d=n.length;for(;d&&n[d-1].t>l;)d--;for(let u=d-1;u>=0&&n[u].t===l;u--)if(n[u].slow===c)return;n.splice(d,0,{t:l,z:r(h),slow:c}),n.length>of&&(e=a(e,n.shift())),s=void 0},at(l){s===void 0&&(s=n.reduce(a,e));let h=s;if(!h||l-h.slowT>t.missMs)return null;let f=Math.max(0,Math.min(l-h.t+t.leadMs,t.maxMs)),c=[];for(let d=0;d<h.x.length;d+=3)c.push({x:(h.x[d]+f*h.u[d])/t.width,y:(h.x[d+1]+f*h.u[d+1])/t.height,z:(h.x[d+2]+f*h.u[d+2])/t.width});return c},reset(){e=null,n=[],s=void 0}}}var af={leadMs:yr.steady.leadMs,aheadMs:250,keepMs:400,jump:.2},Ac=.4,Mr=100,Ua=i=>{let t=0,e=0;for(let n of i)t+=n.x,e+=n.y;return{x:t/i.length,y:e/i.length}};function Cc(i={}){let t={...af,...i},e={hands:[],faces:[],bodies:[]},n=0;function s(l,h,f){let c=e[l].filter(p=>f-p.at<=t.keepMs),d=new Set(c),u=[];for(let p of h){if(!p.length)continue;let _=Ua(p),g=null,m=t.jump;for(let y of d){if(y.state.length!==p.length||f<=y.at)continue;let A=(f-y.at)/1e3,P=Ua(y.state),M=0,S=0;for(let k of y.state)M+=k.vx/y.state.length,S+=k.vy/y.state.length;let I=Math.hypot(P.x+M*A-_.x,P.y+S*A-_.y);I<m&&(m=I,g=y)}g&&d.delete(g);let b=g??{id:++n,at:f,seen:0,filter:vr({leadMs:t.leadMs,maxMs:t.aheadMs+Mr,missMs:1/0,gate:1/0}),state:[]},v=g?(f-b.at)/1e3:.1;b.filter.add(f,p);let x=b.filter.at(f),E=b.filter.at(f+Mr);!x||!E||(b.state=p.map((y,A)=>{let P=b.state[A],{x:M,y:S,z:I}=x[A],k=(E[A].x-M)*(1e3/Mr),z=(E[A].y-S)*(1e3/Mr),B=P&&b.seen>1?P.ax+Ac*((k-P.vx)/v-P.ax):0,U=P&&b.seen>1?P.ay+Ac*((z-P.vy)/v-P.ay):0;return{x:M,y:S,z:I,vx:k,vy:z,ax:B,ay:U,real:y}}),b.at=f,b.seen++,u.push(b))}e[l]=[...u,...d]}function r(l,h){let f=Math.max(0,h-l.at),c=Math.min(t.aheadMs,f)/1e3;return{id:l.id,age:f,predicted:f>0,seen:l.seen,points:l.state.map(d=>({...d,x:d.x+d.vx*c,y:d.y+d.vy*c}))}}let o=(l,h)=>{let f=h.map(d=>l.points[d]).filter(d=>!!d);if(f.length!==h.length)return[];let c=d=>f.reduce((u,p)=>u+p[d],0)/f.length;return[{id:l.id,predicted:l.predicted,seen:l.seen,x:c("x"),y:c("y"),z:c("z"),vx:c("vx"),vy:c("vy"),ax:c("ax"),ay:c("ay"),real:Ua(f.map(d=>d.real))}]};function a(l){let[h,f,c]=["hands","faces","bodies"].map(d=>e[d].filter(u=>d!=="hands"||l-u.at<=t.keepMs).map(u=>r(u,l)));return{hands:h,faces:f,bodies:c,palms:h.flatMap(d=>o(d,[0,5,9,13,17])),wrists:[...h.flatMap(d=>o(d,[0])),...c.flatMap(d=>[...o(d,[15]),...o(d,[16])])],shoulders:c.flatMap(d=>o(d,[11,12])),centres:c.flatMap(d=>o(d,[11,12,23,24]))}}return{see:s,now:a,reset(){e.hands=[],e.faces=[],e.bodies=[]}}}var lf=15;function Rc(i={}){let t={...yr.steady,width:1e3,height:1e3,gate:1e9,...i},e=[];return{add(n,s=[]){let r=new Set(e);e=s.map(({data:o})=>{let a=[o[12],o[13],o[14]],l=null,h=1/0;for(let f of r){let c=Math.hypot(f.at[0]-a[0],f.at[1]-a[1],f.at[2]-a[2]);c<h&&(l=f,h=c)}return h>lf&&(l=null),l?r.delete(l):l={axes:vr(t)},l.at=a,l.axes.add(n,[0,4,8].map(f=>({x:o[f],y:o[f+1],z:o[f+2]}))),l})},now(n,s){return s?.map((r,o)=>{let a=e[o]?.axes.at(n);if(!a)return r;let l=Array.from(r.data);return a.forEach((h,f)=>{l[f*4]=h.x,l[f*4+1]=h.y,l[f*4+2]=h.z}),{...r,data:l}})}}}function Mn(i){let t=(Math.imul(i,2654435761)>>>0)%2147483646+1;return()=>(t=t*16807%2147483647)/2147483647}function Gi(i,t,e,n){let s=new Float32Array(i*i),r=Mn(n),o=1,a=0;for(let f=0,c=t;f<e&&c<=i;f++,c*=2,o*=.5){let d=Float32Array.from({length:c*c},r),u=c/i;for(let p=0;p<i;p++){let _=p*u,g=Math.floor(_),m=Fa(_-g),b=g*c,v=(g+1)%c*c;for(let x=0;x<i;x++){let E=x*u,y=Math.floor(E),A=(y+1)%c,P=Fa(E-y),M=$t(pt(d,b+y),pt(d,b+A),P),S=$t(pt(d,v+y),pt(d,v+A),P);s[p*i+x]=pt(s,p*i+x)+o*$t(M,S,m)}}a+=o}let l=1/0,h=-1/0;for(let f of s)l=Math.min(l,f/a),h=Math.max(h,f/a);for(let f=0;f<s.length;f++)s[f]=(pt(s,f)/a-l)/(h-l);return{size:i,data:s}}function jn({size:i,data:t},e,n){let s=(e-Math.floor(e))*i,r=(n-Math.floor(n))*i,o=Math.floor(s)&i-1,a=Math.floor(r)&i-1,l=s-Math.floor(s),h=r-Math.floor(r),f=o+1&i-1,c=(a+1&i-1)*i;return $t($t(pt(t,a*i+o),pt(t,a*i+f),l),$t(pt(t,c+o),pt(t,c+f),l),h)}var pt=(i,t)=>i[t]??0,$t=(i,t,e)=>i+(t-i)*e,Fa=i=>i*i*(3-2*i),Ee=(i,t=0,e=1)=>Math.max(t,Math.min(e,i)),_i=(i,t,e)=>Fa(Ee((e-i)/(t-i)));function Ce(i,t){let e=document.createElement("canvas");e.width=Math.max(1,Math.round(i)),e.height=Math.max(1,Math.round(t));let n=e.getContext("2d");if(!n)throw new Error("no canvas for a backdrop");return n.imageSmoothingQuality="high",n}async function Wi(i,t,e,n){let s=Ce(i,t),r=s.createImageData(s.canvas.width,s.canvas.height),{data:o,width:a,height:l}=r,h=0,f=(c,d,u,p)=>{o[h]=c,o[h+1]=d,o[h+2]=u,o[h+3]=p,h+=4};for(let c=0;c<l;c++){for(let d=0;d<a;d++)n(d,c,f);c%48===47&&await e()}return s.putImageData(r,0,0),s}function bn(i,t,e=.15){let n=Ce(i,i),s=i/2,r=n.createRadialGradient(s,s,0,s,s,s),[o,a,l]=t;return r.addColorStop(0,`rgba(${o},${a},${l},1)`),r.addColorStop(e,`rgba(${o},${a},${l},0.75)`),r.addColorStop(.5,`rgba(${o},${a},${l},0.16)`),r.addColorStop(1,`rgba(${o},${a},${l},0)`),n.fillStyle=r,n.fillRect(0,0,i,i),n.canvas}var br=[[92,56,20],[150,98,42],[196,142,72],[226,180,112],[255,234,194]],Sr=400,cf=420,hf=i=>{let t=Ee(i)*(br.length-1),e=Math.min(br.length-2,Math.floor(t)),n=br[e]??[0,0,0],s=br[e+1]??n,r=t-e;return[$t(n[0],s[0],r),$t(n[1],s[1],r),$t(n[2],s[2],r)]},uf=()=>{let i=Ce(64,64);i.drawImage(bn(64,[255,222,160],.08),0,0),i.globalCompositeOperation="lighter",i.drawImage(bn(64,[255,250,235],.25),24,24,16,16),i.globalAlpha=.5;for(let[t,e]of[[60,3],[3,60]])i.drawImage(bn(64,[255,240,210],.3),32-t/2,32-e/2,t,e);return i.canvas},Ic=async({w:i,h:t,wind:e,rest:n})=>{let s=Mn(12),r=i/t,o=Gi(128,4,4,31),a=Math.round(Sr*r),l=await Wi(a,Sr,n,(g,m,b)=>{let v=g/Sr,x=m/Sr,E=jn(o,v*.9,x*.9)-.5,y=Math.hypot((v-r/2)/Math.max(r,1),x-.42),A=s(),[P,M,S]=hf(.44+(A-.5)*.62+E*.34-y*.3+(A>.965?.35:0));b(P,M,S,255)}),h=Ce(i,t);h.drawImage(l.canvas,0,0,i,t);let f=Ce(i/5,t/5);f.drawImage(l.canvas,0,0,f.canvas.width,f.canvas.height),h.globalAlpha=.38,h.drawImage(f.canvas,0,0,i,t),await n();let c=Ce(64,64),d=c.createLinearGradient(0,0,64,0);d.addColorStop(0,"rgba(255,214,150,0)"),d.addColorStop(.5,"rgba(255,214,150,0.2)"),d.addColorStop(1,"rgba(255,214,150,0)"),c.fillStyle=d,c.fillRect(0,0,64,64);let u=uf(),p=Array.from({length:Math.round(cf*Math.max(.7,r))},()=>({x:s(),y:s(),size:$t(.012,.05,s()**3),from:s()*6.28,pace:$t(1.1,2.6,s())})),_=new Float32Array(p.length);return{draw(g,m,b){g.drawImage(h.canvas,0,0),g.globalCompositeOperation="lighter";let v=t*.9,x=m*.06%1*(i+v*2)-v;g.setTransform(1,0,-.35,1,0,0),g.drawImage(c.canvas,x,0,v,t),g.setTransform(1,0,0,1,0,0),p.forEach((E,y)=>{let A=Math.max(0,Math.sin(m*E.pace+E.from)),P=Math.hypot(e.across(E.x,E.y),e.down(E.x,E.y)),M=Math.min(1,A**5+P*1.2),S=pt(_,y)+(M-pt(_,y))*(1-Math.exp(-7*b));if(_[y]=S,S<.03)return;let I=E.size*t*(.6+.4*S);g.globalAlpha=S,g.drawImage(u,E.x*i-I/2,E.y*t-I/2,I,I)}),g.globalAlpha=1,g.globalCompositeOperation="source-over"}}};var df=52,Na=96,ff=[1,2.4,6];function Pc(i,t){let e=Ce(Na,Na),n=Na,s=e.createLinearGradient(n*.25,n*.1,n*.7,n*.95),[r,o,a]=i?["#8d0c22","#b8142f","#6d0618"]:["#ff5a63","#e3162f","#a10a20"];s.addColorStop(0,r),s.addColorStop(.5,o),s.addColorStop(1,a),e.beginPath(),e.moveTo(n*.5,n*.14),e.bezierCurveTo(n*.64,n*.02,n*.92,n*.12,n*.9,n*.42),e.bezierCurveTo(n*.88,n*.68,n*.66,n*.86,n*.52,n*.94),e.bezierCurveTo(n*.36,n*.88,n*.1,n*.68,n*.1,n*.4),e.bezierCurveTo(n*.1,n*.12,n*.36,n*.04,n*.5,n*.14),e.fillStyle=s,e.fill(),e.clip();let l=e.createRadialGradient(n*.34,n*.3,0,n*.34,n*.3,n*.42);l.addColorStop(0,i?"rgba(255,120,130,0.18)":"rgba(255,214,208,0.62)"),l.addColorStop(1,"rgba(255,200,200,0)"),e.fillStyle=l,e.fillRect(0,0,n,n),e.strokeStyle="rgba(90,0,16,0.22)",e.lineWidth=n*.012;for(let d of[.3,.42,.56,.7])e.beginPath(),e.moveTo(n*.52,n*.92),e.quadraticCurveTo(n*(d*.9+.05),n*.55,n*d,n*.16),e.stroke();if(t===1)return e.canvas;let h=Ce(n/t,n/t),f=Ce(n,n),c=h.canvas.width;return h.drawImage(e.canvas,c*.1,c*.1,c*.8,c*.8),f.drawImage(h.canvas,0,0,n,n),f.canvas}function pf(i,t,e,n){let s=Mn(21),r=i.createLinearGradient(0,0,t*.25,e);r.addColorStop(0,"#0d4a5c"),r.addColorStop(.45,"#0a2f42"),r.addColorStop(1,"#060f1c"),i.fillStyle=r,i.fillRect(0,0,t,e);let o=bn(256,[46,168,184],.3),a=bn(256,[3,10,20],.3),l=bn(128,[255,158,66],.3),h=bn(64,[255,214,150],.35),f=Ce(64,64);for(let u=0;u<9;u++){let p=e*$t(.35,.8,s());i.globalAlpha=.2,i.drawImage(s()<.62?o:a,t*s()-p,e*s()*.75-p,2*p,2*p)}let c=f.createRadialGradient(32,32,0,32,32,31);c.addColorStop(0,"rgba(255,214,150,0.5)"),c.addColorStop(.82,"rgba(255,214,150,0.62)"),c.addColorStop(.93,"rgba(255,232,190,0.9)"),c.addColorStop(1,"rgba(255,214,150,0)"),f.fillStyle=c,f.fillRect(0,0,64,64),i.globalCompositeOperation="lighter";for(let u=0;u<20*Math.max(1,t/e);u++){let p=e*$t(.012,.045,s()**2);i.globalAlpha=$t(.06,.24,s()),i.drawImage(f.canvas,t*s()-p,e*$t(.05,.85,s())-p,2*p,2*p)}let d=Math.max(3,Math.round(4*t/e));for(let u=0;u<d;u++){let p=t*(u+.15+.7*s())/d,_=$t(.32,.78,s()),g=(s()-.5)*.3,m=s()*6;for(let b=0;b<17*_;b++){let v=b/17+(s()-.5)*.03,x=p+e*(g*v+(.018*Math.sin(m+v*9)+(s()-.5)*.022)),E=e*$t(.005,.014,s()**1.5);i.globalAlpha=.34,i.drawImage(l,x-E*6,v*e-E*6,E*12,E*12),i.globalAlpha=.72,i.drawImage(h,x-E*1.6,v*e-E*1.6,E*3.2,E*3.2),n.push({x,y:v*e,r:E,own:s()})}}i.globalAlpha=1,i.globalCompositeOperation="source-over"}var Lc=async({w:i,h:t,wind:e,rest:n})=>{let s=Mn(4),r=[],o=Ce(i,t),a=bn(96,[255,190,110],.2);pf(o,i,t,r),await n();let l=ff.map(c=>[Pc(!1,c),Pc(!0,c)]),h=i/t,f=Array.from({length:Math.round(df*Math.max(.7,h))},()=>s()**1.6).sort((c,d)=>c-d).map(c=>({near:c,x:s()*h,y:s()*1.2-.1,size:$t(.016,.085,c),fall:$t(.05,.15,c)*$t(.85,1.15,s()),vx:0,vy:0,turn:s()*6.28,spin:(s()-.5)*1.2,flip:s()*6.28,tumble:$t(.8,2.4,s())*(s()<.5?-1:1),sway:s()*6.28}));return{draw(c,d,u){c.drawImage(o.canvas,0,0),c.globalCompositeOperation="lighter",r.forEach((p,_)=>{if(_%3)return;let g=Math.max(0,Math.sin(d*$t(.5,1.3,p.own)+p.own*40));g<.05||(c.globalAlpha=g*.5,c.drawImage(a,p.x-p.r*4,p.y-p.r*4,p.r*8,p.r*8))}),c.globalAlpha=1,c.globalCompositeOperation="source-over";for(let p of f){let _=Ee(p.x/h),g=Ee(p.y),m=e.across(_,g),b=e.down(_,g),v=Math.hypot(m,b),x=1-Math.exp(-2.2*u),E=1-Math.exp(-v*9*u),y=Math.abs(Math.cos(p.flip));p.vx+=(Math.sin(d*1.1+p.sway)*.05*(.4+y)-p.vx)*x,p.vy+=(p.fall*(1.25-.5*y)-p.vy)*x,p.vx+=(m*1.1-p.vx)*E,p.vy+=(b*1.1-p.vy)*E,p.x+=p.vx*u,p.y+=p.vy*u,p.turn+=(p.spin+p.vx*4)*u,p.flip+=p.tumble*(1+v*3)*u;let A=p.size;p.y>1+A?(p.y=-A,p.x=(p.x*7.31+.37)%h,p.vy=p.fall):p.y<-.3&&(p.y=-A),p.x>h+A?p.x=-A:p.x<-A&&(p.x=h+A);let P=Math.cos(p.flip),M=l[p.near>.72?2:p.near>.5?1:0],S=M?.[P<0?1:0];if(!S)continue;let I=p.size*t*(Math.abs(P)*.9+.1),k=p.size*t*1.1,z=Math.cos(p.turn),B=Math.sin(p.turn);c.setTransform(z*I,B*I,-B*k,z*k,p.x*t,p.y*t),c.globalAlpha=$t(.72,.95,Math.min(1,p.near*2))*(p.near>.72?.85:1),c.drawImage(S,-.5,-.5,1,1)}c.setTransform(1,0,0,1,0,0),c.globalAlpha=1}}};var mf=[{rows:220,top:.3,high:.62,tile:1.4,down:1.2,speed:.006,seed:41,least:.44,solid:.85},{rows:300,top:-.06,high:.86,tile:2.8,down:.5,speed:.016,seed:17,least:.42,solid:.95}],gf=1.5,Dc=async({w:i,h:t,rest:e})=>{let n=i/t,s=Ce(i,t),r=s.createLinearGradient(0,0,0,t);for(let[a,l]of[[0,"#4f93a6"],[.3,"#86abb8"],[.55,"#d6a9b4"],[.78,"#f6b59c"],[1,"#ffd9a8"]])r.addColorStop(a,l);s.fillStyle=r,s.fillRect(0,0,i,t);let o=[];for(let a of mf){let l=Gi(256,4,6,a.seed),h=Math.ceil(n*gf/a.tile),f=Math.round(a.rows/a.high*a.tile*h),c=(_,g)=>{let m=_/f*h,b=g/a.rows*a.down,v=jn(l,m,b+.5)-.5;return jn(l,m+v*.12,b+v*.1)},d=await Wi(f,a.rows,e,(_,g,m)=>{let b=c(_,g),v=_i(0,.22,g/a.rows)*_i(0,.3,1-g/a.rows),x=_i(a.least,a.least+.2,b*$t(.72,1,v))*_i(0,.3,v);if(x<.004){m(255,190,180,0);return}let E=Ee(.5+(b-c(_,g+a.rows*.05))*3.4-(b-a.least-.12)*1.1),y=g/a.rows,[A,P,M]=E>.5?[$t(226,255,E*2-1),$t(150,$t(196,214,y),E*2-1),$t(162,176,E*2-1)]:[$t(124,226,E*2),$t(112,150,E*2),$t(146,162,E*2)];m(A,P,M,255*x*a.solid)}),u=Math.round(a.tile*h*t),p=Ce(u,a.high*t);p.drawImage(d.canvas,0,0,u,p.canvas.height),await e(),o.push({canvas:p.canvas,wide:u,speed:a.speed,top:Math.round(a.top*t)})}return{draw(a,l){a.drawImage(s.canvas,0,0);for(let h of o){let f=-((l*h.speed*t+i*.2)%h.wide);for(let c=f;c<i;c+=h.wide)a.drawImage(h.canvas,c,h.top)}}}};var Uc=2304,Fc=14400,_f=12,xf=.3,yf=.9,vf=.35,Oa=4,Nc=.52,Mf=1.5,bf=.035;function Oc(i,t=1){let e=Math.round(Math.sqrt(Uc*i)),n=Math.round(Uc/e),s=e*n,r=Math.round(Math.sqrt(Fc*i)),o=Math.round(Fc/r),a=new Float32Array(s),l=new Float32Array(s),h=new Float32Array(s),f=new Float32Array(s),c=new Float32Array(r*o),d=new Float32Array(r*o),u=new Float32Array(s),p=new Float32Array(s),_=new Float32Array(s),g=new Float32Array(s),m=new Float32Array(s),b=new Float32Array(e),v=new Float32Array(e),x=Gi(128,4,4,t),E=Mn(t+100),y=Array.from({length:5},()=>({x:E()*6.28,y:E()*6.28,kx:1.5+E()*3,ky:1.5+E()*3,w:.15+E()*.25,by:.012+E()*.012})),A=0,P=0,M=0,S=(F,D)=>{let J=(F+.5)/o,q=(D+.5)/o,mt=jn(x,J*.5+.3,q*.5+A*.01)-.5;return Ee((jn(x,J*.62+mt*.35+A*.006,q*.62+mt*.2+A*.02)-.3)*2.5+M)},I=()=>{let F=0;for(let D of c)F+=D;return F/c.length};for(let F=0;F<4;F++){for(let D=0;D<o;D++)for(let J=0;J<r;J++)c[D*r+J]=S(J,D);M+=Nc-I()}let k=Float32Array.from(c),z=(F,D,J,q,mt)=>{let Tt=e/J,Gt=n/q,Xt=mt*q;for(let Dt=0;Dt<q;Dt++){let G=Ee((Dt+.5)*Gt-.5,0,n-1.001),lt=Math.floor(G),yt=G-lt;for(let Lt=0;Lt<J;Lt++){let bt=Ee((Lt+.5)*Tt-.5,0,e-1.001),Bt=Math.floor(bt),zt=bt-Bt,R=lt*e+Bt,Ut=(1-zt)*(1-yt),Mt=zt*(1-yt),ft=(1-zt)*yt,Et=zt*yt,Jt=Ee(Lt-Xt*(pt(a,R)*Ut+pt(a,R+1)*Mt+pt(a,R+e)*ft+pt(a,R+e+1)*Et),0,J-1.001),At=Ee(Dt-Xt*(pt(l,R)*Ut+pt(l,R+1)*Mt+pt(l,R+e)*ft+pt(l,R+e+1)*Et),0,q-1.001),kt=Math.floor(Jt),pe=Math.floor(At),ee=Jt-kt,L=At-pe,T=pe*J+kt;F[Dt*J+Lt]=(pt(D,T)*(1-ee)+pt(D,T+1)*ee)*(1-L)+(pt(D,T+J)*(1-ee)+pt(D,T+J+1)*ee)*L}}},B=(F,D)=>{let J=1-Math.exp(-yf*F);g.fill(0),m.fill(-bf);for(let q of y)for(let mt=0;mt<n;mt++){let Tt=q.ky*(mt+.5)/n+q.y,Gt=q.by*q.ky*Math.cos(Tt),Xt=q.by*q.kx*Math.sin(Tt);if(!mt)for(let Dt=0;Dt<e;Dt++){let G=q.kx*(Dt+.5)/n+q.x+A*q.w;b[Dt]=Math.sin(G),v[Dt]=Math.cos(G)}for(let Dt=0;Dt<e;Dt++){let G=mt*e+Dt;g[G]=pt(g,G)+Gt*pt(b,Dt),m[G]=pt(m,G)-Xt*pt(v,Dt)}}for(let q=0;q<n;q++)for(let mt=0;mt<e;mt++){let Tt=q*e+mt,Gt=pt(g,Tt),Xt=pt(m,Tt);a[Tt]=pt(a,Tt)+(Gt-pt(a,Tt))*J,l[Tt]=pt(l,Tt)+(Xt-pt(l,Tt))*J;let Dt=D.across((mt+.5)/e,(q+.5)/n),G=D.down((mt+.5)/e,(q+.5)/n),lt=Math.hypot(Dt,G);if(lt<.02)continue;let yt=1-Math.exp(-lt*25*F);a[Tt]=pt(a,Tt)+(Dt-pt(a,Tt))*yt,l[Tt]=pt(l,Tt)+(G-pt(l,Tt))*yt}},U=F=>{for(let D=1;D<n-1;D++)for(let J=1;J<e-1;J++){let q=D*e+J;_[q]=(pt(l,q+1)-pt(l,q-1)-pt(a,q+e)+pt(a,q-e))/2}for(let D=1;D<n-1;D++)for(let J=1;J<e-1;J++){let q=D*e+J,mt=Math.abs(pt(_,q+1))-Math.abs(pt(_,q-1)),Tt=Math.abs(pt(_,q+e))-Math.abs(pt(_,q-e)),Gt=Math.hypot(mt,Tt)+1e-5,Xt=xf*n*F*pt(_,q)/Gt;a[q]=pt(a,q)+Tt*Xt*.1,l[q]=pt(l,q)-mt*Xt*.1}},N=()=>{for(let F=0;F<n;F++)for(let D=0;D<e;D++){let J=F*e+D;p[J]=((D<e-1?pt(a,J+1):0)-(D?pt(a,J-1):0)+(F<n-1?pt(l,J+e):0)-(F?pt(l,J-e):0))/2}for(let F=0;F<_f;F++)for(let D=0;D<n;D++)for(let J=0;J<e;J++){let q=D*e+J,mt=pt(u,q);u[q]=((J?pt(u,q-1):mt)+(J<e-1?pt(u,q+1):mt)+(D?pt(u,q-e):mt)+(D<n-1?pt(u,q+e):mt)-pt(p,q))/4}for(let F=0;F<n;F++)for(let D=0;D<e;D++){let J=F*e+D,q=pt(u,J);a[J]=pt(a,J)-((D<e-1?pt(u,J+1):q)-(D?pt(u,J-1):q))/2,l[J]=pt(l,J)-((F<n-1?pt(u,J+e):q)-(F?pt(u,J-e):q))/2}};return{cols:r,rows:o,get density(){return c},step(F,D){if(!(F>0))return;A+=F,B(F,D),U(F),N(),z(h,a,e,n,F),z(f,l,e,n,F),[a,h,l,f]=[h,a,f,l],z(d,c,r,o,F),[c,d]=[d,c];for(let q=0;q<o;q++)for(let mt=(P+2*q)%Oa;mt<r;mt+=Oa)k[q*r+mt]=S(mt,q);let J=1-Math.exp(-vf*F);for(let q=0;q<c.length;q++)c[q]=pt(c,q)+(pt(k,q)-pt(c,q))*J;M=Ee(M+(Nc-I())*Mf*F,-.6,.6),P=(P+1)%Oa}}}var wr=[[0,[255,226,120]],[.24,[255,158,44]],[.5,[236,62,48]],[.78,[158,24,92]],[1.15,[70,20,110]]],Tr=[26,6,30],Bc={x:.24,y:.24},kc=4,Sf=i=>{for(let t=1;t<wr.length;t++){let[e,n]=wr[t-1]??[0,Tr],[s,r]=wr[t]??[1,Tr];if(i<=s){let o=Ee((i-e)/(s-e));return[$t(n[0],r[0],o),$t(n[1],r[1],o),$t(n[2],r[2],o)]}}return wr.at(-1)?.[1]??Tr},zc=async({w:i,h:t,wind:e,rest:n})=>{let s=Oc(i/t,5),{cols:r,rows:o}=s,a=r*o,l=new Float32Array(a*3),h=new Float32Array(a*3),f=new Float32Array(a),c=new Float32Array(a),d=Bc.x*Math.min(1,i/t);for(let v=0;v<o;v++)for(let x=0;x<r;x++){let E=v*r+x,y=(x+.5-r/2)/o-d,A=(v+.5)/o-Bc.y,P=Math.hypot(y*.8,A),M=Sf(P),S=$t(1,.34,_i(.45,1.05,(v+.5)/o));f[E]=y/(P+.05)*kc/4,c[E]=A/(P+.05)*kc/4;for(let I of[0,1,2])l[E*3+I]=M[I]*S,h[E*3+I]=$t(Tr[I],M[I],.2*S+.05)*$t(1,.6,1-S)}let u=Ce(r,o),p=u.createImageData(r,o),{data:_}=p,g=Mn(9),m=await Wi(256,256,n,(v,x,E)=>{let y=g();E(y<.5?0:255,y<.5?0:236,y<.5?0:200,Math.abs(y-.5)*30)}),b=null;return{draw(v,x,E){s.step(E,e);let{density:y}=s;for(let A=0;A<o;A++)for(let P=0;P<r;P++){let M=A*r+P,S=pt(y,M),I=P?M-1:M,k=P<r-1?M+1:M,z=A?M-r:M,B=A<o-1?M+r:M,U=((pt(y,k)-pt(y,I))*pt(f,M)+(pt(y,B)-pt(y,z))*pt(c,M))*2.6,N=Ee(S*S*(3-2*S)*.84+U*(.3+S)),F=Math.max(0,N-.72)*90;for(let D=0;D<3;D++)_[M*4+D]=$t(pt(h,M*3+D),pt(l,M*3+D),N)+F;_[M*4+3]=255}u.putImageData(p,0,0),v.drawImage(u.canvas,0,0,i,t),b??=v.createPattern(m.canvas,"repeat"),b&&(v.fillStyle=b,v.fillRect(0,0,i,t))}}};var Vc=576,wf=700,Tf=250,Er=1.5,Ef=.12,Af=.5,Cf=.35,Rf=.25,If=.1;function Hc(i){let t=Math.max(4,Math.round(Math.sqrt(Vc*i))),e=Math.max(4,Math.round(Vc/t)),n=new Float32Array(t*e),s=new Float32Array(t*e),r=new Float32Array(t*e),o=new Float32Array(t*e),a=new Float32Array(t*e),l=new Float32Array(t*e),h=-1/0,f=[],c=(u,p,_,g)=>{n[u]=pt(n,u)+(p-pt(n,u))*g,s[u]=pt(s,u)+(_-pt(s,u))*g},d=(u,p,_)=>{let g=Ee(p*t-.5,0,t-1.001),m=Ee(_*e-.5,0,e-1.001),b=Math.floor(g),v=Math.floor(m),x=g-b,E=m-v,y=v*t+b;return(pt(u,y)*(1-x)+pt(u,y+1)*x)*(1-E)+(pt(u,y+t)*(1-x)+pt(u,y+t+1)*x)*E};return{cols:t,rows:e,u:n,v:s,see(u,p,_,g){[l,a]=[a,l],r.fill(0),o.fill(0);for(let v=1;v<_;v+=3){let x=Math.min(e-1,Math.floor(v*e/_))*t;for(let E=1;E<p;E+=3){let y=x+Math.min(t-1,Math.floor(E*t/p));r[y]=pt(r,y)+((u[v*p+E]??0)>>>24),o[y]=pt(o,y)+1}}for(let v=0;v<r.length;v++)r[v]=pt(r,v)/(255*Math.max(1,pt(o,v)));for(let v=0;v<e;v++)for(let x=0;x<t;x++){let E=0,y=0;for(let A=Math.max(0,v-1);A<=Math.min(e-1,v+1);A++)for(let P=Math.max(0,x-1);P<=Math.min(t-1,x+1);P++){let M=(P===x?2:1)*(A===v?2:1);E+=pt(r,A*t+P)*M,y+=M}a[v*t+x]=E/y}let m=(g-h)/1e3;if(h=g,!(m>0)||m*1e3>wf)return;let b=0;for(let v=0;v<a.length;v++)b+=Math.abs(pt(a,v)-pt(l,v));if(!(b/a.length>Ef))for(let v=1;v<e-1;v++)for(let x=1;x<t-1;x++){let E=v*t+x,y=(pt(a,E)-pt(l,E))/m;if(Math.abs(y)<Af)continue;let A=(pt(a,E+1)-pt(a,E-1)+pt(l,E+1)-pt(l,E-1))*e/4,P=(pt(a,E+t)-pt(a,E-t)+pt(l,E+t)-pt(l,E-t))*e/4,M=A*A+P*P,S=-y/(M+2),I=Math.abs(S)*Math.sqrt(M),k=I>Er?Er/I:1;c(E,S*A*k,S*P*k,.7)}},hands(u,p){let _=f;f=u.flatMap(g=>{let m=g[9];return m?[{x:m.x,y:m.y,when:p}]:[]});for(let g of f){let m=Rf,b=null;for(let P of _){let M=Math.hypot((g.x-P.x)*i,g.y-P.y);M<m&&(m=M,b=P)}let v=b?(p-b.when)/1e3:0;if(!b||v<=0||v*1e3>Tf)continue;let x=(g.x-b.x)*i/v,E=(g.y-b.y)/v,y=Math.hypot(x,E),A=y>Er?Er/y:1;if(x*=A,E*=A,!(y<.05))for(let P=0;P<e;P++)for(let M=0;M<t;M++){let S=Math.hypot(((M+.5)/t-g.x)*i,(P+.5)/e-g.y)/If;S<2.5&&c(P*t+M,x,E,.8*Math.exp(-S*S))}}},step(u){let p=Math.exp(-u/Cf);for(let _=0;_<n.length;_++)n[_]=pt(n,_)*p,s[_]=pt(s,_)*p},across:(u,p)=>d(n,u,p),down:(u,p)=>d(s,u,p)}}var Gc={glitter:Ic,petals:Lc,smoke:zc,sky:Dc},Pf=5,Lf=6,Df=50,Wc=9,Xc=150,Uf=8;async function qc(i,t,e){let n=Object.hasOwn(Gc,i)?Gc[i]:void 0;if(!n)throw new Error(`no moving backdrop is called ${i}`);let s=performance.now(),r=async()=>{performance.now()-s<Uf||(await new Promise(b=>{setTimeout(b,0)}),s=performance.now())},o=Ce(t,e),a=Hc(t/e),l=await n({w:t,h:e,wind:a,rest:r}),h=[],f=[],c=0,d=null,u=0,p=0,_=1,g=0,m=0;return o.imageSmoothingQuality="low",l.draw(o,0,1/30),{canvas:o.canvas,see:a.see,hands:a.hands,step(b){let v=d===null||b<d||b-d>Xc?33:b-d;if(d=b,!_||(u+=v,f.length<Wc&&f.push(v),++p<_))return;let x=Math.min(Xc,u)/1e3,E=performance.now();if(c+=x,u=p=0,l.draw(o,c,x),a.step(x),g+=1,h.push(performance.now()-E)<Wc)return;let y=A=>A.sort((P,M)=>P-M)[A.length>>1]??0;m=y(h),_=Math.max(y(f)>Df?2:1,Math.ceil(m/Pf)),h.length=f.length=0,_>Lf&&(_=0)},state:()=>({drawn:g,every:_,ms:m})}}function Yc(i,t,e,n,s,r){let o=Math.max(s/t.width,r/t.height);i.drawImage(t,(t.width-s/o)/2,(t.height-r/o)/2,s/o,r/o,e,n,s,r)}var $c=384,Zc=300,Ba=1500,Jc={x:0,y:0};function Kc(i,t,e,n,s,r){i.clearRect(0,0,s,r),i.drawImage(t,e,n),e>0?i.drawImage(t,0,0,1,r,0,n,e,r):e<0&&i.drawImage(t,s-1,0,1,r,s+e,n,-e,r),n>0?i.drawImage(t,0,0,s,1,e,0,s,n):n<0&&i.drawImage(t,0,r-1,s,1,e,r+n,s,-n)}function Ff(i,t,e,n,s,r){for(let o=0;o<n;o++){let a=Math.max(0,Math.min(n-1,o-r)),l=Math.floor(a),h=Math.min(n-1,l+1),f=a-l;for(let c=0;c<e;c++){let d=Math.max(0,Math.min(e-1,c-s)),u=Math.floor(d),p=Math.min(e-1,u+1),_=d-u,g=(t[(l*e+u)*4+3]*(1-_)+t[(l*e+p)*4+3]*_)*(1-f)+(t[(h*e+u)*4+3]*(1-_)+t[(h*e+p)*4+3]*_)*f,m=(o*e+c)*4+3,b=i[m]-g;i[m]=Math.round(g+b*(.3+.7*Math.max(0,Math.min(1,(Math.abs(b)-160)/95))))}}}function jc(i,t,e,n){let s=(R,Ut,Mt)=>{let ft=Object.assign(document.createElement("canvas"),{width:R,height:Ut});return[ft,ft.getContext("2d",Mt)]},[r,o]=s(e,n),[a,l]=s(e,n),[h,f]=s(80,45,{willReadFrequently:!0}),[c,d]=s(e,n),u=0,p=0,_=!!i;i&&Yc(l,i,0,0,e,n);let g=Math.min(e,Math.round(n*4/3)),m=e>g*1.05?[0,e-g]:[0],b=$c,v=Math.round($c*n/e),[x,E]=s(b,v),[y,A]=s(b,v),[P,M]=s(e,n),S=null,I=-1/0,k=null,[z,B]=s(e,n),[U,N]=s(e/8,n/8),[F,D]=s(1,1,{willReadFrequently:!0}),J=null,q=null,mt=null,Tt=!1,Gt=0,Xt=!1,Dt=0,G=!1,lt=!1,yt=null,Lt=()=>{f.clearRect(0,0,80,45),f.drawImage(x,0,0,80,45);let R=f.getImageData(0,0,80,45).data,Ut=0,Mt=0;for(let Et=3;Et<R.length;Et+=4)R[Et]>230?Ut++:R[Et]>40&&Mt++;let ft=Ut>3600*.03&&Mt<Ut*.45;Dt=ft===Xt?0:Dt+1,(Gt===1?ft:Dt>=2)&&(Xt=ft,Dt=0),_&&(document.documentElement.dataset.backdrop=Xt?"on":"room")},bt=(R,Ut,Mt)=>{R.globalCompositeOperation="source-atop",R.globalAlpha=.4,R.drawImage(z,Ut,Mt),R.globalAlpha=.1,R.fillStyle=J,R.fillRect(0,0,e,n),R.globalAlpha=1};t.onmessage=({data:R})=>{if(!R.mask)return;Tt=!1;let Ut=new Uint8ClampedArray(R.mask.pixels.buffer);if(S?.length===Ut.length&&u-I<=Ba){let Mt=k?.(I,u)??Jc;Ff(Ut,S,R.mask.width,R.mask.height,Mt.x*R.mask.width,Mt.y*R.mask.height)}S=Ut,I=u,E.putImageData(new ImageData(Ut,R.mask.width,R.mask.height),0,0),document.documentElement.dataset.cutMs=R.took.toFixed(0),document.documentElement.dataset.modelMs=R.model.toFixed(0),o.globalCompositeOperation="copy",o.drawImage(R.person,0,0),R.person.close(),J&&(B.globalCompositeOperation="copy",B.drawImage(U,0,0,e,n),B.globalCompositeOperation="destination-out",B.filter=`blur(${n/60}px)`,B.drawImage(x,0,0,e,n),B.filter="none",bt(o,0,0)),G=!0,p=u,Gt++%4===0&&Lt()};let Bt=(R,Ut,Mt)=>{k=Mt??k,!Tt&&(Tt=!0,d.drawImage(R.canvas,0,0,e,n),u=Ut,Promise.all([createImageBitmap(c),createImageBitmap(c,{resizeWidth:b,resizeHeight:v}),...m.map(ft=>createImageBitmap(c,ft,0,g,n,{resizeWidth:256,resizeHeight:256}))]).then(([ft,Et,...Jt])=>t.postMessage({full:ft,guide:Et,pieces:Jt,places:m.map(At=>[At/e,g/e])},[ft,Et,...Jt]),()=>{Tt=!1}))},zt=(R,Ut,Mt)=>{if(Bt(R,Ut,Mt),lt=!1,yt=null,!G||!Xt)return;let ft=Mt&&Ut-p<=Ba?Mt(p,Ut):null;if(!(!ft&&Ut-p>Zc))return ft&&(Kc(A,x,ft.x*b,ft.y*v,b,v),M.globalCompositeOperation="copy",M.drawImage(R.canvas,0,0,e,n),M.globalCompositeOperation="destination-in",M.drawImage(y,0,0,e,n),J&&bt(M,ft.x*e,ft.y*n)),mt?mt(R):R.drawImage(a,0,0),lt=!0,ft||(yt=r),R.drawImage(ft?P:r,0,0),q&&R.drawImage(q,0,0,e,n),ft?void 0:p};return zt.look=Bt,zt.drawn=()=>lt,zt.older=()=>yt,zt.alone=R=>{mt?mt(R):R.drawImage(a,0,0)},zt.lift=(R,Ut)=>{let Mt=Ut-p;if(!G||!(Mt<=Ba))return!1;let ft=k?.(p,Ut)??(Mt<=Zc?Jc:null);return ft&&Kc(R,x,ft.x*b,ft.y*v,b,v),!!ft},zt.reset=()=>{p=u=-1/0,S=null},zt.hide=()=>{_=!1},zt.scene=(R,Ut=!1,Mt=null,ft=null)=>{zt.reset(),_=!0,mt=ft,Yc(l,R,0,0,e,n),N.drawImage(a,0,0,U.width,U.height),D.drawImage(a,0,0,1,1),J=Ut?`rgb(${D.getImageData(0,0,1,1).data.slice(0,3).join(",")})`:null,q=Mt},zt}var Pn=(i,t,e)=>Math.max(t,Math.min(e,i));function Ar(i,t,e,n){let s=new Float64Array(7),r=(o,a,l)=>{let h=new Float32Array(o*7);for(let c=0;c<o;c++)for(let d=0;d<7;d++)h[c*7+d]=i[(l+c*a)*7+d]??0;s.fill(0);let f=c=>Pn(c,0,o-1)*7;for(let c=-n;c<=n;c++)for(let d=0;d<7;d++)s[d]=(s[d]??0)+(h[f(c)+d]??0);for(let c=0;c<o;c++)for(let d=0;d<7;d++)i[(l+c*a)*7+d]=(s[d]??0)/(2*n+1),s[d]=(s[d]??0)+(h[f(c+n+1)+d]??0)-(h[f(c-n)+d]??0)};for(let o=0;o<e;o++)r(t,1,o*t);for(let o=0;o<t;o++)r(e,t,o)}function Nf(i,t,e,n){let s=Math.max(1,Math.round(e/320)),r=Math.ceil(e/s),o=Math.ceil(n/s),a=new Float32Array(r*o*7),l=new Float32Array(r*o*7);for(let _=0;_<n;_++)for(let g=0;g<e;g++){let m=(_*e+g)*4,b=(t[m+3]??0)/255,v=b<.02?a:b>.98?l:null;if(v===null)continue;let x=(Math.floor(_/s)*r+Math.floor(g/s))*7;for(let E=0;E<3;E++){let y=i[m+E]??0;v[x+E]=(v[x+E]??0)+y,v[x+3+E]=(v[x+3+E]??0)+y*y}v[x+6]=(v[x+6]??0)+1}let h=a.slice(),f=l.slice();Ar(a,r,o,10),Ar(h,r,o,32),Ar(f,r,o,32),Ar(l,r,o,10);let c=new Float64Array(7),d=new Float64Array(7),u=(_,g,m,b)=>{let v=Math.floor(m),x=Math.floor(b),E=Math.min(r-1,v+1),y=Math.min(o-1,x+1),A=m-v,P=b-x;for(let M=0;M<7;M++)g[M]=((_[(x*r+v)*7+M]??0)*(1-A)+(_[(x*r+E)*7+M]??0)*A)*(1-P)+((_[(y*r+v)*7+M]??0)*(1-A)+(_[(y*r+E)*7+M]??0)*A)*P},p=(_,g,m,b,v)=>{u(_,m,b,v);let x=(m[6]??0)<.06*s*s;return x&&u(g,m,b,v),Pn((m[6]??0)/(s*s*(x?.06/3:.06)),0,1)};for(let _=0;_<n;_++)for(let g=0;g<e;g++){let m=(_*e+g)*4,b=(t[m+3]??0)/255;if(i[m+3]=t[m+3]??0,b<=.03||b>.98)continue;let v=Pn((g+.5)/s-.5,0,r-1),x=Pn((_+.5)/s-.5,0,o-1),E=p(a,h,c,v,x)*p(l,f,d,v,x);if(E===0)continue;let y=c[6]??0,A=d[6]??0,P=0,M=0,S=0;for(let N=0;N<3;N++){let F=(c[N]??0)/y,D=(d[N]??0)/A-F;P+=D*D,M+=((i[m+N]??0)-F)*D,S+=Math.sqrt(Math.max(0,(c[3+N]??0)/y-F*F))/3}let I=M/P,k=0;for(let N=0;N<3;N++){let F=(c[N]??0)/y;k+=((i[m+N]??0)-F-I*((d[N]??0)/A-F))**2}let z=Pn(2-Math.sqrt(k)/14,0,1)*Pn((Math.sqrt(P)-40)/40,0,1)*Pn(2-S/14,0,1)*E;if(z===0)continue;let B=Pn((I-.08)/.35,0,1),U=b*(1-z)+Math.min(b,B*B*(3-2*B))*z;i[m+3]=Math.round(U*255);for(let N=0;N<3;N++){let F=i[m+N]??0,D=Pn((F-(1-U)*(c[N]??0)/y)/Math.max(U,.3),0,255);i[m+N]=F+(D-F)*z}}}function Qc(i,t){let{width:e,height:n}=i,s=l=>{let h=Object.assign(document.createElement("canvas"),{width:e,height:n}),f=h.getContext("2d",{willReadFrequently:!0});if(f===null)throw new Error("no canvas to cut guests out on");return f.drawImage(l,0,0,e,n),[h,f]},[r,o]=s(i),a=o.getImageData(0,0,e,n);return Nf(a.data,s(t)[1].getImageData(0,0,e,n).data,e,n),o.putImageData(a,0,0),r}function th(){let i=new Map;return{add(t,e,n=[]){i.set(t,{faces:n.map(s=>({x:s[1].x,y:s[1].y})),bodies:new Map(e.bodies.map(s=>[s.id,s.points.map(r=>({x:r.x,y:r.y,sure:(r.real?.visibility??r.visibility??1)>.5}))]))}),i.size>120&&i.delete(i.keys().next().value)},between(t,e){let n=i.get(t),s=i.get(e);if(!n||!s)return null;let r=[];for(let f of n.faces){let c=null,d=.2;for(let u of s.faces){let p=Math.hypot(u.x-f.x,u.y-f.y);p<d&&(d=p,c={x:u.x-f.x,y:u.y-f.y})}c&&r.push(c)}if(!r.length)for(let[f,c]of n.bodies){let d=s.bodies.get(f);if(d)for(let u=0;u<c.length;u++)c[u].sure&&d[u]?.sure&&r.push({x:d[u].x-c[u].x,y:d[u].y-c[u].y})}if(!r.length)return null;let o=r.reduce((f,c)=>f+c.x,0)/r.length,a=r.reduce((f,c)=>f+c.y,0)/r.length,l=Math.hypot(o,a),h=l>.003?1-.003/l:0;return{x:o*h,y:a*h}}}}var Of=()=>{let i=null;return(t,e,n)=>{if(i??=new OffscreenCanvas(192,192).getContext("2d",{willReadFrequently:!0}),i===null)return{w:0,h:0,data:new Uint8Array(0)};i.drawImage(t,0,0,e,n);let s=i.getImageData(0,0,e,n).data,r=new Uint8Array(e*n);for(let o=0;o<r.length;o++)r[o]=(s[4*o]??0)*54+(s[4*o+1]??0)*183+(s[4*o+2]??0)*19>>8;return{w:e,h:n,data:r}}};function eh({grey:i}={}){let t=[],e=i??Of();return{see(n,s,r,o){let a=192/Math.max(r,o);t=[...t.filter(l=>s-l.at<900),{at:s,grey:e(n,Math.round(r*a),Math.round(o*a))}].slice(-24)},gone(n,s,r){let o=t.at(-1),a=t.reduce((B,U)=>B===null||Math.abs(U.at-r)<Math.abs(B.at-r)?U:B,null);if(o===void 0||a===null||Math.abs(a.at-r)>45)return null;if(o===a)return[0,0];let{w:l,h,data:f}=o.grey,{data:c}=a.grey;if(a.grey.w!==l||a.grey.h!==h)return null;let d=s*l,u=Math.max(4,Math.round(.42*d)),p=Math.round(1.1*u),_=Math.ceil(1.1*d),g=Math.round(n[0]*l),m=Math.round(n[1]*h),b=Math.ceil(u/9),v=[];for(let B=Math.max(0,m-p);B<=Math.min(h-1,m+p);B+=b)for(let U=Math.max(0,g-u);U<=Math.min(l-1,g+u);U+=b)v.push({x:U,y:B,v:c[B*l+U]??0});if(v.length<40)return null;let x=(B,U)=>{let N=0,F=0;for(let{x:D,y:J,v:q}of v){let mt=D+B,Tt=J+U;mt<0||Tt<0||mt>=l||Tt>=h||(N+=Math.abs((f[Tt*l+mt]??0)-q),F++)}return F<.6*v.length?1/0:N/F},E=1/0,y=0,A=0,P=0,M=0,S=(B,U)=>{let N=x(B,U);N<E&&(E=N,y=B,A=U),N<1/0&&(P+=N,M++)},I=Math.max(2,Math.round(d/24));for(let B=-_;B<=_;B+=I)for(let U=-_;U<=_;U+=I)S(U,B);S(0,0);let k=P/Math.max(1,M);for(;I>1;){I=Math.ceil(I/2);let[B,U]=[y,A];for(let N of[-I,0,I])for(let F of[-I,0,I])S(B+F,U+N)}for(let B=!0,U=0;B&&U<4;U++){let[N,F]=[y,A];for(let[D,J]of[[1,0],[-1,0],[0,1],[0,-1]])S(N+D,F+J);B=N!==y||F!==A}if(E>.45*k||Math.abs(y)>=_||Math.abs(A)>=_)return null;let z=(B,U)=>B<1/0&&U<1/0&&B+U>2*E?.5*(B-U)/(B+U-2*E):0;return[(y+z(x(y-1,A),x(y+1,A)))/l,(A+z(x(y,A-1),x(y,A+1)))/h]}}}function Bf(){if(typeof globalThis<"u")return globalThis;if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global}function kf(){let i=Bf();if(i.__xstate__)return i.__xstate__}var nh=i=>{if(typeof window>"u")return;let t=kf();t&&t.register(i)};var Rr=class{constructor(t){this._process=t,this._active=!1,this._current=null,this._last=null}start(){this._active=!0,this.flush()}clear(){this._current&&(this._current.next=null,this._last=this._current)}enqueue(t){let e={value:t,next:null};if(this._current){this._last.next=e,this._last=e;return}this._current=e,this._last=e,this._active&&this.flush()}flush(){for(;this._current;){let t=this._current;this._process(t.value),this._current=t.next}this._last=null}},$a=".",zf="",Za="",Vf="#",Hf="*",ah="xstate.init";var Ha="xstate.stop";function Gf(i,t){return{type:`xstate.after.${i}.${t}`}}function Ga(i,t){return{type:`xstate.done.state.${i}`,output:t}}function Wf(i,t){return{type:`xstate.done.actor.${i}`,output:t,actorId:i}}function Xf(i,t){return{type:`xstate.error.actor.${i}`,error:t,actorId:i}}function Ir(i){return{type:ah,input:i}}function Sn(i){setTimeout(()=>{throw i})}var qf=typeof Symbol=="function"&&Symbol.observable||"@@observable";function lh(i,t){let e=ih(i),n=ih(t);return typeof n=="string"?typeof e=="string"?n===e:!1:typeof e=="string"?e in n:Object.keys(e).every(s=>s in n?lh(e[s],n[s]):!1)}function Pr(i){if(hh(i))return i;let t=[],e="";for(let n=0;n<i.length;n++){switch(i.charCodeAt(n)){case 92:e+=i[n+1],n++;continue;case 46:t.push(e),e="";continue}e+=i[n]}return t.push(e),t}function ih(i){if(yp(i))return i.value;if(typeof i!="string")return i;let t=Pr(i);return Yf(t)}function Yf(i){if(i.length===1)return i[0];let t={},e=t;for(let n=0;n<i.length-1;n++)if(n===i.length-2)e[i[n]]=i[n+1];else{let s=e;e={},s[i[n]]=e}return t}function Ja(i,t){let e={},n=Object.keys(i);for(let s=0;s<n.length;s++){let r=n[s];e[r]=t(i[r],r,i,s)}return e}function ch(i){return hh(i)?i:[i]}function Tn(i){return i===void 0?[]:ch(i)}function Wa(i,t,e,n){return typeof i=="function"?i({context:t,event:e,self:n}):i}function hh(i){return Array.isArray(i)}function $f(i){return i.type.startsWith("xstate.error.actor")}function xi(i){return ch(i).map(t=>typeof t>"u"||typeof t=="string"?{target:t}:t)}function uh(i){if(!(i===void 0||i===zf))return Tn(i)}function Cr(i,t,e){let n=typeof i=="object",s=n?i:void 0;return{next:(n?i.next:i)?.bind(s),error:(n?i.error:t)?.bind(s),complete:(n?i.complete:e)?.bind(s)}}function Ka(i,t){return`${t}.${i}`}function Us(i,t){let e=t.match(/^xstate\.invoke\.(\d+)\.(.*)/);if(!e)return i.implementations.actors[t];let[,n,s]=e,o=i.getStateNodeById(s).config.invoke;return(Array.isArray(o)?o[n]:o).src}function dh(i,t){if(t===i||t===Hf)return!0;if(!t.endsWith(".*"))return!1;let e=t.split("."),n=i.split(".");for(let s=0;s<e.length;s++){let r=e[s],o=n[s];if(r==="*")return s===e.length-1;if(r!==o)return!1}return!0}function sh(i,t){return`${i.sessionId}.${t}`}var Zf=0;function ja(i,t){let e=new Map,n=new Map,s=new WeakMap,r=new Set,o={},{clock:a,logger:l}=t,h={schedule:(d,u,p,_,g=Math.random().toString(36).slice(2))=>{let m={source:d,target:u,event:p,delay:_,id:g,startedAt:Date.now()},b=sh(d,g);c._snapshot._scheduledEvents[b]=m;let v=a.setTimeout(()=>{delete o[b],delete c._snapshot._scheduledEvents[b],c._relay(d,u,p)},_);o[b]=v},cancel:(d,u)=>{let p=sh(d,u),_=o[p];delete o[p],delete c._snapshot._scheduledEvents[p],_!==void 0&&a.clearTimeout(_)},cancelAll:d=>{for(let u in c._snapshot._scheduledEvents){let p=c._snapshot._scheduledEvents[u];p.source===d&&h.cancel(d,p.id)}}},f=d=>{if(!r.size)return;let u={...d,rootId:i.sessionId};r.forEach(p=>p.next?.(u))},c={_snapshot:{_scheduledEvents:(t?.snapshot&&t.snapshot.scheduler)??{}},_bookId:()=>`x:${Zf++}`,_register:(d,u)=>(e.set(d,u),d),_unregister:d=>{e.delete(d.sessionId);let u=s.get(d);u!==void 0&&(n.delete(u),s.delete(d))},get:d=>n.get(d),getAll:()=>Object.fromEntries(n.entries()),_set:(d,u)=>{let p=n.get(d);if(p&&p!==u)throw new Error(`Actor with system ID '${d}' already exists.`);n.set(d,u),s.set(u,d)},inspect:d=>{let u=Cr(d);return r.add(u),{unsubscribe(){r.delete(u)}}},_sendInspectionEvent:f,_relay:(d,u,p)=>{c._sendInspectionEvent({type:"@xstate.event",sourceRef:d,actorRef:u,event:p}),u._send(p)},scheduler:h,getSnapshot:()=>({_scheduledEvents:{...c._snapshot._scheduledEvents}}),start:()=>{let d=c._snapshot._scheduledEvents;c._snapshot._scheduledEvents={};for(let u in d){let{source:p,target:_,event:g,delay:m,id:b}=d[u];h.schedule(p,_,g,m,b)}},_clock:a,_logger:l};return c}var ka=!1,Lr=1,Ve=(function(i){return i[i.NotStarted=0]="NotStarted",i[i.Running=1]="Running",i[i.Stopped=2]="Stopped",i})({}),Jf={clock:{setTimeout:(i,t)=>setTimeout(i,t),clearTimeout:i=>clearTimeout(i)},logger:console.log.bind(console),devTools:!1},Xa=class{constructor(t,e){this.logic=t,this._snapshot=void 0,this.clock=void 0,this.options=void 0,this.id=void 0,this.mailbox=new Rr(this._process.bind(this)),this.observers=new Set,this.eventListeners=new Map,this.logger=void 0,this._processingStatus=Ve.NotStarted,this._parent=void 0,this._syncSnapshot=void 0,this.ref=void 0,this._actorScope=void 0,this.systemId=void 0,this.sessionId=void 0,this.system=void 0,this._doneEvent=void 0,this.src=void 0,this._deferred=[];let n={...Jf,...e},{clock:s,logger:r,parent:o,syncSnapshot:a,id:l,systemId:h,inspect:f}=n;this.system=o?o.system:ja(this,{clock:s,logger:r}),f&&!o&&this.system.inspect(Cr(f)),this.sessionId=this.system._bookId(),this.id=l??this.sessionId,this.logger=e?.logger??this.system._logger,this.clock=e?.clock??this.system._clock,this._parent=o,this._syncSnapshot=a,this.options=n,this.src=n.src??t,this.ref=this,this._actorScope={self:this,id:this.id,sessionId:this.sessionId,logger:this.logger,defer:c=>{this._deferred.push(c)},system:this.system,stopChild:c=>{if(c._parent!==this)throw new Error(`Cannot stop child actor ${c.id} of ${this.id} because it is not a child`);c._stop()},emit:c=>{let d=this.eventListeners.get(c.type),u=this.eventListeners.get("*");if(!d&&!u)return;let p=[...d?d.values():[],...u?u.values():[]];for(let _ of p)try{_(c)}catch(g){Sn(g)}},actionExecutor:c=>{let d=()=>{if(this._actorScope.system._sendInspectionEvent({type:"@xstate.action",actorRef:this,action:{type:c.type,params:c.params}}),!c.exec)return;let u=ka;try{ka=!0,c.exec(c.info,c.params)}finally{ka=u}};this._processingStatus===Ve.Running?d():this._deferred.push(d)}},this.send=this.send.bind(this),this.system._sendInspectionEvent({type:"@xstate.actor",actorRef:this}),h&&(this.systemId=h,this.system._set(h,this)),this._initState(e?.snapshot??e?.state),h&&this._snapshot.status!=="active"&&this.system._unregister(this)}_initState(t){try{this._snapshot=t?this.logic.restoreSnapshot?this.logic.restoreSnapshot(t,this._actorScope):t:this.logic.getInitialSnapshot(this._actorScope,this.options?.input)}catch(e){this._snapshot={status:"error",output:void 0,error:e}}}update(t,e){this._snapshot=t;let n;for(;n=this._deferred.shift();)try{n()}catch(s){this._deferred.length=0,this._snapshot={...t,status:"error",error:s}}switch(this._snapshot.status){case"active":for(let s of this.observers)try{s.next?.(t)}catch(r){Sn(r)}break;case"done":for(let s of this.observers)try{s.next?.(t)}catch(r){Sn(r)}this._stopProcedure(),this._complete(),this._doneEvent=Wf(this.id,this._snapshot.output),this._parent&&this.system._relay(this,this._parent,this._doneEvent);break;case"error":this._error(this._snapshot.error);break}this.system._sendInspectionEvent({type:"@xstate.snapshot",actorRef:this,event:e,snapshot:t})}subscribe(t,e,n){let s=Cr(t,e,n);if(this._processingStatus!==Ve.Stopped)this.observers.add(s);else switch(this._snapshot.status){case"done":try{s.complete?.()}catch(r){Sn(r)}break;case"error":{let r=this._snapshot.error;if(!s.error)Sn(r);else try{s.error(r)}catch(o){Sn(o)}break}}return{unsubscribe:()=>{this.observers.delete(s)}}}on(t,e){let n=this.eventListeners.get(t);n||(n=new Set,this.eventListeners.set(t,n));let s=e.bind(void 0);return n.add(s),{unsubscribe:()=>{n.delete(s)}}}select(t,e=Object.is){return{subscribe:n=>{let s=Cr(n),r=this.getSnapshot(),o=t(r);return this.subscribe(a=>{let l=t(a);e(o,l)||(o=l,s.next?.(l))})},get:()=>t(this.getSnapshot())}}start(){if(this._processingStatus===Ve.Running)return this;this._syncSnapshot&&this.subscribe({next:n=>{n.status==="active"&&this.system._relay(this,this._parent,{type:`xstate.snapshot.${this.id}`,snapshot:n})},error:()=>{}}),this.system._register(this.sessionId,this),this.systemId&&this.system._set(this.systemId,this),this._processingStatus=Ve.Running;let t=Ir(this.options.input);switch(this.system._sendInspectionEvent({type:"@xstate.event",sourceRef:this._parent,actorRef:this,event:t}),this._snapshot.status){case"done":return this.update(this._snapshot,t),this;case"error":return this._error(this._snapshot.error),this}if(this._parent||this.system.start(),this.logic.start)try{this.logic.start(this._snapshot,this._actorScope)}catch(n){return this._snapshot={...this._snapshot,status:"error",error:n},this._error(n),this}return this.update(this._snapshot,t),this.options.devTools&&this.attachDevTools(),this.mailbox.start(),this}_process(t){let e,n;try{e=this.logic.transition(this._snapshot,t,this._actorScope)}catch(s){n={err:s}}if(n){let{err:s}=n;this._snapshot={...this._snapshot,status:"error",error:s},this._error(s);return}this.update(e,t),t.type===Ha&&(this._stopProcedure(),this._complete())}_stop(){return this._processingStatus===Ve.Stopped?this:(this.mailbox.clear(),this._processingStatus===Ve.NotStarted?(this._processingStatus=Ve.Stopped,this):(this.mailbox.enqueue({type:Ha}),this))}stop(){if(this._parent)throw new Error("A non-root actor cannot be stopped directly.");return this._stop()}_complete(){for(let t of this.observers)try{t.complete?.()}catch(e){Sn(e)}this.observers.clear(),this.eventListeners.clear()}_reportError(t){if(!this.observers.size){this._parent||Sn(t),this.eventListeners.clear();return}let e=!1;for(let n of this.observers){let s=n.error;e||=!s;try{s?.(t)}catch(r){Sn(r)}}this.observers.clear(),this.eventListeners.clear(),e&&Sn(t)}_error(t){this._stopProcedure(),this._reportError(t),this._parent&&this.system._relay(this,this._parent,Xf(this.id,t))}_stopProcedure(){return this._processingStatus!==Ve.Running?this:(this.system.scheduler.cancelAll(this),this.mailbox.clear(),this.mailbox=new Rr(this._process.bind(this)),this._processingStatus=Ve.Stopped,this.system._unregister(this),this)}_send(t){this._processingStatus!==Ve.Stopped&&this.mailbox.enqueue(t)}send(t){this.system._relay(void 0,this,t)}attachDevTools(){let{devTools:t}=this.options;t&&(typeof t=="function"?t:nh)(this)}toJSON(){return{xstate$$type:Lr,id:this.id}}getPersistedSnapshot(t){return this.logic.getPersistedSnapshot(this._snapshot,t)}[qf](){return this}getSnapshot(){return this._snapshot}};function ti(i,...[t]){return new Xa(i,t)}function Kf(i,t,e,n,{sendId:s}){let r=typeof s=="function"?s(e,n):s;return[t,{sendId:r},void 0]}function jf(i,t){i.defer(()=>{i.system.scheduler.cancel(i.self,t.sendId)})}function fh(i){function t(e,n){}return t.type="xstate.cancel",t.sendId=i,t.resolve=Kf,t.execute=jf,t}function Qf(i,t,e,n,{id:s,systemId:r,src:o,input:a,syncSnapshot:l}){let h=typeof o=="string"?Us(t.machine,o):o,f=typeof s=="function"?s(e):s,c,d;return h&&(d=typeof a=="function"?a({context:t.context,event:e.event,self:i.self}):a,c=ti(h,{id:f,src:o,parent:i.self,syncSnapshot:l,systemId:r,input:d})),[wn(t,{children:{...t.children,[f]:c}}),{id:s,systemId:r,actorRef:c,src:o,input:d},void 0]}function tp(i,{actorRef:t}){t&&i.defer(()=>{t._processingStatus!==Ve.Stopped&&t.start()})}function ph(...[i,{id:t,systemId:e,input:n,syncSnapshot:s=!1}={}]){function r(o,a){}return r.type="xstate.spawnChild",r.id=t,r.systemId=e,r.src=i,r.input=n,r.syncSnapshot=s,r.resolve=Qf,r.execute=tp,r}function ep(i,t,e,n,{actorRef:s}){let r=typeof s=="function"?s(e,n):s,o=typeof r=="string"?t.children[r]:r,a=t.children;return o&&(a={...a},delete a[o.id]),[wn(t,{children:a}),o,void 0]}function mh(i,t){let e=t.getSnapshot();if(e&&"children"in e)for(let n of Object.values(e.children))mh(i,n);i.system._unregister(t)}function np(i,t){if(t){if(mh(i,t),t._processingStatus!==Ve.Running){i.stopChild(t);return}i.defer(()=>{i.stopChild(t)})}}function Qa(i){function t(e,n){}return t.type="xstate.stopChild",t.actorRef=i,t.resolve=ep,t.execute=np,t}function ip(i,{context:t,event:e},{guards:n}){return n.every(s=>Fs(s,t,e,i))}function sp(i){function t(e,n){return!1}return t.check=ip,t.guards=i,t}function Fs(i,t,e,n){let{machine:s}=n,r=typeof i=="function",o=r?i:s.implementations.guards[typeof i=="string"?i:i.type];if(!r&&!o)throw new Error(`Guard '${typeof i=="string"?i:i.type}' is not implemented.'.`);if(typeof o!="function")return Fs(o,t,e,n);let a={context:t,event:e},l=r||typeof i=="string"?void 0:"params"in i?typeof i.params=="function"?i.params({context:t,event:e}):i.params:void 0;return"check"in o?o.check(n,a,o):o(a,l)}function Dr(i){return i.type==="atomic"||i.type==="final"}function qi(i){return Object.values(i.states).filter(t=>t.type!=="history")}function $i(i,t){let e=[];if(t===i)return e;let n=i.parent;for(;n&&n!==t;)e.push(n),n=n.parent;return e}function Ns(i){let t=new Set(i),e=_h(t);for(let n of t)if(n.type==="compound"&&(!e.get(n)||!e.get(n).length))rh(n).forEach(s=>t.add(s));else if(n.type==="parallel"){for(let s of qi(n))if(s.type!=="history"&&!t.has(s)){let r=rh(s);for(let o of r)t.add(o)}}for(let n of t){let s=n.parent;for(;s;)t.add(s),s=s.parent}return t}function gh(i,t){let e=t.get(i);if(!e)return{};if(i.type==="compound"){let s=e[0];if(s){if(Dr(s))return s.key}else return{}}let n={};for(let s of e)n[s.key]=gh(s,t);return n}function _h(i){let t=new Map;for(let e of i)t.has(e)||t.set(e,[]),e.parent&&(t.has(e.parent)||t.set(e.parent,[]),t.get(e.parent).push(e));return t}function xh(i,t){let e=Ns(t);return gh(i,_h(e))}function Ur(i,t){return t.type==="compound"?qi(t).some(e=>e.type==="final"&&i.has(e)):t.type==="parallel"?qi(t).every(e=>Ur(i,e)):t.type==="final"}var Os=i=>i[0]===Vf;function yh(i,t){let e=i.transitions.get(t),n=[...i.transitions.keys()].filter(s=>s!==t&&dh(t,s)).sort((s,r)=>r.length-s.length).flatMap(s=>i.transitions.get(s));return e?[...e,...n]:n}function vh(i){let t=i.config.after;if(!t)return[];let e=s=>{let r=Gf(s,i.id),o=r.type;return i.entry.push(Dh(r,{id:o,delay:s})),i.exit.push(fh(o)),o};return Object.keys(t).flatMap(s=>{let r=t[s],o=typeof r=="string"?{target:r}:r,a=Number.isNaN(+s)?s:+s,l=e(a);return Tn(o).map(h=>({...h,event:l,delay:a}))}).map(s=>{let{delay:r}=s;return{...Ln(i,s.event,s),delay:r}})}function Ln(i,t,e){let n=uh(e.target),s=e.reenter??!1,r=rp(i,n),o={...e,actions:Tn(e.actions),guard:e.guard,target:r,source:i,reenter:s,eventType:t,toJSON:()=>({...o,source:`#${i.id}`,target:r?r.map(a=>`#${a.id}`):void 0})};return o}function Mh(i){let t=new Map;if(i.config.on)for(let e of Object.keys(i.config.on)){if(e===Za)throw new Error('Null events ("") cannot be specified as a transition key. Use `always: { ... }` instead.');let n=i.config.on[e];t.set(e,xi(n).map(s=>Ln(i,e,s)))}if(i.config.onDone){let e=`xstate.done.state.${i.id}`;t.set(e,xi(i.config.onDone).map(n=>Ln(i,e,n)))}for(let e of i.invoke){if(e.onDone){let n=`xstate.done.actor.${e.id}`;t.set(n,xi(e.onDone).map(s=>Ln(i,n,s)))}if(e.onError){let n=`xstate.error.actor.${e.id}`;t.set(n,xi(e.onError).map(s=>Ln(i,n,s)))}if(e.onSnapshot){let n=`xstate.snapshot.${e.id}`;t.set(n,xi(e.onSnapshot).map(s=>Ln(i,n,s)))}}for(let e of i.after){let n=t.get(e.eventType);n||(n=[],t.set(e.eventType,n)),n.push(e)}return t}function bh(i){let t=[],e=n=>{Object.values(n).forEach(s=>{if(s.config.route&&s.config.id){let r=s.config.id,o=s.config.route.guard,a=({event:h})=>h.to===`#${r}`,l={...s.config.route,guard:o?sp([a,o]):a,target:`#${r}`};t.push(Ln(i,"xstate.route",l))}s.states&&e(s.states)})};e(i.states),t.length>0&&i.transitions.set("xstate.route",t)}function Sh(i,t){let e=typeof t=="string"?i.states[t]:t?i.states[t.target]:void 0;if(!e&&t)throw new Error(`Initial state node "${t}" not found on parent state node #${i.id}`);let n={source:i,actions:!t||typeof t=="string"?[]:Tn(t.actions),eventType:null,reenter:!1,target:e?[e]:[],meta:typeof t=="object"?t.meta:void 0,description:typeof t=="object"?t.description:void 0,toJSON:()=>({...n,source:`#${i.id}`,target:e?[`#${e.id}`]:[]})};return n}function rp(i,t){if(t!==void 0)return t.map(e=>{if(typeof e!="string")return e;if(Os(e))return i.machine.getStateNodeById(e);let n=e[0]===$a;if(n&&!i.parent)return Ds(i,e.slice(1));let s=n?i.key+e:e;if(i.parent)try{return Ds(i.parent,s)}catch(r){throw new Error(`Invalid transition definition for state node '${i.id}':
${r.message}`)}else throw new Error(`Invalid target: "${e}" is not a valid target from the root node. Did you mean ".${e}"?`)})}function wh(i){let t=uh(i.config.target);return t?{target:t.map(e=>typeof e=="string"?Ds(i.parent,e):e)}:i.parent.type==="parallel"?{target:[i.parent]}:i.parent.initial}function yi(i){return i.type==="history"}function rh(i){let t=Th(i);for(let e of t)for(let n of $i(e,i))t.add(n);return t}function Th(i){let t=new Set;function e(n){if(!t.has(n)){if(t.add(n),n.type==="compound")e(n.initial.target[0]);else if(n.type==="parallel")for(let s of qi(n))e(s)}}return e(i),t}function Yi(i,t){if(Os(t))return i.machine.getStateNodeById(t);if(!i.states)throw new Error(`Unable to retrieve child state '${t}' from '${i.id}'; no child states exist.`);let e=i.states[t];if(!e)throw new Error(`Child state '${t}' does not exist on '${i.id}'`);return e}function Ds(i,t){if(typeof t=="string"&&Os(t))try{return i.machine.getStateNodeById(t)}catch{}let e=Pr(t).slice(),n=i;for(;e.length;){let s=e.shift();if(!s.length)break;n=Yi(n,s)}return n}function Bs(i,t){if(typeof t=="string"){let s=i.states[t];if(!s)throw new Error(`State '${t}' does not exist on '${i.id}'`);return[i,s]}let e=Object.keys(t),n=e.map(s=>Yi(i,s)).filter(Boolean);return[i.machine.root,i].concat(n,e.reduce((s,r)=>{let o=Yi(i,r);if(!o)return s;let a=Bs(o,t[r]);return s.concat(a)},[]))}function op(i,t,e,n){let r=Yi(i,t).next(e,n);return!r||!r.length?i.next(e,n):r}function ap(i,t,e,n){let s=Object.keys(t),r=Yi(i,s[0]),o=Fr(r,t[s[0]],e,n);return!o||!o.length?i.next(e,n):o}function lp(i,t,e,n){let s=[];for(let r of Object.keys(t)){let o=t[r];if(!o)continue;let a=Yi(i,r),l=Fr(a,o,e,n);l&&s.push(...l)}return s.length?s:i.next(e,n)}function Fr(i,t,e,n){return typeof t=="string"?op(i,t,e,n):Object.keys(t).length===1?ap(i,t,e,n):lp(i,t,e,n)}function cp(i){return Object.keys(i.states).map(t=>i.states[t]).filter(t=>t.type==="history")}function Qn(i,t){let e=i;for(;e.parent&&e.parent!==t;)e=e.parent;return e.parent===t}function hp(i,t){let e=new Set(i),n=new Set(t);for(let s of e)if(n.has(s))return!0;for(let s of n)if(e.has(s))return!0;return!1}function Eh(i,t,e){let n=new Set;for(let s of i){let r=!1,o=new Set;for(let a of n)if(hp(qa([s],t,e),qa([a],t,e)))if(Qn(s.source,a.source))o.add(a);else{r=!0;break}if(!r){for(let a of o)n.delete(a);n.add(s)}}return Array.from(n)}function up(i){let[t,...e]=i;for(let n of $i(t,void 0))if(e.every(s=>Qn(s,n)))return n}function tl(i,t){if(!i.target)return[];let e=new Set;for(let n of i.target)if(yi(n))if(t[n.id])for(let s of t[n.id])e.add(s);else for(let s of tl(wh(n),t))e.add(s);else e.add(n);return[...e]}function Ah(i,t){let e=tl(i,t);if(!e)return;if(!i.reenter&&e.every(s=>s===i.source||Qn(s,i.source)))return i.source;let n=up(e.concat(i.source));if(n)return n;if(!i.reenter)return i.source.machine.root}function qa(i,t,e){let n=new Set;for(let s of i)if(s.target?.length){let r=Ah(s,e);s.reenter&&s.source===r&&n.add(r);for(let o of t)Qn(o,r)&&n.add(o)}return[...n]}function dp(i,t){if(i.length!==t.size)return!1;for(let e of i)if(!t.has(e))return!1;return!0}function el(i,t,e,n,s){return Ya([{target:[...Th(i)],source:i,reenter:!0,actions:[],eventType:null,toJSON:null}],t,e,n,!0,s)}function Ya(i,t,e,n,s,r){let o=[];if(!i.length)return[t,o];let a=e.actionExecutor;e.actionExecutor=l=>{o.push(l),a(l)};try{let l=new Set(t._nodes),h=t.historyValue,f=Eh(i,l,h),c=t;s||([c,h]=gp(c,n,e,f,l,h,r,e.actionExecutor)),c=vi(c,n,e,f.flatMap(u=>u.actions),r,void 0),c=pp(c,n,e,f,l,r,h,s);let d=[...l];c.status==="done"&&(c=vi(c,n,e,d.sort((u,p)=>p.order-u.order).flatMap(u=>u.exit),r,void 0));try{return h===t.historyValue&&dp(t._nodes,l)?[c,o]:[wn(c,{_nodes:d,historyValue:h}),o]}catch(u){throw u}}finally{e.actionExecutor=a}}function fp(i,t,e,n,s){if(n.output===void 0)return;let r=Ga(s.id,s.output!==void 0&&s.parent?Wa(s.output,i.context,t,e.self):void 0);return Wa(n.output,i.context,r,e.self)}function pp(i,t,e,n,s,r,o,a){let l=i,h=new Set,f=new Set;mp(n,o,f,h),a&&f.add(i.machine.root);let c=new Set;for(let d of[...h].sort((u,p)=>u.order-p.order)){s.add(d);let u=[];u.push(...d.entry);for(let p of d.invoke)u.push(ph(p.src,{...p,syncSnapshot:!!p.onSnapshot}));if(f.has(d)){let p=d.initial.actions;u.push(...p)}if(l=vi(l,t,e,u,r,d.invoke.map(p=>p.id)),d.type==="final"){let p=d.parent,_=p?.type==="parallel"?p:p?.parent,g=_||d;for(p?.type==="compound"&&r.push(Ga(p.id,d.output!==void 0?Wa(d.output,l.context,t,e.self):void 0));_?.type==="parallel"&&!c.has(_)&&Ur(s,_);)c.add(_),r.push(Ga(_.id)),g=_,_=_.parent;if(_)continue;l=wn(l,{status:"done",output:fp(l,t,e,l.machine.root,g)})}}return l}function mp(i,t,e,n){for(let s of i){let r=Ah(s,t);for(let a of s.target||[])!yi(a)&&(s.source!==a||s.source!==r||s.reenter)&&(n.add(a),e.add(a)),Xi(a,t,e,n);let o=tl(s,t);for(let a of o){let l=$i(a,r);r?.type==="parallel"&&l.push(r),Ch(n,t,e,l,!s.source.parent&&s.reenter?void 0:r)}}}function Xi(i,t,e,n){if(yi(i))if(t[i.id]){let s=t[i.id];for(let r of s)n.add(r),Xi(r,t,e,n);for(let r of s)za(r,i.parent,n,t,e)}else{let s=wh(i);for(let r of s.target)n.add(r),s===i.parent?.initial&&e.add(i.parent),Xi(r,t,e,n);for(let r of s.target)za(r,i.parent,n,t,e)}else if(i.type==="compound"){let[s]=i.initial.target;yi(s)||(n.add(s),e.add(s)),Xi(s,t,e,n),za(s,i,n,t,e)}else if(i.type==="parallel")for(let s of qi(i).filter(r=>!yi(r)))[...n].some(r=>Qn(r,s))||(yi(s)||(n.add(s),e.add(s)),Xi(s,t,e,n))}function Ch(i,t,e,n,s){for(let r of n)if((!s||Qn(r,s))&&i.add(r),r.type==="parallel")for(let o of qi(r).filter(a=>!yi(a)))[...i].some(a=>Qn(a,o))||(i.add(o),Xi(o,t,e,i))}function za(i,t,e,n,s){Ch(e,n,s,$i(i,t))}function gp(i,t,e,n,s,r,o,a){let l=i,h=qa(n,s,r);h.sort((c,d)=>d.order-c.order);let f;for(let c of h)for(let d of cp(c)){let u;d.history==="deep"?u=p=>Dr(p)&&Qn(p,c):u=p=>p.parent===c,f??={...r},f[d.id]=Array.from(s).filter(u)}for(let c of h)l=vi(l,t,e,[...c.exit,...c.invoke.map(d=>Qa(d.id))],o,void 0),s.delete(c);return[l,f||r]}function _p(i,t){return i.implementations.actions[t]}function Rh(i,t,e,n,s,r){let{machine:o}=i,a=i;for(let l of n){let h=typeof l=="function",f=h?l:_p(o,typeof l=="string"?l:l.type),c={context:a.context,event:t,self:e.self,system:e.system},d=h||typeof l=="string"?void 0:"params"in l?typeof l.params=="function"?l.params({context:a.context,event:t}):l.params:void 0;if(!f||!("resolve"in f)){e.actionExecutor({type:typeof l=="string"?l:typeof l=="object"?l.type:l.name||"(anonymous)",info:c,params:d,exec:f});continue}let u=f,[p,_,g]=u.resolve(e,a,c,d,f,s);a=p,"retryResolve"in u&&r?.push([u,_]),"execute"in u&&e.actionExecutor({type:u.type,info:c,params:_,exec:u.execute.bind(null,e,_)}),g&&(a=Rh(a,t,e,g,s,r))}return a}function vi(i,t,e,n,s,r){let o=r?[]:void 0,a=Rh(i,t,e,n,{internalQueue:s,deferredActorIds:r},o);return o?.forEach(([l,h])=>{l.retryResolve(e,a,h)}),a}function ks(i,t,e,n){let s=i,r=[];function o(c,d,u){e.system._sendInspectionEvent({type:"@xstate.microstep",actorRef:e.self,event:d,snapshot:c[0],_transitions:u}),r.push(c)}if(t.type===Ha)return s=wn(Va(s,t,e),{status:"stopped"}),o([s,[]],t,[]),{snapshot:s,microsteps:r};let a=t;if(a.type!==ah){let c=a,d=$f(c),u=oh(c,s);if(d&&!u.length)return s=wn(Va(s,c,e),{status:"error",error:c.error}),o([s,[]],c,[]),{snapshot:s,microsteps:r};let p=Ya(u,i,e,a,!1,n);s=p[0],o(p,c,u)}let l=!0,h=i.machine.options?.maxIterations??1/0,f=0;for(;s.status==="active";){if(f++,f>h)throw new Error(`Infinite loop detected: the machine has processed more than ${h} microsteps without reaching a stable state. This usually happens when there's a cycle of transitions (e.g., eventless transitions or raised events causing state A -> B -> C -> A).`);let c=l?xp(s,a):[],d=c.length?s:void 0;if(!c.length){if(!n.length)break;a=n.shift(),c=oh(a,s)}let u=Ya(c,s,e,a,!1,n);s=u[0],l=s!==d,o(u,a,c)}return s.status!=="active"&&Va(s,a,e),{snapshot:s,microsteps:r}}function Va(i,t,e){return vi(i,t,e,Object.values(i.children).map(n=>Qa(n)),[],void 0)}function oh(i,t){return t.machine.getTransitionData(t,i)}function xp(i,t){let e=new Set,n=i._nodes.filter(Dr);for(let s of n)t:for(let r of[s].concat($i(s,void 0)))if(r.always){for(let o of r.always)if(o.guard===void 0||Fs(o.guard,i.context,t,i)){e.add(o);break t}}return Eh(Array.from(e),new Set(i._nodes),i.historyValue)}function Ih(i,t){let e=Ns(Bs(i,t));return xh(i,[...e])}function yp(i){return!!i&&typeof i=="object"&&"machine"in i&&"value"in i}var vp=function(t){return lh(t,this.value)},Mp=function(t){return this.tags.has(t)},bp=function(t){let e=this.machine.getTransitionData(this,t);return!!e?.length&&e.some(n=>n.target!==void 0||n.actions.length)},Sp=function(){let{_nodes:t,tags:e,machine:n,getMeta:s,toJSON:r,can:o,hasTag:a,matches:l,...h}=this;return{...h,tags:Array.from(e)}},wp=function(){return this._nodes.reduce((t,e)=>(e.meta!==void 0&&(t[e.id]=e.meta),t),{})};function Zi(i,t){return{status:i.status,output:i.output,error:i.error,machine:t,context:i.context,_nodes:i._nodes,value:xh(t.root,i._nodes),tags:new Set(i._nodes.flatMap(e=>e.tags)),children:i.children,historyValue:i.historyValue||{},matches:vp,hasTag:Mp,can:bp,getMeta:wp,toJSON:Sp}}function wn(i,t={}){return Zi({...i,...t},i.machine)}function Tp(i){if(typeof i!="object"||i===null)return{};let t={};for(let e in i){let n=i[e];Array.isArray(n)&&(t[e]=n.map(s=>({id:s.id})))}return t}function Ph(i,t){let{_nodes:e,tags:n,machine:s,children:r,context:o,can:a,hasTag:l,matches:h,getMeta:f,toJSON:c,...d}=i,u={};for(let _ in r){let g=r[_];u[_]={snapshot:g.getPersistedSnapshot(t),src:g.src,systemId:g.systemId,syncSnapshot:g._syncSnapshot}}return{...d,context:Lh(o),children:u,historyValue:Tp(d.historyValue)}}function Lh(i){let t;for(let e in i){let n=i[e];if(n&&typeof n=="object")if("sessionId"in n&&"send"in n&&"ref"in n)t??=Array.isArray(i)?i.slice():{...i},t[e]={xstate$$type:Lr,id:n.id};else{let s=Lh(n);s!==n&&(t??=Array.isArray(i)?i.slice():{...i},t[e]=s)}}return t??i}function Ep(i,t,e,n,{event:s,id:r,delay:o},{internalQueue:a}){let l=t.machine.implementations.delays;if(typeof s=="string")throw new Error(`Only event objects may be used with raise; use raise({ type: "${s}" }) instead`);let h=typeof s=="function"?s(e,n):s,f;if(typeof o=="string"){let c=l&&l[o];f=typeof c=="function"?c(e,n):c}else f=typeof o=="function"?o(e,n):o;return typeof f!="number"&&a.push(h),[t,{event:h,id:r,delay:f},void 0]}function Ap(i,t){let{event:e,delay:n,id:s}=t;if(typeof n=="number"){i.defer(()=>{let r=i.self;i.system.scheduler.schedule(r,r,e,n,s)});return}}function Dh(i,t){function e(n,s){}return e.type="xstate.raise",e.event=i,e.id=t?.id,e.delay=t?.delay,e.resolve=Ep,e.execute=Ap,e}function Cp(i,{machine:t,context:e},n,s){let r=(o,a)=>{if(typeof o=="string"){let l=Us(t,o);if(!l)throw new Error(`Actor logic '${o}' not implemented in machine '${t.id}'`);let h=ti(l,{id:a?.id,parent:i.self,syncSnapshot:a?.syncSnapshot,input:typeof a?.input=="function"?a.input({context:e,event:n,self:i.self}):a?.input,src:o,systemId:a?.systemId});return s[h.id]=h,h}else return ti(o,{id:a?.id,parent:i.self,syncSnapshot:a?.syncSnapshot,input:a?.input,src:o,systemId:a?.systemId})};return(o,a)=>{let l=r(o,a);return s[l.id]=l,i.defer(()=>{l._processingStatus!==Ve.Stopped&&l.start()}),l}}function Rp(i,t,e,n,{assignment:s}){if(!t.context)throw new Error("Cannot assign to undefined `context`. Ensure that `context` is defined in the machine config.");let r={},o={context:t.context,event:e.event,spawn:Cp(i,t,e.event,r),self:i.self,system:i.system},a={};if(typeof s=="function")a=s(o,n);else for(let h of Object.keys(s)){let f=s[h];a[h]=typeof f=="function"?f(o,n):f}let l=Object.assign({},t.context,a);return[wn(t,{context:l,children:Object.keys(r).length?{...t.children,...r}:t.children}),void 0,void 0]}function Uh(i){function t(e,n){}return t.type="xstate.assign",t.assignment=i,t.resolve=Rp,t}var Fh=new WeakMap;function Ji(i,t,e){let n=Fh.get(i);return n?t in n||(n[t]=e()):(n={[t]:e()},Fh.set(i,n)),n[t]}var Ip={},zs=i=>typeof i=="string"?{type:i}:typeof i=="function"?"resolve"in i?{type:i.type}:{type:i.name}:i,Nr=class i{constructor(t,e){if(this.config=t,this.key=void 0,this.id=void 0,this.type=void 0,this.path=void 0,this.states=void 0,this.history=void 0,this.entry=void 0,this.exit=void 0,this.parent=void 0,this.machine=void 0,this.meta=void 0,this.output=void 0,this.order=-1,this.description=void 0,this.tags=[],this.transitions=void 0,this.always=void 0,this.parent=e._parent,this.key=e._key,this.machine=e._machine,this.path=this.parent?this.parent.path.concat(this.key):[],this.id=this.config.id||[this.machine.id,...this.path].join($a),this.type=this.config.type||(this.config.states&&Object.keys(this.config.states).length?"compound":this.config.history?"history":"atomic"),this.description=this.config.description,this.order=this.machine.idMap.size,this.machine.idMap.set(this.id,this),this.states=this.config.states?Ja(this.config.states,(n,s)=>new i(n,{_parent:this,_key:s,_machine:this.machine})):Ip,this.type==="compound"&&!this.config.initial)throw new Error(`No initial state specified for compound state node "#${this.id}". Try adding { initial: "${Object.keys(this.states)[0]}" } to the state config.`);this.history=this.config.history===!0?"shallow":this.config.history||!1,this.entry=Tn(this.config.entry).slice(),this.exit=Tn(this.config.exit).slice(),this.meta=this.config.meta,this.output=this.type==="final"||!this.parent?this.config.output:void 0,this.tags=Tn(t.tags).slice()}_initialize(){this.transitions=Mh(this),this.config.always&&(this.always=xi(this.config.always).map(t=>Ln(this,Za,t))),Object.keys(this.states).forEach(t=>{this.states[t]._initialize()})}get definition(){return{id:this.id,key:this.key,version:this.machine.version,type:this.type,initial:this.initial?{target:this.initial.target,source:this,actions:this.initial.actions.map(zs),eventType:null,reenter:!1,meta:this.initial.meta,description:this.initial.description,toJSON:()=>({target:this.initial.target.map(t=>`#${t.id}`),source:`#${this.id}`,actions:this.initial.actions.map(zs),eventType:null,meta:this.initial.meta,description:this.initial.description})}:void 0,history:this.history,states:Ja(this.states,t=>t.definition),on:this.on,transitions:[...this.transitions.values()].flat().map(t=>({...t,actions:t.actions.map(zs)})),entry:this.entry.map(zs),exit:this.exit.map(zs),meta:this.meta,order:this.order||-1,output:this.output,invoke:this.invoke,description:this.description,tags:this.tags}}toJSON(){return this.definition}get invoke(){return Ji(this,"invoke",()=>Tn(this.config.invoke).map((t,e)=>{let{src:n,systemId:s}=t,r=t.id??Ka(this.id,e),o=typeof n=="string"?n:`xstate.invoke.${Ka(this.id,e)}`;return{...t,src:o,id:r,systemId:s,toJSON(){let{onDone:a,onError:l,...h}=t;return{...h,type:"xstate.invoke",src:o,id:r}}}}))}get on(){return Ji(this,"on",()=>[...this.transitions].flatMap(([e,n])=>n.map(s=>[e,s])).reduce((e,[n,s])=>(e[n]=e[n]||[],e[n].push(s),e),{}))}get after(){return Ji(this,"delayedTransitions",()=>vh(this))}get initial(){return Ji(this,"initial",()=>Sh(this,this.config.initial))}next(t,e){let n=e.type,s=[],r,o=Ji(this,`candidates-${n}`,()=>yh(this,n));for(let a of o){let{guard:l}=a,h=t.context,f=!1;try{f=!l||Fs(l,h,e,t)}catch(c){let d=typeof l=="string"?l:typeof l=="object"?l.type:void 0;throw new Error(`Unable to evaluate guard ${d?`'${d}' `:""}in transition for event '${n}' in state node '${this.id}':
${c.message}`)}if(f){s.push(...a.actions),r=a;break}}return r?[r]:void 0}get events(){return Ji(this,"events",()=>{let{states:t}=this,e=new Set(this.ownEvents);if(t)for(let n of Object.keys(t)){let s=t[n];if(s.states)for(let r of s.events)e.add(`${r}`)}return Array.from(e)})}get ownEvents(){let t=Object.keys(Object.fromEntries(this.transitions)),e=new Set(t.filter(n=>this.transitions.get(n).some(s=>!(!s.target&&!s.actions.length&&!s.reenter))));return Array.from(e)}},Pp="#",Or=class i{constructor(t,e){this.config=t,this.version=void 0,this.schemas=void 0,this.implementations=void 0,this.options=void 0,this.__xstatenode=!0,this.idMap=new Map,this.root=void 0,this.id=void 0,this.states=void 0,this.events=void 0,this.id=t.id||"(machine)",this.implementations={actors:e?.actors??{},actions:e?.actions??{},delays:e?.delays??{},guards:e?.guards??{}},this.version=this.config.version,this.schemas=this.config.schemas,this.options={maxIterations:1/0,...this.config.options},this.transition=this.transition.bind(this),this.getInitialSnapshot=this.getInitialSnapshot.bind(this),this.getPersistedSnapshot=this.getPersistedSnapshot.bind(this),this.restoreSnapshot=this.restoreSnapshot.bind(this),this.start=this.start.bind(this),this.root=new Nr(t,{_key:this.id,_machine:this}),this.root._initialize(),bh(this.root),this.states=this.root.states,this.events=this.root.events}provide(t){let{actions:e,guards:n,actors:s,delays:r}=this.implementations;return new i(this.config,{actions:{...e,...t.actions},guards:{...n,...t.guards},actors:{...s,...t.actors},delays:{...r,...t.delays}})}resolveState(t){let e=Ih(this.root,t.value),n=Ns(Bs(this.root,e));return Zi({_nodes:[...n],context:t.context||{},children:{},status:Ur(n,this.root)?"done":t.status||"active",output:t.output,error:t.error,historyValue:t.historyValue},this)}transition(t,e,n){return ks(t,e,n,[]).snapshot}microstep(t,e,n){return ks(t,e,n,[]).microsteps.map(([s])=>s)}getTransitionData(t,e){return Fr(this.root,t.value,t,e)||[]}_getPreInitialState(t,e,n){let{context:s}=this.config,r=Zi({context:typeof s!="function"&&s?s:{},_nodes:[this.root],children:{},status:"active"},this);return typeof s=="function"?vi(r,e,t,[Uh(({spawn:a,event:l,self:h})=>s({spawn:a,input:l.input,self:h}))],n,void 0):r}getInitialSnapshot(t,e){let n=Ir(e),s=[],r=Zi({context:typeof this.config.context!="function"&&this.config.context?this.config.context:{},_nodes:[this.root],children:{},status:"active"},this);try{r=this._getPreInitialState(t,n,s);let[o]=el(this.root,r,t,n,s),{snapshot:a}=ks(o,n,t,s);return a}catch(o){return wn(r,{status:"error",error:o})}}start(t){Object.values(t.children).forEach(e=>{e.getSnapshot().status==="active"&&e.start()})}getStateNodeById(t){let e=Pr(t),n=e.slice(1),s=Os(e[0])?e[0].slice(Pp.length):e[0],r=this.idMap.get(s);if(!r)throw new Error(`Child state node '#${s}' does not exist on machine '${this.id}'`);return Ds(r,n)}get definition(){return this.root.definition}toJSON(){return this.definition}getPersistedSnapshot(t,e){return Ph(t,e)}restoreSnapshot(t,e){let n={},s=t.children;Object.keys(s).forEach(c=>{let d=s[c],u=d.snapshot,p=d.src,_=typeof p=="string"?Us(this,p):p;if(!_)return;let g=ti(_,{id:c,parent:e.self,syncSnapshot:d.syncSnapshot,snapshot:u,src:p,systemId:d.systemId});n[c]=g});function r(c,d){if(d instanceof Nr)return d;try{return c.machine.getStateNodeById(d.id)}catch{}}function o(c,d){if(!d||typeof d!="object")return{};let u={};for(let p in d){let _=d[p];for(let g of _){let m=r(c,g);m&&(u[p]??=[],u[p].push(m))}}return u}let a=o(this.root,t.historyValue),l=Zi({...t,children:n,_nodes:Array.from(Ns(Bs(this.root,t.value))),historyValue:a},this),h=new Set;function f(c,d){if(!h.has(c)){h.add(c);for(let u in c){let p=c[u];if(p&&typeof p=="object"){if("xstate$$type"in p&&p.xstate$$type===Lr){c[u]=d[p.id];continue}f(p,d)}}}}return f(l.context,n),l}};function Nh(i,t){return new Or(i,t)}function Oh(i){let t=ti(i),e=ja(t,{clock:t.system._clock,logger:t.system._logger});return t.system=e,{self:t,defer:()=>{},id:"",logger:()=>{},sessionId:"",stopChild:()=>{},system:e,emit:()=>{},actionExecutor:()=>{}}}function Bh(i,t,e){let n=[],s=Oh(i);return s.actionExecutor=o=>{n.push(o)},[i.transition(t,e,s),n]}function kh(i,...[t]){let e=[],n=Oh(i);return n.actionExecutor=r=>{e.push(r)},[i.getInitialSnapshot(n,t),e]}var Br={LATE:"hold",FAST:"thin",GONE:"leaving",OFF:"leaving",PHOTO:"photo"},zh=Nh({id:"makeup",initial:"off",types:{},states:{off:{description:"No look, or no face",on:{FACE:"coming"}},coming:{description:"Fades in on the face",on:{...Br,IN:"on"}},on:{description:"All of the look, on the face",on:Br},hold:{description:"The face is read late: stays as it is, where the face is thought to be",on:{...Br,FACE:"coming"}},thin:{description:"The face moves too fast to follow: it fades away, so that none is seen beside the face",on:{...Br,FACE:"coming"}},leaving:{description:"Fades out",on:{FACE:"coming",OUT:"off",PHOTO:"photo"}},photo:{description:"Stands still for the photo; the kept photo is then made up by itself",on:{FACE:"coming",GONE:"leaving",OFF:"leaving"}}}}),[Lp]=kh(zh);function Vh(){let i=Lp,t=()=>i.value;return{at:t,send(e){return[i]=Bh(zh,i,{type:e}),t()}}}var kr=[["blush","contour","glow"],["skin","under","shadow"],["lips","liner","brows"],["teeth","eyes","catch"]],En={};kr.forEach((i,t)=>{i.forEach((e,n)=>{En[e]=[t,[0,0,0].map((s,r)=>r===n?255:0).join(",")]})});var Dp=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],Hh=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146],Gh=[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95],Up=[[0,1,2,3,4],[0,5,6,7,8],[9,10,11,12],[13,14,15,16],[0,17,18,19,20],[5,9,13,17]],Fp=[0,1,5,9,13,17],Np=[98,97,2,326,327,294,1,64],Wh=[{ear:234,iris:468,rim:469,over:[33,246,161,160,159,158,157,173,133],below:[33,7,163,144,145,153,154,155,133],crease:[130,247,30,29,27,28,56,190,243],high:[226,113,225,224,223,222,221,189,244],brow:[70,63,105,66,107,55,65,52,53,46],apple:50,outer:123,bone:[116,117,118],hollow:[177,147,187],jaw:[58,172,136,150],temple:[162,21,54],wing:[193,122,196,198],bag:[[226,31,228,229,230,231,232,233,244],[111,117,118,119,120,121,128]]},{ear:454,iris:473,rim:474,over:[263,466,388,387,386,385,384,398,362],below:[263,249,390,373,374,380,381,382,362],crease:[359,467,260,259,257,258,286,414,463],high:[446,342,445,444,443,442,441,413,464],brow:[300,293,334,296,336,285,295,282,283,276],apple:280,outer:352,bone:[345,346,347],hollow:[401,376,411],jaw:[288,397,365,379],temple:[389,251,284],wing:[417,351,419,420],bag:[[446,261,448,449,450,451,452,453,464],[340,346,347,348,349,350,357]]}],Op=(i,t,e)=>{let n=Math.min(1,Math.max(0,(i-t)/(e-t)));return n*n*(3-2*n)},Me=(i,t,e)=>[i[0]+(t[0]-i[0])*e,i[1]+(t[1]-i[1])*e],un=(i,t)=>Math.hypot(i[0]-t[0],i[1]-t[1]),zr=i=>Math.max(un(i[234],i[454]),.75*un(i[10],i[152]));function Ie(i,t,e){let n=t.length,s=r=>e?t[(r+n)%n]:t[Math.min(n-1,Math.max(0,r))];i.moveTo(...t[0]);for(let r=0;r<(e?n:n-1);r++){let[o,a,l,h]=[s(r-1),s(r),s(r+1),s(r+2)];i.bezierCurveTo(a[0]+(l[0]-o[0])/6,a[1]+(l[1]-o[1])/6,l[0]-(h[0]-a[0])/6,l[1]-(h[1]-a[1])/6,l[0],l[1])}e&&i.closePath()}var Bp=2e4;function nl(i,t,{left:e=0,top:n=0,scale:s=1,hands:r=[],wears:{wing:o=1,lash:a=1,smoke:l=0}={}}={}){let h=i.map((d,u)=>s[u]??s);for(let d of i)d.setTransform(1,0,0,1,0,0),d.globalCompositeOperation="source-over",d.shadowColor="transparent",d.fillStyle="#000",d.fillRect(0,0,d.canvas.width,d.canvas.height),d.lineCap=d.lineJoin="round";let f=(d,u,p,_,{line:g=0,how:m="lighter"}={})=>{if(u<=.004)return;let[b,v]=En[d],x=i[b],E=h[b],y=p*E*2,A=m==="lighter"?`rgba(${v},${Math.min(1,u)})`:`rgba(0,0,0,${Math.min(1,u)})`;x.save(),x.globalCompositeOperation=m;let P=y>1?Bp:0;P?(x.shadowColor=A,x.shadowBlur=y,x.shadowOffsetX=P,x.fillStyle=x.strokeStyle="#000"):x.fillStyle=x.strokeStyle=A,x.setTransform(E,0,0,E,-e*E-P,-n*E),x.beginPath(),_(x),g?(x.lineWidth=g,x.stroke()):x.fill("evenodd"),x.restore()},c=(d,u,p,_=0)=>{let[g]=En[d],m=i[g],b=h[g],v=En[d][1].split(",").map(x=>255-x).join(",");m.save(),m.globalCompositeOperation="multiply",m.fillStyle=m.strokeStyle=`rgb(${v})`,m.setTransform(b,0,0,b,-e*b,-n*b),m.beginPath(),p(m),_?(m.lineWidth=_,m.stroke()):m.fill(),m.restore()};for(let d of t){let u=zr(d),p=y=>d[y],_=y=>y.map(p),g=y=>A=>Ie(A,_(y),!0);if(u*Math.max(...h)<24)continue;let m=Me([0,0],[p(152)[0]-p(10)[0],p(152)[1]-p(10)[1]],1/Math.max(1,un(p(152),p(10)))),[b,v]=Wh.map(({ear:y})=>un(p(1),p(y))),x=[b,v].map(y=>Op(y/(b+v||1),.1,.28));f("skin",1,.02*u,g(Dp)),Wh.forEach((y,A)=>{let P=x[A],M=p(y.ear),S=un(p(y.over[0]),p(y.over[8])),I=un(p(y.over[4]),p(y.below[4]))/Math.max(1,S),k=Me(p(y.over[0]),p(y.over[8]),.5),z=_(y.over),B=_(y.below),U=_(y.crease),N=_(y.high),F=y.brow,D=Me(p(y.apple),p(y.outer),.35),J=Me(D,M,.42);f("blush",.95*P,.075*u,G=>{G.moveTo(...D),G.lineTo(...J)},{line:.1*u}),f("contour",.85*P,.04*u,G=>Ie(G,[Me(M,p(y.hollow[0]),.6),p(y.hollow[1]),Me(p(y.hollow[1]),p(y.hollow[2]),.75)],!1),{line:.05*u}),f("contour",.55*P,.045*u,G=>Ie(G,_(y.jaw),!1),{line:.05*u}),f("contour",.5*P,.05*u,G=>Ie(G,_(y.temple),!1),{line:.06*u}),f("contour",.4*P,.012*u,G=>Ie(G,_(y.wing),!1),{line:.014*u}),f("glow",.85*P,.03*u,G=>Ie(G,[Me(p(y.bone[0]),M,.1),Me(p(y.bone[0]),p(y.apple),.15),Me(p(y.bone[1]),p(y.apple),.3)],!1),{line:.05*u}),f("glow",.35*P,.014*u,G=>Ie(G,[Me(N[1],p(F[9]),.5),Me(N[3],p(F[7]),.5)],!1),{line:.016*u});let[q,mt]=y.bag.map(_);f("under",.9*P,.018*u,G=>{Ie(G,[...q,...mt.slice().reverse()],!0)}),f("shadow",.8,.012*u,G=>Ie(G,[...z,...U.map((lt,yt)=>Me(lt,N[yt],.7+.2*l)).reverse()],!0)),f("shadow",.5,.022*u,G=>Ie(G,[z[0],z[2],Me(U[2],N[2],.5),Me(U[0],N[0],.4)],!0)),f("shadow",.3+.45*l,(.008+.006*l)*u,G=>Ie(G,B.slice(0,5),!1),{line:(.012+.012*l)*u});let Tt=[z[0][0]-z[8][0],z[0][1]-z[8][1]].map(G=>G/Math.max(1,S)),Gt=[0,1].map(G=>z[0][G]+(Tt[G]*.2-m[G]*.12)*S*o),Xt=Math.max(0,o-1),Dt=z.map((G,lt)=>{let yt=1-lt/8,Lt=S*(.018+(.055+.05*Xt)*yt**1.3);return[G[0]-m[0]*Lt,G[1]-m[1]*Lt]});f("liner",.95,.0025*u,G=>{Ie(G,z,!1),kp(G,[...Dt].reverse()),G.lineTo(...Gt),G.closePath()}),f("liner",.35,.004*u,G=>Ie(G,B.slice(0,4),!1),{line:.006*u});for(let G=0;G<21;G++){let lt=G/20,yt=lt*7.4,Lt=Math.min(7,yt|0),bt=Me(z[Lt],z[Lt+1],yt-Lt),Bt=1-2*lt,zt=a*S*(.085+.085*Math.sin(Math.PI*Math.min(1,1.15-lt)))*(I<.12?.8:1),R=[0,1].map(Mt=>bt[Mt]+zt*(Tt[Mt]*(.75*Bt+.12)+m[Mt]*(I<.12?.55:-.85))),Ut=[0,1].map(Mt=>Me(bt,R,.5)[Mt]+zt*.2*(Tt[Mt]*(Bt>=0?1:-1)*.6+m[Mt]*.5));f("liner",.7,0,Mt=>{Mt.moveTo(...bt),Mt.quadraticCurveTo(...Ut,...R)},{line:Math.max(.7/h[En.liner[0]],.0036*u)})}if(f("brows",.95,.008*u,G=>Ie(G,_(F),!0)),I>.14){let G=bt=>Ie(bt,[...z,...B.slice(1,8).reverse()],!0),lt=[1,2,3].map(bt=>p(y.rim+bt)).concat([p(y.rim)]),yt=p(y.iris),Lt=lt.reduce((bt,Bt)=>bt+un(Bt,yt),0)/4;if(Lt>0&&un(yt,k)<S*.6){let bt=i[En.eyes[0]],Bt=h[En.eyes[0]];bt.save(),bt.setTransform(Bt,0,0,Bt,-e*Bt,-n*Bt),bt.beginPath(),G(bt),bt.clip(),bt.globalCompositeOperation="lighter",bt.fillStyle=`rgb(${En.eyes[1]})`,bt.beginPath(),G(bt),bt.fill(),bt.restore();let zt=i[En.catch[0]];zt.save(),zt.setTransform(Bt,0,0,Bt,-e*Bt,-n*Bt),zt.beginPath(),G(zt),zt.clip(),zt.globalCompositeOperation="lighter",zt.fillStyle=`rgba(${En.catch[1]},0.9)`,zt.beginPath(),zt.arc(yt[0]-.3*Lt,yt[1]-.36*Lt,.12*Lt,0,7),zt.fill(),zt.restore()}}for(let[G,lt]of[[[...y.over,...y.below.slice(1,8).reverse()],.03],[F,.02]])c("skin",0,g(G)),c("skin",0,g(G),lt*u)}),f("glow",.75,.011*u,y=>Ie(y,_([6,197,195,5]),!1),{line:.018*u}),f("glow",.55,.01*u,y=>{y.moveTo(...p(4)),y.lineTo(...Me(p(4),p(5),.2))},{line:.03*u}),f("glow",.4,.008*u,y=>Ie(y,[Me(p(37),p(167),.35),Me(p(0),p(164),.25),Me(p(267),p(393),.35)],!1),{line:.01*u}),f("glow",.35,.03*u,y=>{y.moveTo(...Me(p(151),p(108),.5)),y.lineTo(...Me(p(151),p(337),.5))},{line:.07*u}),f("glow",.3,.02*u,y=>{y.moveTo(...p(199)),y.lineTo(...Me(p(199),p(175),.3))},{line:.04*u});let E=un(p(13),p(14))/Math.max(1,un(p(78),p(308)));f("lips",1,.0035*u,y=>{Ie(y,_(Hh),!0),E>.02&&Ie(y,_(Gh),!0)}),E>.05&&f("teeth",1,.004*u,g(Gh));for(let y of[Hh,Np])c("skin",0,g(y)),c("skin",0,g(y),.015*u)}for(let d of r)for(let[u,p]of i.entries()){let _=h[u];p.save(),p.setTransform(_,0,0,_,-e*_,-n*_),p.fillStyle=p.strokeStyle="#000",p.lineWidth=.27*un(d[0],d[9]),p.beginPath();for(let g of Up)g.forEach((m,b)=>{p[b?"lineTo":"moveTo"](...d[m])});p.stroke(),p.beginPath();for(let g of Fp)p.lineTo(...d[g]);p.closePath(),p.fill(),p.restore()}}function kp(i,t){i.lineTo(...t[0]);for(let e=0;e<t.length-1;e++){let[n,s,r,o]=[t[Math.max(0,e-1)],t[e],t[e+1],t[Math.min(t.length-1,e+2)]];i.bezierCurveTo(s[0]+(r[0]-n[0])/6,s[1]+(r[1]-n[1])/6,r[0]-(o[0]-s[0])/6,r[1]-(o[1]-s[1])/6,r[0],r[1])}}var Vr={matte:{gloss:0,flat:.65},satin:{gloss:.4,flat:0},gloss:{gloss:1,flat:0}},il={color:"Color",classic:"Black and white",gold:"Gold room"},zp="2027-01-02",Vp="https://play.google.com/store/apps/details?id=",Vs="https://www.essence.eu/en-de/make-up-tips/most-viral-make-up-looks",Xh="https://www.newbeauty.com/view/most-popular-virtual-try-on-makeup-2020",on=(i,t,e,n,s)=>({shot:i,maker:t,app:e,link:Vp+n,date:zp,took:s}),Mi={nude:0,lipMix:.85,finish:"satin",blush:[1.06,.6,.62],blushMuch:.45,contour:.5,glow:.55,shadow:[.66,.5,.44],shadowMuch:.65,lid:null,liner:.92,line:[0,0,0],wing:.4,lash:1,smoke:0,brows:.45},Ki={redlips:{name:"Red lips",wears:{...Mi,lip:[.5,.012,.022],lipShade:.17,lipMix:.96,finish:"matte",blushMuch:.35,brows:.6},popular:{what:"Lipstick is the most used try-on in YouCam Makeup, 2020 and early 2021",link:Xh},from:[on("makeup-redlips-1","Perfect Corp.","Pretty Makeup","photo.photoeditor.snappycamera.prettymakeup","deep matte red, strong brows, quiet eyes"),on("makeup-redlips-2","Beauty Hut","Magic Beauty Makeup Camera","beautyhut.magic.beauty.makeup.camera","blue-red shade, long lashes")]},smoky:{name:"Smoky eyes",wears:{...Mi,lip:[.47,.115,.12],nude:.15,lipShade:.56,lipMix:.72,blushMuch:.3,contour:.8,shadow:[.17,.13,.13],shadowMuch:1.08,liner:.97,wing:1.2,lash:1.2,smoke:1,brows:.6},popular:{what:"YouCam's top eye look: pink and mauve smoky in 2020, gray and black smoky in early 2021",link:Xh},from:[on("makeup-smoky-1","Perfect Corp.","Pretty Makeup","photo.photoeditor.snappycamera.prettymakeup","dark liner round the eye, soft gray shadow, pink nude lips, bronzed cheeks")]},cateye:{name:"Cat eye",wears:{...Mi,lip:[.5,.025,.018],lipShade:.21,lipMix:.9,blushMuch:.35,contour:.35,shadow:[.85,.74,.68],shadowMuch:.5,liner:1,wing:2.3,lash:1.1},popular:{what:"Number 1 of 88 looks by searches and posts, February 2025",link:Vs},from:[on("makeup-cateye-1","Lyrebird Studio","Beauty Makeup Editor & Camera","com.lyrebirdstudio.beauty","long black wing, almost no shadow, warm red lips")]},glow:{name:"Glass skin and glow",wears:{...Mi,lip:[.44,.105,.115],nude:.15,lipShade:.45,lipMix:.75,finish:"gloss",blush:[1.1,.7,.6],blushMuch:.55,contour:.6,glow:1.9,shadow:[.85,.62,.48],lid:[1,.8,.6],liner:.7,line:[.02,.01,.006],wing:.2},popular:{what:"Number 3 of 88 looks by searches and posts, February 2025",link:Vs},from:[on("makeup-glow-1","Ticket to the Moon","Persona","com.tickettothemoon.persona","bright cheekbones, mauve nude lips"),on("makeup-glow-2","Wolf Kan","Beauty Camera Sweet Makeup App","com.beautyplus.makeupfilter.sweetcamera.photo","sun warmth, shine on the lids")]},natural:{name:"Natural makeup",wears:{...Mi,lip:[.5,.085,.09],nude:0,lipShade:.42,lipMix:.72,blush:[1.1,.62,.62],contour:.3,glow:.7,shadow:[.8,.64,.58],shadowMuch:.6,liner:.7,line:[.02,.01,.006],wing:.15,lash:.8,brows:.35},popular:{what:"Number 4 of 88 looks by searches and posts, February 2025",link:Vs},from:[on("makeup-natural-1","Lyrebird Studio","Beauty Makeup Editor & Camera","com.lyrebirdstudio.beauty","coral pink lips, open eyes, light lashes"),on("makeup-natural-2","Perfect365, Inc.","Perfect365","com.arcsoft.perfect365","fresh cheeks, soft lips")]},gloss:{name:"Glossy lips",wears:{...Mi,lip:[.45,.04,.085],lipShade:.21,lipMix:.9,finish:"gloss",blush:[1.08,.58,.66],blushMuch:.5,liner:.85,lash:1.1,wing:.3},popular:{what:"Number 12 of 88 looks by searches and posts, February 2025",link:Vs},from:[on("makeup-gloss-1","Phdpan","Perfect Beauty Makeup Camera","pdhpan.perfect.photo.editor.beauty.makeupcam.magiccamera","wet shine on rose lips"),on("makeup-gloss-2","Daily Aims","Face Beauty Makeup Camera","com.magicvfacemakeup.beauty.makeup.camera.selfie.photoeditor.dailyaims","berry pink shade")]},softglam:{name:"Soft glam",wears:{...Mi,lip:[.44,.09,.085],nude:.15,lipShade:.36,lipMix:.85,contour:.75,glow:.85,shadow:[.5,.33,.26],shadowMuch:.8,liner:.88,line:[.01,.005,.003],wing:.5,lash:1.1,brows:.55},popular:{what:"Number 14 of 88 looks by searches and posts, February 2025",link:Vs},from:[on("makeup-softglam-2","KUCO Apps","Makeup Camera & Selfie Editor","beauty.camera.makeup.filter","brown eyes, rose brick lips, shaped cheeks"),on("makeup-softglam-1","Perfect Mobile Corp.","YouCam Makeup","com.cyberlink.youcammakeup","even warmth, nude to rose lips")]}},sM=[...Object.keys(il),...Object.keys(Ki)];function Hs(i,t="color"){return il[t]?il[i]?{tone:i,wears:null}:Ki[i]?{tone:t,wears:Ki[i].wears}:null:null}var qh={light:{skin:.62,light:.34,tone:1,makeup:0},medium:{skin:.62,light:.34,tone:1,makeup:.85},strong:{skin:.75,light:.4,tone:1.15,makeup:1}};var Hp=[[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],[362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398],[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185],[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276],[98,97,2,326,327,294,1,64]];var dM=Hp.slice(0,2);var fM=Float32Array.from({length:256},(i,t)=>{let e=t/255;return e>.04045?((e+.055)/1.055)**2.4:e/12.92}),pM=Float32Array.from({length:4097},(i,t)=>{let e=t/4096;return e<=.0031308?12.92*e:1.055*e**(1/2.4)-.055});var Qi=6,Gp=1280,Wp=[.25,.25,.75,.75],Yh=[250,450],Xp=[50,280,205,425,101,330,151,108,337,9],qp=[0,17,37,267,84,314],Yp=[152,148,377,176,400,175,199,171,396,140,369],$p=`#version 300 es
in vec2 at; out vec2 uv; void main() { uv = at * 0.5 + 0.5; gl_Position = vec4(at.x, -at.y, 0., 1.); }`,Zp=`#version 300 es
precision highp float;
in vec2 uv; out vec4 result;
uniform sampler2D picture, one, two, three, four;
uniform vec2 size; uniform int count, style, taps; uniform float even, lift, tone, wears;
uniform vec4 face[${Qi}];  // middle x, y in pixels, width, how much is still shown
uniform vec4 brow[${Qi}]; // x, y, how much of a beard: the top of the forehead, over the outline the points give
uniform vec4 skin[${Qi}];  // shade, r/g, b/g, how bright the lips are
uniform vec3 lineColour, lipColour, blushGain, lidGain, shine; uniform vec4 parts; uniform vec4 more; // (lipShade, lipMix, gloss, blushMuch), (contour, glow, lidMuch, liner)
uniform float browMuch, nude, matte;
const vec3 Y = vec3(0.2126, 0.7152, 0.0722);
vec3 light(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 code(vec3 c) { c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - 0.055, step(0.0031308, c)); }
float shadeOf(vec2 p) { return log(dot(light(texture(picture, p).rgb), Y) + 0.004); }
void main() {
  vec3 c = light(texture(picture, uv).rgb);
  vec2 px = uv * size;
  int near = -1; float best = 1e9;
  for (int i = 0; i < count; i++) { float d = distance(px, face[i].xy) / face[i].z; if (d < best) { best = d; near = i; } }
  float lit = 0., bare = 0.;
  if (near >= 0 && best < 1.1) {
    vec4 f = face[near], s = skin[near]; float shown = f.w, own = s.x, wide = f.z;
    lit = shown * (1. - smoothstep(0.35, 0.95, best));
    vec3 a = texture(one, uv).rgb * shown, b = texture(two, uv).rgb * shown, d = texture(three, uv).rgb * shown, e = texture(four, uv).rgb * shown;
    bare = max(max(b.r, max(d.r, d.b)), max(max(e.r, e.g), shown * (1. - min(smoothstep(0.3, 0.45, best), smoothstep(0.2, 0.34, distance(px, brow[near].xy) / wide)))));
    float makeup = wears, soft = wears * (1. - 0.5 * brow[near].z), full = makeup * (2. - wears); // (as ./makeup.js does with whiskers)
    vec2 tint = (log((c.rb + 0.004) / (c.g + 0.004)) - log(s.yz)) / vec2(0.4, 0.55); lit *= max(bare, 0.2 + 0.8 * exp(-0.5 * dot(tint, tint))); // (the wall behind a head gets little of its light)
    float before = dot(c, Y), side = before / own;
    if (b.r > 0.01) {
      // Skin: toward the mean of what is like it round about, first the grain, then the blotches.
      float here = log(before + 0.004), sum = here, n = 1., far = 0., m = 0.;
      for (int i = 0; i < 24; i++) {
        if (i >= taps && i < 16) continue;
        float t = float(i) * 2.39996, r = wide * (i < 16 ? 0.018 * sqrt(float(i + 1) / float(taps)) : 0.05);
        vec2 p = uv + vec2(cos(t), sin(t)) * r / size; float v = shadeOf(p), w = exp(-pow((v - here) / 0.3, 2.));
        if (i < 16) { sum += v * w; n += w; } else { w *= texture(two, p).r; far += v * w; m += w; }
      }
      float like = b.r * smoothstep(-1.6, -0.7, here - log(own + 0.004));
      c *= exp(like * (even * (sum / n - here) + 0.45 * (m > 0.1 ? far / m - sum / n : 0.)));
    }
    float under = b.g * b.r * smoothstep(0.3, 0.6, side);
    c *= 1. + under * 0.8 * (clamp(0.95 / max(0.05, side), 1., 1.45) - 1.);
    c.r += 0.45 * under * (c.g * s.y - c.r); c.b += 0.45 * under * (c.g * s.z - c.b);
    c *= exp2((0.62 * a.b * more.y * (0.35 + 0.65 * smoothstep(0.55, 1.15, side)) - 1.1 * a.g * more.x) * soft) * (1. + a.r * soft * parts.w * (blushGain - 1.)) ;
    float lid = b.b * makeup * more.z;
    c *= 1. + lid * (lidGain - 1.);
    if (shine.r > 0.) c += lid * smoothstep(0.5, 1.3, side) * 0.4 * (shine * before * 1.5 - c);
    vec3 flesh = vec3(1.12 * s.y, 1., 0.95 * s.z), ink = mix(lipColour / dot(lipColour, Y), flesh / dot(flesh, Y), nude);
    float lip = d.r * full * parts.y, v = dot(c, Y); v -= matte * max(0., v - s.w); float deep = clamp(parts.x * own / s.w, 0.28, 0.95);
    c += lip * (ink * v * deep * (1. + parts.z * smoothstep(1.3, 2.4, v / s.w)) + 0.35 * parts.z * smoothstep(1.5, 2.8, v / s.w) * v - c);
    c *= 1. - d.b * soft * browMuch * (0.35 + 0.5 * (1. - smoothstep(0.35, 0.95, side)));
    float tooth = e.r * smoothstep(0.35, 0.75, side) * (1. - smoothstep(0.42, 0.75, log((c.r + 0.004) / (c.g + 0.004)) - max(0., log(s.y) - 0.45)));
    c = mix(c, vec3(1.01, 1., 0.97) * dot(c, Y) * (1. + 0.16 * tooth), 0.6 * tooth);
    c *= 1. + 0.22 * e.g * smoothstep(0.08, 0.3, before);
    c = mix(c, lineColour * own * 1.5, d.g * full * more.w);
    c = mix(c, vec3(0.85), e.b * 0.6);
  }
  float most = max(max(c.r, c.g), max(c.b, 1e-5)), gain = exp2(lift * lit);
  if (most * gain > 0.6) gain = max(1., (0.6 + 0.4 * (1. - exp(-(most * gain - 0.6) / 0.4))) / most);
  c *= gain;
  if (style == 0) {
    float s = dot(code(c), Y), k = s * (1. - 0.24 * min(1., tone) * (1. - lit) * exp(-pow(s / 0.14, 2.))) + 0.38 * tone * (1. - 0.7 * lit * smoothstep(0.78, 0.96, s)) * s * s * (1. - s);
    result = vec4(vec3(k), 1.); return;
  }
  float own = bare; // (bare: the faces with all that is on them)
  for (int i = 0; i < count; i++) { float p = log((c.r + 0.004) / (c.g + 0.004)) - log(skin[i].y), q = log((c.b + 0.004) / (c.g + 0.004)) - log(skin[i].z); float loose = 1. + 2.5 * (1. - smoothstep(0.7, 2., distance(px, face[i].xy) / face[i].z)); own = max(own, exp(-0.5 * (p * p / 0.0484 + q * q / 0.09) / loose)); }
  float s = code(vec3(dot(c, Y))).r, rest = 1. - own;
  vec3 k = code(c) * (s > 0.002 ? 1. - 0.2 * min(1., tone) * exp(-pow(s / 0.07, 2.)) + (0.08 + 0.08 * own) * tone * s * (1. - s) : 1.);
  float grey = dot(k, Y);
  if (style == 1) k = grey + (k - grey) * (1. + 0.14 * tone * rest);
  else { float w = smoothstep(0., 0.35, grey) * (1. - 0.5 * smoothstep(0.6, 1., grey)); k = mix(k, grey * vec3(1. + 0.2 * w, 1. + 0.01 * w, 1. - 0.42 * w), min(1., rest * 0.6 * tone)); }
  result = vec4(k, 1.);
}`,Jp=["classic","color","gold"],Kp=i=>i>.04045?((i+.055)/1.055)**2.4:i/12.92,ji=i=>i.sort((t,e)=>t-e)[i.length>>1],Gs=(i,t,e)=>{let n=Math.min(1,Math.max(0,(i-t)/(e-t)));return n*n*(3-2*n)};function $h(){let i=new OffscreenCanvas(2,2),t=i.getContext("webgl2",{alpha:!1,antialias:!1,desynchronized:!1,preserveDrawingBuffer:!0});if(!t)return null;let e=t.createProgram();for(let[d,u]of[[t.VERTEX_SHADER,$p],[t.FRAGMENT_SHADER,Zp]]){let p=t.createShader(d);if(t.shaderSource(p,u),t.compileShader(p),!t.getShaderParameter(p,t.COMPILE_STATUS))throw new Error(`the live look did not start: ${t.getShaderInfoLog(p)}`);t.attachShader(e,p)}t.linkProgram(e),t.useProgram(e),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let n=t.getAttribLocation(e,"at");t.enableVertexAttribArray(n),t.vertexAttribPointer(n,2,t.FLOAT,!1,0,0);let s=new Map,r=d=>(s.has(d)||s.set(d,t.getUniformLocation(e,d)),s.get(d));["picture","one","two","three","four"].forEach((d,u)=>{t.activeTexture(t.TEXTURE0+u),t.bindTexture(t.TEXTURE_2D,t.createTexture());for(let[p,_]of[[t.TEXTURE_MIN_FILTER,t.LINEAR],[t.TEXTURE_MAG_FILTER,t.LINEAR],[t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE],[t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE]])t.texParameteri(t.TEXTURE_2D,p,_);t.uniform1i(r(d),u)});let o=kr.map(()=>new OffscreenCanvas(2,2).getContext("2d")),a=new OffscreenCanvas(2,2).getContext("2d",{willReadFrequently:!0}),l=[],h=0,f=null,c=(d,u,p,_)=>{let m=Math.max(2,Math.round(192*_/p));(a.canvas.width!==192||a.canvas.height!==m)&&Object.assign(a.canvas,{width:192,height:m}),a.drawImage(d,0,0,192,m);let{data:b}=a.getImageData(0,0,192,m);l=u.map(({points:v})=>{let x=U=>U.map(N=>{let[F,D]=v[N],J=(Math.min(m-1,Math.max(0,Math.round(D*m)))*192+Math.min(191,Math.max(0,Math.round(F*192))))*4;return[0,1,2].map(q=>Kp(b[J+q]/255))}),E=([U,N,F])=>.2126*U+.7152*N+.0722*F,y=x(Xp),A=[ji(y.map(E))+.002,ji(y.map(([U,N])=>(U+.004)/(N+.004))),ji(y.map(([,U,N])=>(N+.004)/(U+.004))),ji(x(qp).map(E))+.002],P=([U,N])=>Math.log((U+.004)/(N+.004)),M=x(Yp),S=Math.log(A[1])-ji(M.map(P)),I=Math.log(A[0])-Math.log(ji(M.map(E))+.004);A.push(Math.max(Gs(S/Math.max(.3,Math.log(A[1])),.58,.75),Gs(I,2.2,3)*Gs(S,.05,.2)));let[k,z]=v[1],B=l.find(U=>Math.hypot(U.x-k,U.y-z)<.12);return{x:k,y:z,is:B?A.map((U,N)=>B.is[N]+.25*(U-B.is[N])):A}})};return{canvas:i,draw(d,{faces:u=[],hands:p=[],style:_="classic",tone:g="color",strength:m="medium",long:b=Gp,taps:v=16}={}){let x=qh[m],{tone:E,wears:y}=Hs(_,g)??{},A=y??Ki.natural.wears,P=d.videoWidth??d.width,M=d.videoHeight??d.height;if(!x||!E||!P)return!1;let S=Math.min(1,b/Math.max(P,M)),I=Math.round(P*S),k=Math.round(M*S),z=Wp;(i.width!==I||i.height!==k)&&(i.width=I,i.height=k,t.viewport(0,0,I,k),o.forEach((F,D)=>Object.assign(F.canvas,{width:Math.round(I*z[D]),height:Math.round(k*z[D])})));let B=u.filter(({points:F,age:D=0,shown:J=1-Gs(D,...Yh)})=>F?.length===478&&J>0).slice(0,Qi),U=B.map(({points:F})=>F.map(([D,J])=>[D*I,J*k]));B.length&&(l.length!==B.length||h++%8===0)&&c(d,B,I,k),t.activeTexture(t.TEXTURE0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,d),B.length&&(nl(o,U,{scale:z,wears:A,hands:p.map(F=>F.map(([D,J])=>[D*I,J*k]))}),o.forEach((F,D)=>{t.activeTexture(t.TEXTURE1+D),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,F.canvas)}));let N=F=>new Float32Array([...F.flat(),...new Array(4*Qi)].slice(0,4*Qi).map(D=>D??0));return t.uniform4fv(r("face"),N(U.map((F,D)=>[F[6][0],(F[10][1]+F[152][1])/2,zr(F),B[D].shown??1-Gs(B[D].age??0,...Yh)]))),t.uniform4fv(r("brow"),N(U.map((F,D)=>[F[10][0]+.1*(F[10][0]-F[152][0]),F[10][1]+.1*(F[10][1]-F[152][1]),l[D].is[4],0]))),t.uniform4fv(r("skin"),N(B.map((F,D)=>l[D].is.slice(0,4)))),t.uniform2f(r("size"),I,k),t.uniform1i(r("count"),B.length),t.uniform1i(r("taps"),v),t.uniform1i(r("style"),Jp.indexOf(E)),t.uniform1f(r("even"),x.skin),t.uniform1f(r("lift"),x.light*(E==="classic"?.78:1)),t.uniform1f(r("tone"),x.tone),t.uniform1f(r("wears"),y?x.makeup:0),t.uniform3fv(r("lineColour"),A.line),t.uniform3fv(r("lipColour"),A.lip),t.uniform3fv(r("blushGain"),A.blush),t.uniform3fv(r("lidGain"),A.shadow),t.uniform3fv(r("shine"),A.lid??[0,0,0]),t.uniform4f(r("parts"),A.lipShade,A.lipMix,Vr[A.finish].gloss,A.blushMuch),t.uniform1f(r("matte"),Vr[A.finish].flat),t.uniform4f(r("more"),A.contour,A.glow,A.shadowMuch,A.liner),t.uniform1f(r("browMuch"),A.brows),t.uniform1f(r("nude"),A.nude),t.drawArrays(t.TRIANGLES,0,3),f&&t.deleteSync(f),f=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0),t.flush(),!0},busy:()=>!!f&&t.getSyncParameter(f,t.SYNC_STATUS)===t.UNSIGNALED,close(){t.getExtension("WEBGL_lose_context")?.loseContext()}}}var jp=260,Qp=420,tm=2.6,em=1.6,nm=.12,im=.07,Zh=.03,sm=.07,Jh=12,rm={off:{much:0,ms:1},coming:{much:1,ms:220},on:{much:1,ms:220},hold:{much:null,ms:1},thin:{much:0,ms:70},leaving:{much:0,ms:180},photo:{much:1,ms:60}},Kh=[{long:1280,taps:16,every:0},{long:960,taps:12,every:0},{long:720,taps:8,every:0},{long:560,taps:5,every:50},{long:480,taps:4,every:90}],om=8,am=4,lm=22,ts=(i,t)=>Math.hypot(i[0]-t[0],i[1]-t[1]);function jh({level:i=0,live:t=$h(),clock:e=()=>performance.now(),follow:n=eh()}={}){if(t===null)return null;let s=null,r=null,o=[],a=-1/0,l=[],h=!1,f=(u,p,_)=>{let g=x=>{let[E,y]=u.points[x]??[0,0];return[E,y*p]};if(u.points.length!==478)return null;let m=g(1),b=Math.max(ts(g(234),g(454)),.75*ts(g(10),g(152)),1e-4);return{guest:o.filter(x=>!_.includes(x)&&ts(x.at,m)<1.5*b).sort((x,E)=>ts(x.at,m)-ts(E.at,m))[0]??{at:m,wide:b,when:-1/0,speed:0,read:-1/0,much:0,life:Vh()},nose:m,wide:b}},c=(u,p,_)=>{let[g,m]=u.points[1]??[0,0],b=u.points[234]??[0,0],v=u.points[454]??[0,0],x=Math.max(Math.abs(b[0]-v[0]),.75*p*Math.abs((u.points[10]?.[1]??0)-(u.points[152]?.[1]??0))),E=u.nose===void 0||x===0?null:n.gone(u.nose,x,_-u.age);if(u.nose===void 0||E===null)return{face:u,held:!1};let y=u.nose[0]+E[0]-g,A=u.nose[1]+E[1]-m,P=Math.hypot(y,A*p)/x,M=Math.min(1,Math.max(0,(P-Zh)/(sm-Zh)));return{face:M===0?u:{...u,points:u.points.map(([S,I])=>[S+M*y,I+M*A])},held:!0}},d=(u,p,_,{age:g,patience:m=g},b,v)=>{let x=b-u.when,E=!Number.isFinite(u.when),y=b-g,A=y-u.read;if(E||A>=Jh){let U=E?0:ts(u.at,p)/_/A*1e3;u.speed+=Math.min(1,A/80)*(U>u.speed?1:.5)*(U-u.speed),u.at=p,u.wide=_,u.read=y}(E||x>=Jh)&&(u.when=b);let P=u.life.at(),M=P==="thin",S=!v&&(u.speed>(M?em:tm)||u.speed*g/1e3>(M?im:nm)),I=s===null?u.life.send("OFF"):h?u.life.send("PHOTO"):m>Qp?u.life.send("GONE"):S?u.life.send("FAST"):m>jp?u.life.send("LATE"):P==="on"?P:u.life.send("FACE"),{much:k,ms:z}=rm[I],B=(E?0:Math.max(0,Math.min(x,100)))/z;k!==null&&(u.much=u.much<k?Math.min(k,u.much+B):Math.max(k,u.much-B)),I==="coming"&&u.much>=1&&u.life.send("IN"),I==="leaving"&&u.much<=0&&u.life.send("OUT")};return{pick(u){if(u!==null&&Hs(u.style,u.tone??"color")===null)throw new Error(`no such look: ${u.style}`);u!==null&&(r=u),s=u},on:()=>s!==null||o.some(({much:u})=>u>0),photo(u){h=u},draw(u,p,{faces:_,hands:g,now:m}){let{long:b,taps:v,every:x}=Kh[i]??{long:480,taps:4,every:90},E=t.busy(),y=e(),A=z=>{l=[...l,z].slice(-om),l.filter(Boolean).length>=am&&i<Kh.length-1&&(i++,l=[])};E&&A(!0);let[P,M]="videoWidth"in p?[p.videoWidth,p.videoHeight]:[p.width,p.height],S=s??r;if(P>0&&_.some(z=>z.nose!==void 0)&&n.see(p,m,P,M),E||m-a<x||S===null||P===0)return!1;let I=[],k=[];for(let z of _){let{face:B,held:U}=z.points.length===478?c(z,M/P,m):{face:z,held:!1},N=f(B,M/P,I);N!==null&&(d(N.guest,N.nose,N.wide,B,m,U),I.push(N.guest),k.push({...B,shown:N.guest.much}))}return o=I,a=m,t.draw(p,{faces:k,hands:g,style:S.style,tone:S.tone??"color",strength:S.strength??"medium",long:b,taps:v})?(u.drawImage(t.canvas,0,0,u.canvas.width,u.canvas.height),A(e()-y>lm),!0):!1},state:()=>({level:i,faces:o.map(({life:u,much:p,speed:_})=>({at:u.at(),much:p,speed:_}))}),close(){t.close()}}}function Hr(){let i=null;return(t,{now:e})=>{let n={...t};if(i){let s=1-Math.exp(-(e-i.now)/70);for(let r of["yaw","pitch","roll","size"])r in t&&(n[r]=i.out[r]+(t[r]-i.out[r])*s)}return i={now:e,out:n},n}}var xu=0,Nl=1,yu=2;var Ol=1,vu=2,Cn=3,zn=0,Fe=1,en=2,Wn=0,Ai=1,Bl=2,kl=3,zl=4,Mu=5,ci=100,bu=101,Su=102,wu=103,Tu=104,Eu=200,Au=201,Cu=202,Ru=203,lo=204,co=205,Iu=206,Pu=207,Lu=208,Du=209,Uu=210,Fu=211,Nu=212,Ou=213,Bu=214,Uo=0,Fo=1,No=2,Ci=3,Oo=4,Bo=5,ko=6,zo=7,Vl=0,ku=1,zu=2,Xn=0,Vu=1,Hu=2,Gu=3,Wu=4,Xu=5,qu=6,Yu=7;var Hl=300,Di=301,Ui=302,Vo=303,Ho=304,hr=306,ho=1e3,li=1001,uo=1002,cn=1003,$u=1004;var ur=1005;var gn=1006,Go=1007;var fi=1008;var vn=1009,Gl=1010,Wl=1011,Ss=1012,Wo=1013,pi=1014,Rn=1015,ws=1016,Xo=1017,qo=1018,Ts=1020,Xl=35902,ql=35899,Yl=1021,$l=1022,hn=1023,ps=1026,Es=1027,Zl=1028,Yo=1029,Jl=1030,$o=1031;var Zo=1033,dr=33776,fr=33777,pr=33778,mr=33779,Jo=35840,Ko=35841,jo=35842,Qo=35843,ta=36196,ea=37492,na=37496,ia=37808,sa=37809,ra=37810,oa=37811,aa=37812,la=37813,ca=37814,ha=37815,ua=37816,da=37817,fa=37818,pa=37819,ma=37820,ga=37821,_a=36492,xa=36494,ya=36495,va=36283,Ma=36284,ba=36285,Sa=36286;var Zs=2300,fo=2301,ao=2302,Cl=2400,Rl=2401,Il=2402;var Zu=3200,Ju=3201;var Kl=0,Ku=1,qn="",Je="srgb",Ri="srgb-linear",Js="linear",he="srgb";var Ei=7680;var Pl=519,ju=512,Qu=513,td=514,jl=515,ed=516,nd=517,id=518,sd=519,Ll=35044;var Ql="300 es",mn=2e3,Ks=2001;var Vn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var sl=Math.PI/180,po=180/Math.PI;function gr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[i&255]+Ne[i>>8&255]+Ne[i>>16&255]+Ne[i>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function ne(i,t,e){return Math.max(t,Math.min(e,i))}function cm(i,t){return(i%t+t)%t}function rl(i,t,e){return(1-e)*i+e*t}function Ws(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function We(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var oe=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Hn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],h=n[s+1],f=n[s+2],c=n[s+3],d=r[o+0],u=r[o+1],p=r[o+2],_=r[o+3];if(a===0){t[e+0]=l,t[e+1]=h,t[e+2]=f,t[e+3]=c;return}if(a===1){t[e+0]=d,t[e+1]=u,t[e+2]=p,t[e+3]=_;return}if(c!==_||l!==d||h!==u||f!==p){let g=1-a,m=l*d+h*u+f*p+c*_,b=m>=0?1:-1,v=1-m*m;if(v>Number.EPSILON){let E=Math.sqrt(v),y=Math.atan2(E,m*b);g=Math.sin(g*y)/E,a=Math.sin(a*y)/E}let x=a*b;if(l=l*g+d*x,h=h*g+u*x,f=f*g+p*x,c=c*g+_*x,g===1-a){let E=1/Math.sqrt(l*l+h*h+f*f+c*c);l*=E,h*=E,f*=E,c*=E}}t[e]=l,t[e+1]=h,t[e+2]=f,t[e+3]=c}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],h=n[s+2],f=n[s+3],c=r[o],d=r[o+1],u=r[o+2],p=r[o+3];return t[e]=a*p+f*c+l*u-h*d,t[e+1]=l*p+f*d+h*c-a*u,t[e+2]=h*p+f*u+a*d-l*c,t[e+3]=f*p-a*c-l*d-h*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,h=a(n/2),f=a(s/2),c=a(r/2),d=l(n/2),u=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*f*c+h*u*p,this._y=h*u*c-d*f*p,this._z=h*f*p+d*u*c,this._w=h*f*c-d*u*p;break;case"YXZ":this._x=d*f*c+h*u*p,this._y=h*u*c-d*f*p,this._z=h*f*p-d*u*c,this._w=h*f*c+d*u*p;break;case"ZXY":this._x=d*f*c-h*u*p,this._y=h*u*c+d*f*p,this._z=h*f*p+d*u*c,this._w=h*f*c-d*u*p;break;case"ZYX":this._x=d*f*c-h*u*p,this._y=h*u*c+d*f*p,this._z=h*f*p-d*u*c,this._w=h*f*c+d*u*p;break;case"YZX":this._x=d*f*c+h*u*p,this._y=h*u*c+d*f*p,this._z=h*f*p-d*u*c,this._w=h*f*c-d*u*p;break;case"XZY":this._x=d*f*c-h*u*p,this._y=h*u*c-d*f*p,this._z=h*f*p+d*u*c,this._w=h*f*c+d*u*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],h=e[2],f=e[6],c=e[10],d=n+a+c;if(d>0){let u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(f-l)*u,this._y=(r-h)*u,this._z=(o-s)*u}else if(n>a&&n>c){let u=2*Math.sqrt(1+n-a-c);this._w=(f-l)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+h)/u}else if(a>c){let u=2*Math.sqrt(1+a-n-c);this._w=(r-h)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(l+f)/u}else{let u=2*Math.sqrt(1+c-n-a);this._w=(o-s)/u,this._x=(r+h)/u,this._y=(l+f)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ne(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,h=e._z,f=e._w;return this._x=n*f+o*a+s*h-r*l,this._y=s*f+o*l+r*a-n*h,this._z=r*f+o*h+n*l-s*a,this._w=o*f-n*a-s*l-r*h,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let u=1-e;return this._w=u*o+e*this._w,this._x=u*n+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}let h=Math.sqrt(l),f=Math.atan2(h,a),c=Math.sin((1-e)*f)/h,d=Math.sin(e*f)/h;return this._w=o*c+this._w*d,this._x=n*c+this._x*d,this._y=s*c+this._y*d,this._z=r*c+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},et=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Qh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Qh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,h=2*(o*s-a*n),f=2*(a*e-r*s),c=2*(r*n-o*e);return this.x=e+l*h+o*c-a*f,this.y=n+l*f+a*h-r*c,this.z=s+l*c+r*f-o*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ol.copy(this).projectOnVector(t),this.sub(ol)}reflect(t){return this.sub(ol.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ol=new et,Qh=new Hn,Zt=class i{constructor(t,e,n,s,r,o,a,l,h){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,h)}set(t,e,n,s,r,o,a,l,h){let f=this.elements;return f[0]=t,f[1]=s,f[2]=a,f[3]=e,f[4]=r,f[5]=l,f[6]=n,f[7]=o,f[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],h=n[1],f=n[4],c=n[7],d=n[2],u=n[5],p=n[8],_=s[0],g=s[3],m=s[6],b=s[1],v=s[4],x=s[7],E=s[2],y=s[5],A=s[8];return r[0]=o*_+a*b+l*E,r[3]=o*g+a*v+l*y,r[6]=o*m+a*x+l*A,r[1]=h*_+f*b+c*E,r[4]=h*g+f*v+c*y,r[7]=h*m+f*x+c*A,r[2]=d*_+u*b+p*E,r[5]=d*g+u*v+p*y,r[8]=d*m+u*x+p*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],h=t[7],f=t[8];return e*o*f-e*a*h-n*r*f+n*a*l+s*r*h-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],h=t[7],f=t[8],c=f*o-a*h,d=a*l-f*r,u=h*r-o*l,p=e*c+n*d+s*u;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return t[0]=c*_,t[1]=(s*h-f*n)*_,t[2]=(a*n-s*o)*_,t[3]=d*_,t[4]=(f*e-s*l)*_,t[5]=(s*r-a*e)*_,t[6]=u*_,t[7]=(n*l-h*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),h=Math.sin(r);return this.set(n*l,n*h,-n*(l*o+h*a)+o+t,-s*h,s*l,-s*(-h*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(al.makeScale(t,e)),this}rotate(t){return this.premultiply(al.makeRotation(-t)),this}translate(t,e){return this.premultiply(al.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},al=new Zt;function tc(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function js(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function rd(){let i=js("canvas");return i.style.display="block",i}var tu={};function ms(i){i in tu||(tu[i]=!0,console.warn(i))}function od(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var eu=new Zt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),nu=new Zt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function hm(){let i={enabled:!0,workingColorSpace:Ri,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===he&&(s.r=kn(s.r),s.g=kn(s.g),s.b=kn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===he&&(s.r=fs(s.r),s.g=fs(s.g),s.b=fs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===qn?Js:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ms("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ms("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ri]:{primaries:t,whitePoint:n,transfer:Js,toXYZ:eu,fromXYZ:nu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Je},outputColorSpaceConfig:{drawingBufferColorSpace:Je}},[Je]:{primaries:t,whitePoint:n,transfer:he,toXYZ:eu,fromXYZ:nu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Je}}}),i}var ie=hm();function kn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function fs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var es,mo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{es===void 0&&(es=js("canvas")),es.width=t.width,es.height=t.height;let s=es.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=es}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=js("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=kn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(kn(e[n]/255)*255):e[n]=kn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},um=0,gs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:um++}),this.uuid=gr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(ll(s[o].image)):r.push(ll(s[o]))}else r=ll(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function ll(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?mo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var dm=0,cl=new et,je=class i extends Vn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=li,s=li,r=gn,o=fi,a=hn,l=vn,h=i.DEFAULT_ANISOTROPY,f=qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=gr(),this.name="",this.source=new gs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=h,this.format=a,this.internalFormat=null,this.type=l,this.offset=new oe(0,0),this.repeat=new oe(1,1),this.center=new oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Zt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(cl).x}get height(){return this.source.getSize(cl).y}get depth(){return this.source.getSize(cl).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Hl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ho:t.x=t.x-Math.floor(t.x);break;case li:t.x=t.x<0?0:1;break;case uo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ho:t.y=t.y-Math.floor(t.y);break;case li:t.y=t.y<0?0:1;break;case uo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};je.DEFAULT_IMAGE=null;je.DEFAULT_MAPPING=Hl;je.DEFAULT_ANISOTROPY=1;var be=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,h=l[0],f=l[4],c=l[8],d=l[1],u=l[5],p=l[9],_=l[2],g=l[6],m=l[10];if(Math.abs(f-d)<.01&&Math.abs(c-_)<.01&&Math.abs(p-g)<.01){if(Math.abs(f+d)<.1&&Math.abs(c+_)<.1&&Math.abs(p+g)<.1&&Math.abs(h+u+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(h+1)/2,x=(u+1)/2,E=(m+1)/2,y=(f+d)/4,A=(c+_)/4,P=(p+g)/4;return v>x&&v>E?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=y/n,r=A/n):x>E?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=y/s,r=P/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=A/r,s=P/r),this.set(n,s,r,e),this}let b=Math.sqrt((g-p)*(g-p)+(c-_)*(c-_)+(d-f)*(d-f));return Math.abs(b)<.001&&(b=1),this.x=(g-p)/b,this.y=(c-_)/b,this.z=(d-f)/b,this.w=Math.acos((h+u+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this.w=ne(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this.w=ne(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},go=class extends Vn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new be(0,0,t,e),this.scissorTest=!1,this.viewport=new be(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new je(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:gn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new gs(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},An=class extends go{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Qs=class extends je{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var _o=class extends je{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var _n=class{constructor(t=new et(1/0,1/0,1/0),e=new et(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(dn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(dn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=dn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,dn):dn.fromBufferAttribute(r,o),dn.applyMatrix4(t.matrixWorld),this.expandByPoint(dn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Gr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Gr.copy(n.boundingBox)),Gr.applyMatrix4(t.matrixWorld),this.union(Gr)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,dn),dn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Xs),Wr.subVectors(this.max,Xs),ns.subVectors(t.a,Xs),is.subVectors(t.b,Xs),ss.subVectors(t.c,Xs),ei.subVectors(is,ns),ni.subVectors(ss,is),bi.subVectors(ns,ss);let e=[0,-ei.z,ei.y,0,-ni.z,ni.y,0,-bi.z,bi.y,ei.z,0,-ei.x,ni.z,0,-ni.x,bi.z,0,-bi.x,-ei.y,ei.x,0,-ni.y,ni.x,0,-bi.y,bi.x,0];return!hl(e,ns,is,ss,Wr)||(e=[1,0,0,0,1,0,0,0,1],!hl(e,ns,is,ss,Wr))?!1:(Xr.crossVectors(ei,ni),e=[Xr.x,Xr.y,Xr.z],hl(e,ns,is,ss,Wr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,dn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(dn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Dn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Dn=[new et,new et,new et,new et,new et,new et,new et,new et],dn=new et,Gr=new _n,ns=new et,is=new et,ss=new et,ei=new et,ni=new et,bi=new et,Xs=new et,Wr=new et,Xr=new et,Si=new et;function hl(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Si.fromArray(i,r);let a=s.x*Math.abs(Si.x)+s.y*Math.abs(Si.y)+s.z*Math.abs(Si.z),l=t.dot(Si),h=e.dot(Si),f=n.dot(Si);if(Math.max(-Math.max(l,h,f),Math.min(l,h,f))>a)return!1}return!0}var fm=new _n,qs=new et,ul=new et,_s=class{constructor(t=new et,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):fm.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;qs.subVectors(t,this.center);let e=qs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(qs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ul.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(qs.copy(t.center).add(ul)),this.expandByPoint(qs.copy(t.center).sub(ul))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Un=new et,dl=new et,qr=new et,ii=new et,fl=new et,Yr=new et,pl=new et,xo=class{constructor(t=new et,e=new et(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Un)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Un.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Un.copy(this.origin).addScaledVector(this.direction,e),Un.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){dl.copy(t).add(e).multiplyScalar(.5),qr.copy(e).sub(t).normalize(),ii.copy(this.origin).sub(dl);let r=t.distanceTo(e)*.5,o=-this.direction.dot(qr),a=ii.dot(this.direction),l=-ii.dot(qr),h=ii.lengthSq(),f=Math.abs(1-o*o),c,d,u,p;if(f>0)if(c=o*l-a,d=o*a-l,p=r*f,c>=0)if(d>=-p)if(d<=p){let _=1/f;c*=_,d*=_,u=c*(c+o*d+2*a)+d*(o*c+d+2*l)+h}else d=r,c=Math.max(0,-(o*d+a)),u=-c*c+d*(d+2*l)+h;else d=-r,c=Math.max(0,-(o*d+a)),u=-c*c+d*(d+2*l)+h;else d<=-p?(c=Math.max(0,-(-o*r+a)),d=c>0?-r:Math.min(Math.max(-r,-l),r),u=-c*c+d*(d+2*l)+h):d<=p?(c=0,d=Math.min(Math.max(-r,-l),r),u=d*(d+2*l)+h):(c=Math.max(0,-(o*r+a)),d=c>0?r:Math.min(Math.max(-r,-l),r),u=-c*c+d*(d+2*l)+h);else d=o>0?-r:r,c=Math.max(0,-(o*d+a)),u=-c*c+d*(d+2*l)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,c),s&&s.copy(dl).addScaledVector(qr,d),u}intersectSphere(t,e){Un.subVectors(t.center,this.origin);let n=Un.dot(this.direction),s=Un.dot(Un)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,h=1/this.direction.x,f=1/this.direction.y,c=1/this.direction.z,d=this.origin;return h>=0?(n=(t.min.x-d.x)*h,s=(t.max.x-d.x)*h):(n=(t.max.x-d.x)*h,s=(t.min.x-d.x)*h),f>=0?(r=(t.min.y-d.y)*f,o=(t.max.y-d.y)*f):(r=(t.max.y-d.y)*f,o=(t.min.y-d.y)*f),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),c>=0?(a=(t.min.z-d.z)*c,l=(t.max.z-d.z)*c):(a=(t.max.z-d.z)*c,l=(t.min.z-d.z)*c),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Un)!==null}intersectTriangle(t,e,n,s,r){fl.subVectors(e,t),Yr.subVectors(n,t),pl.crossVectors(fl,Yr);let o=this.direction.dot(pl),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ii.subVectors(this.origin,t);let l=a*this.direction.dot(Yr.crossVectors(ii,Yr));if(l<0)return null;let h=a*this.direction.dot(fl.cross(ii));if(h<0||l+h>o)return null;let f=-a*ii.dot(pl);return f<0?null:this.at(f/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ae=class i{constructor(t,e,n,s,r,o,a,l,h,f,c,d,u,p,_,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,h,f,c,d,u,p,_,g)}set(t,e,n,s,r,o,a,l,h,f,c,d,u,p,_,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=h,m[6]=f,m[10]=c,m[14]=d,m[3]=u,m[7]=p,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/rs.setFromMatrixColumn(t,0).length(),r=1/rs.setFromMatrixColumn(t,1).length(),o=1/rs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),h=Math.sin(s),f=Math.cos(r),c=Math.sin(r);if(t.order==="XYZ"){let d=o*f,u=o*c,p=a*f,_=a*c;e[0]=l*f,e[4]=-l*c,e[8]=h,e[1]=u+p*h,e[5]=d-_*h,e[9]=-a*l,e[2]=_-d*h,e[6]=p+u*h,e[10]=o*l}else if(t.order==="YXZ"){let d=l*f,u=l*c,p=h*f,_=h*c;e[0]=d+_*a,e[4]=p*a-u,e[8]=o*h,e[1]=o*c,e[5]=o*f,e[9]=-a,e[2]=u*a-p,e[6]=_+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*f,u=l*c,p=h*f,_=h*c;e[0]=d-_*a,e[4]=-o*c,e[8]=p+u*a,e[1]=u+p*a,e[5]=o*f,e[9]=_-d*a,e[2]=-o*h,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*f,u=o*c,p=a*f,_=a*c;e[0]=l*f,e[4]=p*h-u,e[8]=d*h+_,e[1]=l*c,e[5]=_*h+d,e[9]=u*h-p,e[2]=-h,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,u=o*h,p=a*l,_=a*h;e[0]=l*f,e[4]=_-d*c,e[8]=p*c+u,e[1]=c,e[5]=o*f,e[9]=-a*f,e[2]=-h*f,e[6]=u*c+p,e[10]=d-_*c}else if(t.order==="XZY"){let d=o*l,u=o*h,p=a*l,_=a*h;e[0]=l*f,e[4]=-c,e[8]=h*f,e[1]=d*c+_,e[5]=o*f,e[9]=u*c-p,e[2]=p*c-u,e[6]=a*f,e[10]=_*c+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(pm,t,mm)}lookAt(t,e,n){let s=this.elements;return $e.subVectors(t,e),$e.lengthSq()===0&&($e.z=1),$e.normalize(),si.crossVectors(n,$e),si.lengthSq()===0&&(Math.abs(n.z)===1?$e.x+=1e-4:$e.z+=1e-4,$e.normalize(),si.crossVectors(n,$e)),si.normalize(),$r.crossVectors($e,si),s[0]=si.x,s[4]=$r.x,s[8]=$e.x,s[1]=si.y,s[5]=$r.y,s[9]=$e.y,s[2]=si.z,s[6]=$r.z,s[10]=$e.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],h=n[12],f=n[1],c=n[5],d=n[9],u=n[13],p=n[2],_=n[6],g=n[10],m=n[14],b=n[3],v=n[7],x=n[11],E=n[15],y=s[0],A=s[4],P=s[8],M=s[12],S=s[1],I=s[5],k=s[9],z=s[13],B=s[2],U=s[6],N=s[10],F=s[14],D=s[3],J=s[7],q=s[11],mt=s[15];return r[0]=o*y+a*S+l*B+h*D,r[4]=o*A+a*I+l*U+h*J,r[8]=o*P+a*k+l*N+h*q,r[12]=o*M+a*z+l*F+h*mt,r[1]=f*y+c*S+d*B+u*D,r[5]=f*A+c*I+d*U+u*J,r[9]=f*P+c*k+d*N+u*q,r[13]=f*M+c*z+d*F+u*mt,r[2]=p*y+_*S+g*B+m*D,r[6]=p*A+_*I+g*U+m*J,r[10]=p*P+_*k+g*N+m*q,r[14]=p*M+_*z+g*F+m*mt,r[3]=b*y+v*S+x*B+E*D,r[7]=b*A+v*I+x*U+E*J,r[11]=b*P+v*k+x*N+E*q,r[15]=b*M+v*z+x*F+E*mt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],h=t[13],f=t[2],c=t[6],d=t[10],u=t[14],p=t[3],_=t[7],g=t[11],m=t[15];return p*(+r*l*c-s*h*c-r*a*d+n*h*d+s*a*u-n*l*u)+_*(+e*l*u-e*h*d+r*o*d-s*o*u+s*h*f-r*l*f)+g*(+e*h*c-e*a*u-r*o*c+n*o*u+r*a*f-n*h*f)+m*(-s*a*f-e*l*c+e*a*d+s*o*c-n*o*d+n*l*f)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],h=t[7],f=t[8],c=t[9],d=t[10],u=t[11],p=t[12],_=t[13],g=t[14],m=t[15],b=c*g*h-_*d*h+_*l*u-a*g*u-c*l*m+a*d*m,v=p*d*h-f*g*h-p*l*u+o*g*u+f*l*m-o*d*m,x=f*_*h-p*c*h+p*a*u-o*_*u-f*a*m+o*c*m,E=p*c*l-f*_*l-p*a*d+o*_*d+f*a*g-o*c*g,y=e*b+n*v+s*x+r*E;if(y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/y;return t[0]=b*A,t[1]=(_*d*r-c*g*r-_*s*u+n*g*u+c*s*m-n*d*m)*A,t[2]=(a*g*r-_*l*r+_*s*h-n*g*h-a*s*m+n*l*m)*A,t[3]=(c*l*r-a*d*r-c*s*h+n*d*h+a*s*u-n*l*u)*A,t[4]=v*A,t[5]=(f*g*r-p*d*r+p*s*u-e*g*u-f*s*m+e*d*m)*A,t[6]=(p*l*r-o*g*r-p*s*h+e*g*h+o*s*m-e*l*m)*A,t[7]=(o*d*r-f*l*r+f*s*h-e*d*h-o*s*u+e*l*u)*A,t[8]=x*A,t[9]=(p*c*r-f*_*r-p*n*u+e*_*u+f*n*m-e*c*m)*A,t[10]=(o*_*r-p*a*r+p*n*h-e*_*h-o*n*m+e*a*m)*A,t[11]=(f*a*r-o*c*r-f*n*h+e*c*h+o*n*u-e*a*u)*A,t[12]=E*A,t[13]=(f*_*s-p*c*s+p*n*d-e*_*d-f*n*g+e*c*g)*A,t[14]=(p*a*s-o*_*s-p*n*l+e*_*l+o*n*g-e*a*g)*A,t[15]=(o*c*s-f*a*s+f*n*l-e*c*l-o*n*d+e*a*d)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,h=r*o,f=r*a;return this.set(h*o+n,h*a-s*l,h*l+s*a,0,h*a+s*l,f*a+n,f*l-s*o,0,h*l-s*a,f*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,h=r+r,f=o+o,c=a+a,d=r*h,u=r*f,p=r*c,_=o*f,g=o*c,m=a*c,b=l*h,v=l*f,x=l*c,E=n.x,y=n.y,A=n.z;return s[0]=(1-(_+m))*E,s[1]=(u+x)*E,s[2]=(p-v)*E,s[3]=0,s[4]=(u-x)*y,s[5]=(1-(d+m))*y,s[6]=(g+b)*y,s[7]=0,s[8]=(p+v)*A,s[9]=(g-b)*A,s[10]=(1-(d+_))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=rs.set(s[0],s[1],s[2]).length(),o=rs.set(s[4],s[5],s[6]).length(),a=rs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],fn.copy(this);let h=1/r,f=1/o,c=1/a;return fn.elements[0]*=h,fn.elements[1]*=h,fn.elements[2]*=h,fn.elements[4]*=f,fn.elements[5]*=f,fn.elements[6]*=f,fn.elements[8]*=c,fn.elements[9]*=c,fn.elements[10]*=c,e.setFromRotationMatrix(fn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=mn,l=!1){let h=this.elements,f=2*r/(e-t),c=2*r/(n-s),d=(e+t)/(e-t),u=(n+s)/(n-s),p,_;if(l)p=r/(o-r),_=o*r/(o-r);else if(a===mn)p=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===Ks)p=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return h[0]=f,h[4]=0,h[8]=d,h[12]=0,h[1]=0,h[5]=c,h[9]=u,h[13]=0,h[2]=0,h[6]=0,h[10]=p,h[14]=_,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=mn,l=!1){let h=this.elements,f=2/(e-t),c=2/(n-s),d=-(e+t)/(e-t),u=-(n+s)/(n-s),p,_;if(l)p=1/(o-r),_=o/(o-r);else if(a===mn)p=-2/(o-r),_=-(o+r)/(o-r);else if(a===Ks)p=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return h[0]=f,h[4]=0,h[8]=0,h[12]=d,h[1]=0,h[5]=c,h[9]=0,h[13]=u,h[2]=0,h[6]=0,h[10]=p,h[14]=_,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},rs=new et,fn=new Ae,pm=new et(0,0,0),mm=new et(1,1,1),si=new et,$r=new et,$e=new et,iu=new Ae,su=new Hn,Qe=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],h=s[5],f=s[9],c=s[2],d=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-f,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,h),this._z=0);break;case"YXZ":this._x=Math.asin(-ne(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(l,h)):(this._y=Math.atan2(-c,r),this._z=0);break;case"ZXY":this._x=Math.asin(ne(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-c,u),this._z=Math.atan2(-o,h)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ne(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,h));break;case"YZX":this._z=Math.asin(ne(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,h),this._y=Math.atan2(-c,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,h),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-f,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return iu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(iu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return su.setFromEuler(this),this.setFromQuaternion(su,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qe.DEFAULT_ORDER="XYZ";var tr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},gm=0,ru=new et,os=new Hn,Fn=new Ae,Zr=new et,Ys=new et,_m=new et,xm=new Hn,ou=new et(1,0,0),au=new et(0,1,0),lu=new et(0,0,1),cu={type:"added"},ym={type:"removed"},as={type:"childadded",child:null},ml={type:"childremoved",child:null},He=class i extends Vn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gm++}),this.uuid=gr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new et,e=new Qe,n=new Hn,s=new et(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ae},normalMatrix:{value:new Zt}}),this.matrix=new Ae,this.matrixWorld=new Ae,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new tr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return os.setFromAxisAngle(t,e),this.quaternion.multiply(os),this}rotateOnWorldAxis(t,e){return os.setFromAxisAngle(t,e),this.quaternion.premultiply(os),this}rotateX(t){return this.rotateOnAxis(ou,t)}rotateY(t){return this.rotateOnAxis(au,t)}rotateZ(t){return this.rotateOnAxis(lu,t)}translateOnAxis(t,e){return ru.copy(t).applyQuaternion(this.quaternion),this.position.add(ru.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ou,t)}translateY(t){return this.translateOnAxis(au,t)}translateZ(t){return this.translateOnAxis(lu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Fn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Zr.copy(t):Zr.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ys.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fn.lookAt(Ys,Zr,this.up):Fn.lookAt(Zr,Ys,this.up),this.quaternion.setFromRotationMatrix(Fn),s&&(Fn.extractRotation(s.matrixWorld),os.setFromRotationMatrix(Fn),this.quaternion.premultiply(os.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(cu),as.child=t,this.dispatchEvent(as),as.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ym),ml.child=t,this.dispatchEvent(ml),ml.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Fn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Fn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Fn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(cu),as.child=t,this.dispatchEvent(as),as.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,t,_m),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,xm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let h=0,f=l.length;h<f;h++){let c=l[h];r(t.shapes,c)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,h=this.material.length;l<h;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),h=o(t.textures),f=o(t.images),c=o(t.shapes),d=o(t.skeletons),u=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),h.length>0&&(n.textures=h),f.length>0&&(n.images=f),c.length>0&&(n.shapes=c),d.length>0&&(n.skeletons=d),u.length>0&&(n.animations=u),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let h in a){let f=a[h];delete f.metadata,l.push(f)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};He.DEFAULT_UP=new et(0,1,0);He.DEFAULT_MATRIX_AUTO_UPDATE=!0;He.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var pn=new et,Nn=new et,gl=new et,On=new et,ls=new et,cs=new et,hu=new et,_l=new et,xl=new et,yl=new et,vl=new be,Ml=new be,bl=new be,ai=class i{constructor(t=new et,e=new et,n=new et){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),pn.subVectors(t,e),s.cross(pn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){pn.subVectors(s,e),Nn.subVectors(n,e),gl.subVectors(t,e);let o=pn.dot(pn),a=pn.dot(Nn),l=pn.dot(gl),h=Nn.dot(Nn),f=Nn.dot(gl),c=o*h-a*a;if(c===0)return r.set(0,0,0),null;let d=1/c,u=(h*l-a*f)*d,p=(o*f-a*l)*d;return r.set(1-u-p,p,u)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,On)===null?!1:On.x>=0&&On.y>=0&&On.x+On.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,On)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,On.x),l.addScaledVector(o,On.y),l.addScaledVector(a,On.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return vl.setScalar(0),Ml.setScalar(0),bl.setScalar(0),vl.fromBufferAttribute(t,e),Ml.fromBufferAttribute(t,n),bl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(vl,r.x),o.addScaledVector(Ml,r.y),o.addScaledVector(bl,r.z),o}static isFrontFacing(t,e,n,s){return pn.subVectors(n,e),Nn.subVectors(t,e),pn.cross(Nn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return pn.subVectors(this.c,this.b),Nn.subVectors(this.a,this.b),pn.cross(Nn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;ls.subVectors(s,n),cs.subVectors(r,n),_l.subVectors(t,n);let l=ls.dot(_l),h=cs.dot(_l);if(l<=0&&h<=0)return e.copy(n);xl.subVectors(t,s);let f=ls.dot(xl),c=cs.dot(xl);if(f>=0&&c<=f)return e.copy(s);let d=l*c-f*h;if(d<=0&&l>=0&&f<=0)return o=l/(l-f),e.copy(n).addScaledVector(ls,o);yl.subVectors(t,r);let u=ls.dot(yl),p=cs.dot(yl);if(p>=0&&u<=p)return e.copy(r);let _=u*h-l*p;if(_<=0&&h>=0&&p<=0)return a=h/(h-p),e.copy(n).addScaledVector(cs,a);let g=f*p-u*c;if(g<=0&&c-f>=0&&u-p>=0)return hu.subVectors(r,s),a=(c-f)/(c-f+(u-p)),e.copy(s).addScaledVector(hu,a);let m=1/(g+_+d);return o=_*m,a=d*m,e.copy(n).addScaledVector(ls,o).addScaledVector(cs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ad={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ri={h:0,s:0,l:0},Jr={h:0,s:0,l:0};function Sl(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var te=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Je){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,ie.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ie.workingColorSpace){if(t=cm(t,1),e=ne(e,0,1),n=ne(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Sl(o,r,t+1/3),this.g=Sl(o,r,t),this.b=Sl(o,r,t-1/3)}return ie.colorSpaceToWorking(this,s),this}setStyle(t,e=Je){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Je){let n=ad[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=kn(t.r),this.g=kn(t.g),this.b=kn(t.b),this}copyLinearToSRGB(t){return this.r=fs(t.r),this.g=fs(t.g),this.b=fs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Je){return ie.workingToColorSpace(Oe.copy(this),t),Math.round(ne(Oe.r*255,0,255))*65536+Math.round(ne(Oe.g*255,0,255))*256+Math.round(ne(Oe.b*255,0,255))}getHexString(t=Je){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.workingToColorSpace(Oe.copy(this),e);let n=Oe.r,s=Oe.g,r=Oe.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,h,f=(a+o)/2;if(a===o)l=0,h=0;else{let c=o-a;switch(h=f<=.5?c/(o+a):c/(2-o-a),o){case n:l=(s-r)/c+(s<r?6:0);break;case s:l=(r-n)/c+2;break;case r:l=(n-s)/c+4;break}l/=6}return t.h=l,t.s=h,t.l=f,t}getRGB(t,e=ie.workingColorSpace){return ie.workingToColorSpace(Oe.copy(this),e),t.r=Oe.r,t.g=Oe.g,t.b=Oe.b,t}getStyle(t=Je){ie.workingToColorSpace(Oe.copy(this),t);let e=Oe.r,n=Oe.g,s=Oe.b;return t!==Je?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ri),this.setHSL(ri.h+t,ri.s+e,ri.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ri),t.getHSL(Jr);let n=rl(ri.h,Jr.h,e),s=rl(ri.s,Jr.s,e),r=rl(ri.l,Jr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Oe=new te;te.NAMES=ad;var vm=0,hi=class extends Vn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vm++}),this.uuid=gr(),this.name="",this.type="Material",this.blending=Ai,this.side=zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=lo,this.blendDst=co,this.blendEquation=ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new te(0,0,0),this.blendAlpha=0,this.depthFunc=Ci,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ei,this.stencilZFail=Ei,this.stencilZPass=Ei,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ai&&(n.blending=this.blending),this.side!==zn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==lo&&(n.blendSrc=this.blendSrc),this.blendDst!==co&&(n.blendDst=this.blendDst),this.blendEquation!==ci&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ci&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Pl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ei&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ei&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ei&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Gn=class extends hi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.combine=Vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Re=new et,Kr=new oe,Mm=0,Be=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Mm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ll,this.updateRanges=[],this.gpuType=Rn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Kr.fromBufferAttribute(this,e),Kr.applyMatrix3(t),this.setXY(e,Kr.x,Kr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix3(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix4(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyNormalMatrix(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.transformDirection(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ws(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=We(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ws(e,this.array)),e}setX(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ws(e,this.array)),e}setY(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ws(e,this.array)),e}setZ(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ws(e,this.array)),e}setW(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),n=We(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),n=We(n,this.array),s=We(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),n=We(n,this.array),s=We(s,this.array),r=We(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ll&&(t.usage=this.usage),t}};var er=class extends Be{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var nr=class extends Be{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ke=class extends Be{constructor(t,e,n){super(new Float32Array(t),e,n)}},bm=0,an=new Ae,wl=new He,hs=new et,Ze=new _n,$s=new _n,De=new et,xn=class i extends Vn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:bm++}),this.uuid=gr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(tc(t)?nr:er)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Zt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return an.makeRotationFromQuaternion(t),this.applyMatrix4(an),this}rotateX(t){return an.makeRotationX(t),this.applyMatrix4(an),this}rotateY(t){return an.makeRotationY(t),this.applyMatrix4(an),this}rotateZ(t){return an.makeRotationZ(t),this.applyMatrix4(an),this}translate(t,e,n){return an.makeTranslation(t,e,n),this.applyMatrix4(an),this}scale(t,e,n){return an.makeScale(t,e,n),this.applyMatrix4(an),this}lookAt(t){return wl.lookAt(t),wl.updateMatrix(),this.applyMatrix4(wl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hs).negate(),this.translate(hs.x,hs.y,hs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ke(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _n);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new et(-1/0,-1/0,-1/0),new et(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Ze.setFromBufferAttribute(r),this.morphTargetsRelative?(De.addVectors(this.boundingBox.min,Ze.min),this.boundingBox.expandByPoint(De),De.addVectors(this.boundingBox.max,Ze.max),this.boundingBox.expandByPoint(De)):(this.boundingBox.expandByPoint(Ze.min),this.boundingBox.expandByPoint(Ze.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _s);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new et,1/0);return}if(t){let n=this.boundingSphere.center;if(Ze.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];$s.setFromBufferAttribute(a),this.morphTargetsRelative?(De.addVectors(Ze.min,$s.min),Ze.expandByPoint(De),De.addVectors(Ze.max,$s.max),Ze.expandByPoint(De)):(Ze.expandByPoint($s.min),Ze.expandByPoint($s.max))}Ze.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)De.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(De));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let h=0,f=a.count;h<f;h++)De.fromBufferAttribute(a,h),l&&(hs.fromBufferAttribute(t,h),De.add(hs)),s=Math.max(s,n.distanceToSquared(De))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Be(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<n.count;P++)a[P]=new et,l[P]=new et;let h=new et,f=new et,c=new et,d=new oe,u=new oe,p=new oe,_=new et,g=new et;function m(P,M,S){h.fromBufferAttribute(n,P),f.fromBufferAttribute(n,M),c.fromBufferAttribute(n,S),d.fromBufferAttribute(r,P),u.fromBufferAttribute(r,M),p.fromBufferAttribute(r,S),f.sub(h),c.sub(h),u.sub(d),p.sub(d);let I=1/(u.x*p.y-p.x*u.y);isFinite(I)&&(_.copy(f).multiplyScalar(p.y).addScaledVector(c,-u.y).multiplyScalar(I),g.copy(c).multiplyScalar(u.x).addScaledVector(f,-p.x).multiplyScalar(I),a[P].add(_),a[M].add(_),a[S].add(_),l[P].add(g),l[M].add(g),l[S].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let P=0,M=b.length;P<M;++P){let S=b[P],I=S.start,k=S.count;for(let z=I,B=I+k;z<B;z+=3)m(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let v=new et,x=new et,E=new et,y=new et;function A(P){E.fromBufferAttribute(s,P),y.copy(E);let M=a[P];v.copy(M),v.sub(E.multiplyScalar(E.dot(M))).normalize(),x.crossVectors(y,M);let I=x.dot(l[P])<0?-1:1;o.setXYZW(P,v.x,v.y,v.z,I)}for(let P=0,M=b.length;P<M;++P){let S=b[P],I=S.start,k=S.count;for(let z=I,B=I+k;z<B;z+=3)A(t.getX(z+0)),A(t.getX(z+1)),A(t.getX(z+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Be(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,u=n.count;d<u;d++)n.setXYZ(d,0,0,0);let s=new et,r=new et,o=new et,a=new et,l=new et,h=new et,f=new et,c=new et;if(t)for(let d=0,u=t.count;d<u;d+=3){let p=t.getX(d+0),_=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,g),f.subVectors(o,r),c.subVectors(s,r),f.cross(c),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),h.fromBufferAttribute(n,g),a.add(f),l.add(f),h.add(f),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,h.x,h.y,h.z)}else for(let d=0,u=e.count;d<u;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),f.subVectors(o,r),c.subVectors(s,r),f.cross(c),n.setXYZ(d+0,f.x,f.y,f.z),n.setXYZ(d+1,f.x,f.y,f.z),n.setXYZ(d+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)De.fromBufferAttribute(t,e),De.normalize(),t.setXYZ(e,De.x,De.y,De.z)}toNonIndexed(){function t(a,l){let h=a.array,f=a.itemSize,c=a.normalized,d=new h.constructor(l.length*f),u=0,p=0;for(let _=0,g=l.length;_<g;_++){a.isInterleavedBufferAttribute?u=l[_]*a.data.stride+a.offset:u=l[_]*f;for(let m=0;m<f;m++)d[p++]=h[u++]}return new Be(d,f,c)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],h=t(l,n);e.setAttribute(a,h)}let r=this.morphAttributes;for(let a in r){let l=[],h=r[a];for(let f=0,c=h.length;f<c;f++){let d=h[f],u=t(d,n);l.push(u)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let h=o[a];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let h in l)l[h]!==void 0&&(t[h]=l[h]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let h=n[l];t.data.attributes[l]=h.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let h=this.morphAttributes[l],f=[];for(let c=0,d=h.length;c<d;c++){let u=h[c];f.push(u.toJSON(t.data))}f.length>0&&(s[l]=f,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let h in s){let f=s[h];this.setAttribute(h,f.clone(e))}let r=t.morphAttributes;for(let h in r){let f=[],c=r[h];for(let d=0,u=c.length;d<u;d++)f.push(c[d].clone(e));this.morphAttributes[h]=f}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let h=0,f=o.length;h<f;h++){let c=o[h];this.addGroup(c.start,c.count,c.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},uu=new Ae,wi=new xo,jr=new _s,du=new et,Qr=new et,to=new et,eo=new et,Tl=new et,no=new et,fu=new et,io=new et,Ue=class extends He{constructor(t=new xn,e=new Gn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){no.set(0,0,0);for(let l=0,h=r.length;l<h;l++){let f=a[l],c=r[l];f!==0&&(Tl.fromBufferAttribute(c,t),o?no.addScaledVector(Tl,f):no.addScaledVector(Tl.sub(e),f))}e.add(no)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(r),wi.copy(t.ray).recast(t.near),!(jr.containsPoint(wi.origin)===!1&&(wi.intersectSphere(jr,du)===null||wi.origin.distanceToSquared(du)>(t.far-t.near)**2))&&(uu.copy(r).invert(),wi.copy(t.ray).applyMatrix4(uu),!(n.boundingBox!==null&&wi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,wi)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,h=r.attributes.uv,f=r.attributes.uv1,c=r.attributes.normal,d=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,_=d.length;p<_;p++){let g=d[p],m=o[g.materialIndex],b=Math.max(g.start,u.start),v=Math.min(a.count,Math.min(g.start+g.count,u.start+u.count));for(let x=b,E=v;x<E;x+=3){let y=a.getX(x),A=a.getX(x+1),P=a.getX(x+2);s=so(this,m,t,n,h,f,c,y,A,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,u.start),_=Math.min(a.count,u.start+u.count);for(let g=p,m=_;g<m;g+=3){let b=a.getX(g),v=a.getX(g+1),x=a.getX(g+2);s=so(this,o,t,n,h,f,c,b,v,x),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,_=d.length;p<_;p++){let g=d[p],m=o[g.materialIndex],b=Math.max(g.start,u.start),v=Math.min(l.count,Math.min(g.start+g.count,u.start+u.count));for(let x=b,E=v;x<E;x+=3){let y=x,A=x+1,P=x+2;s=so(this,m,t,n,h,f,c,y,A,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,u.start),_=Math.min(l.count,u.start+u.count);for(let g=p,m=_;g<m;g+=3){let b=g,v=g+1,x=g+2;s=so(this,o,t,n,h,f,c,b,v,x),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function Sm(i,t,e,n,s,r,o,a){let l;if(t.side===Fe?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===zn,a),l===null)return null;io.copy(a),io.applyMatrix4(i.matrixWorld);let h=e.ray.origin.distanceTo(io);return h<e.near||h>e.far?null:{distance:h,point:io.clone(),object:i}}function so(i,t,e,n,s,r,o,a,l,h){i.getVertexPosition(a,Qr),i.getVertexPosition(l,to),i.getVertexPosition(h,eo);let f=Sm(i,t,e,n,Qr,to,eo,fu);if(f){let c=new et;ai.getBarycoord(fu,Qr,to,eo,c),s&&(f.uv=ai.getInterpolatedAttribute(s,a,l,h,c,new oe)),r&&(f.uv1=ai.getInterpolatedAttribute(r,a,l,h,c,new oe)),o&&(f.normal=ai.getInterpolatedAttribute(o,a,l,h,c,new et),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));let d={a,b:l,c:h,normal:new et,materialIndex:0};ai.getNormal(Qr,to,eo,d.normal),f.face=d,f.barycoord=c}return f}var xs=class i extends xn{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],h=[],f=[],c=[],d=0,u=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ke(h,3)),this.setAttribute("normal",new Ke(f,3)),this.setAttribute("uv",new Ke(c,2));function p(_,g,m,b,v,x,E,y,A,P,M){let S=x/A,I=E/P,k=x/2,z=E/2,B=y/2,U=A+1,N=P+1,F=0,D=0,J=new et;for(let q=0;q<N;q++){let mt=q*I-z;for(let Tt=0;Tt<U;Tt++){let Gt=Tt*S-k;J[_]=Gt*b,J[g]=mt*v,J[m]=B,h.push(J.x,J.y,J.z),J[_]=0,J[g]=0,J[m]=y>0?1:-1,f.push(J.x,J.y,J.z),c.push(Tt/A),c.push(1-q/P),F+=1}}for(let q=0;q<P;q++)for(let mt=0;mt<A;mt++){let Tt=d+mt+U*q,Gt=d+mt+U*(q+1),Xt=d+(mt+1)+U*(q+1),Dt=d+(mt+1)+U*q;l.push(Tt,Gt,Dt),l.push(Gt,Xt,Dt),D+=6}a.addGroup(u,D,M),u+=D,d+=F}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Fi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function ke(i){let t={};for(let e=0;e<i.length;e++){let n=Fi(i[e]);for(let s in n)t[s]=n[s]}return t}function wm(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function ec(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}var ld={clone:Fi,merge:ke},Tm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Em=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,yn=class extends hi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Tm,this.fragmentShader=Em,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Fi(t.uniforms),this.uniformsGroups=wm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},ir=class extends He{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ae,this.projectionMatrix=new Ae,this.projectionMatrixInverse=new Ae,this.coordinateSystem=mn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},oi=new et,pu=new oe,mu=new oe,Xe=class extends ir{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=po*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(sl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return po*2*Math.atan(Math.tan(sl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(oi.x,oi.y).multiplyScalar(-t/oi.z),oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(oi.x,oi.y).multiplyScalar(-t/oi.z)}getViewSize(t,e){return this.getViewBounds(t,pu,mu),e.subVectors(mu,pu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(sl*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,h=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/h,s*=o.width/l,n*=o.height/h}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},us=-90,ds=1,yo=class extends He{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Xe(us,ds,t,e);s.layers=this.layers,this.add(s);let r=new Xe(us,ds,t,e);r.layers=this.layers,this.add(r);let o=new Xe(us,ds,t,e);o.layers=this.layers,this.add(o);let a=new Xe(us,ds,t,e);a.layers=this.layers,this.add(a);let l=new Xe(us,ds,t,e);l.layers=this.layers,this.add(l);let h=new Xe(us,ds,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let h of e)this.remove(h);if(t===mn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ks)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,h,f]=this.children,c=t.getRenderTarget(),d=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,h),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,f),t.setRenderTarget(c,d,u),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},sr=class extends je{constructor(t=[],e=Di,n,s,r,o,a,l,h,f){super(t,e,n,s,r,o,a,l,h,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},vo=class extends An{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new sr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new xs(5,5,5),r=new yn({name:"CubemapFromEquirect",uniforms:Fi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Fe,blending:Wn});r.uniforms.tEquirect.value=e;let o=new Ue(s,r),a=e.minFilter;return e.minFilter===fi&&(e.minFilter=gn),new yo(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Bn=class extends He{constructor(){super(),this.isGroup=!0,this.type="Group"}},Am={type:"move"},ys=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Bn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Bn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new et,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new et),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Bn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new et,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new et),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){o=!0;for(let _ of t.hand.values()){let g=e.getJointPose(_,n),m=this._getHandJoint(h,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let f=h.joints["index-finger-tip"],c=h.joints["thumb-tip"],d=f.position.distanceTo(c.position),u=.02,p=.005;h.inputState.pinching&&d>u+p?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&d<=u-p&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Am)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),h!==null&&(h.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Bn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}};var vs=class extends He{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qe,this.environmentIntensity=1,this.environmentRotation=new Qe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var El=new et,Cm=new et,Rm=new Zt,ln=class{constructor(t=new et(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=El.subVectors(n,e).cross(Cm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(El),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Rm.getNormalMatrix(t),s=this.coplanarPoint(El).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ti=new _s,Im=new oe(.5,.5),ro=new et,Ms=class{constructor(t=new ln,e=new ln,n=new ln,s=new ln,r=new ln,o=new ln){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=mn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],h=r[3],f=r[4],c=r[5],d=r[6],u=r[7],p=r[8],_=r[9],g=r[10],m=r[11],b=r[12],v=r[13],x=r[14],E=r[15];if(s[0].setComponents(h-o,u-f,m-p,E-b).normalize(),s[1].setComponents(h+o,u+f,m+p,E+b).normalize(),s[2].setComponents(h+a,u+c,m+_,E+v).normalize(),s[3].setComponents(h-a,u-c,m-_,E-v).normalize(),n)s[4].setComponents(l,d,g,x).normalize(),s[5].setComponents(h-l,u-d,m-g,E-x).normalize();else if(s[4].setComponents(h-l,u-d,m-g,E-x).normalize(),e===mn)s[5].setComponents(h+l,u+d,m+g,E+x).normalize();else if(e===Ks)s[5].setComponents(l,d,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ti.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ti.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ti)}intersectsSprite(t){Ti.center.set(0,0,0);let e=Im.distanceTo(t.center);return Ti.radius=.7071067811865476+e,Ti.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ti)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ro.x=s.normal.x>0?t.max.x:t.min.x,ro.y=s.normal.y>0?t.max.y:t.min.y,ro.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ro)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var rr=class extends je{constructor(t,e,n=pi,s,r,o,a=cn,l=cn,h,f=ps,c=1){if(f!==ps&&f!==Es)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:c};super(d,s,r,o,a,l,f,n,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new gs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},or=class extends je{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var Ii=class i extends xn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),h=a+1,f=l+1,c=t/a,d=e/l,u=[],p=[],_=[],g=[];for(let m=0;m<f;m++){let b=m*d-o;for(let v=0;v<h;v++){let x=v*c-r;p.push(x,-b,0),_.push(0,0,1),g.push(v/a),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let b=0;b<a;b++){let v=b+h*m,x=b+h*(m+1),E=b+1+h*(m+1),y=b+1+h*m;u.push(v,x,y),u.push(x,E,y)}this.setIndex(u),this.setAttribute("position",new Ke(p,3)),this.setAttribute("normal",new Ke(_,3)),this.setAttribute("uv",new Ke(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var bs=class i extends xn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),h=0,f=[],c=new et,d=new et,u=[],p=[],_=[],g=[];for(let m=0;m<=n;m++){let b=[],v=m/n,x=0;m===0&&o===0?x=.5/e:m===n&&l===Math.PI&&(x=-.5/e);for(let E=0;E<=e;E++){let y=E/e;c.x=-t*Math.cos(s+y*r)*Math.sin(o+v*a),c.y=t*Math.cos(o+v*a),c.z=t*Math.sin(s+y*r)*Math.sin(o+v*a),p.push(c.x,c.y,c.z),d.copy(c).normalize(),_.push(d.x,d.y,d.z),g.push(y+x,1-v),b.push(h++)}f.push(b)}for(let m=0;m<n;m++)for(let b=0;b<e;b++){let v=f[m][b+1],x=f[m][b],E=f[m+1][b],y=f[m+1][b+1];(m!==0||o>0)&&u.push(v,x,y),(m!==n-1||l<Math.PI)&&u.push(x,E,y)}this.setIndex(u),this.setAttribute("position",new Ke(p,3)),this.setAttribute("normal",new Ke(_,3)),this.setAttribute("uv",new Ke(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ar=class extends hi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new te(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Kl,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Mo=class extends hi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Zu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},bo=class extends hi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function oo(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Pm(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Pi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];t:{e:{let o;n:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break e}o=e.length;break n}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break e}o=n,n=0;break n}break t}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},So=class extends Pi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Cl,endingEnd:Cl}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Rl:r=t,a=2*e-n;break;case Il:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Rl:o=t,l=2*n-e;break;case Il:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let h=(n-e)*.5,f=this.valueSize;this._weightPrev=h/(e-a),this._weightNext=h/(l-n),this._offsetPrev=r*f,this._offsetNext=o*f}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,h=l-a,f=this._offsetPrev,c=this._offsetNext,d=this._weightPrev,u=this._weightNext,p=(n-e)/(s-e),_=p*p,g=_*p,m=-d*g+2*d*_-d*p,b=(1+d)*g+(-1.5-2*d)*_+(-.5+d)*p+1,v=(-1-u)*g+(1.5+u)*_+.5*p,x=u*g-u*_;for(let E=0;E!==a;++E)r[E]=m*o[f+E]+b*o[h+E]+v*o[l+E]+x*o[c+E];return r}},wo=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,h=l-a,f=(n-e)/(s-e),c=1-f;for(let d=0;d!==a;++d)r[d]=o[h+d]*c+o[l+d]*f;return r}},To=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},tn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=oo(e,this.TimeBufferType),this.values=oo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:oo(t.times,Array),values:oo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new To(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new wo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new So(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Zs:e=this.InterpolantFactoryMethodDiscrete;break;case fo:e=this.InterpolantFactoryMethodLinear;break;case ao:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Zs;case this.InterpolantFactoryMethodLinear:return fo;case this.InterpolantFactoryMethodSmooth:return ao}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Pm(s))for(let a=0,l=s.length;a!==l;++a){let h=s[a];if(isNaN(h)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,h),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ao,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,h=t[a],f=t[a+1];if(h!==f&&(a!==1||h!==t[0]))if(s)l=!0;else{let c=a*n,d=c-n,u=c+n;for(let p=0;p!==n;++p){let _=e[c+p];if(_!==e[d+p]||_!==e[u+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let c=a*n,d=o*n;for(let u=0;u!==n;++u)e[d+u]=e[c+u]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,h=0;h!==n;++h)e[l+h]=e[a+h];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};tn.prototype.ValueTypeName="";tn.prototype.TimeBufferType=Float32Array;tn.prototype.ValueBufferType=Float32Array;tn.prototype.DefaultInterpolation=fo;var ui=class extends tn{constructor(t,e,n){super(t,e,n)}};ui.prototype.ValueTypeName="bool";ui.prototype.ValueBufferType=Array;ui.prototype.DefaultInterpolation=Zs;ui.prototype.InterpolantFactoryMethodLinear=void 0;ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Eo=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}};Eo.prototype.ValueTypeName="color";var Ao=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}};Ao.prototype.ValueTypeName="number";var Co=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),h=t*a;for(let f=h+a;h!==f;h+=4)Hn.slerpFlat(r,0,o,h-a,o,h,l);return r}},lr=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Co(this.times,this.values,this.getValueSize(),t)}};lr.prototype.ValueTypeName="quaternion";lr.prototype.InterpolantFactoryMethodSmooth=void 0;var di=class extends tn{constructor(t,e,n){super(t,e,n)}};di.prototype.ValueTypeName="string";di.prototype.ValueBufferType=Array;di.prototype.DefaultInterpolation=Zs;di.prototype.InterpolantFactoryMethodLinear=void 0;di.prototype.InterpolantFactoryMethodSmooth=void 0;var Ro=class extends tn{constructor(t,e,n,s){super(t,e,n,s)}};Ro.prototype.ValueTypeName="vector";var Io=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,h=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(f){a++,r===!1&&s.onStart!==void 0&&s.onStart(f,o,a),r=!0},this.itemEnd=function(f){o++,s.onProgress!==void 0&&s.onProgress(f,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,c){return h.push(f,c),this},this.removeHandler=function(f){let c=h.indexOf(f);return c!==-1&&h.splice(c,2),this},this.getHandler=function(f){for(let c=0,d=h.length;c<d;c+=2){let u=h[c],p=h[c+1];if(u.global&&(u.lastIndex=0),u.test(f))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},cd=new Io,Po=class{constructor(t){this.manager=t!==void 0?t:cd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Po.DEFAULT_MATERIAL_NAME="__DEFAULT";var Lo=class extends He{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new te(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var Al=new Ae,gu=new et,_u=new et,Dl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new oe(512,512),this.mapType=vn,this.map=null,this.mapPass=null,this.matrix=new Ae,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ms,this._frameExtents=new oe(1,1),this._viewportCount=1,this._viewports=[new be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;gu.setFromMatrixPosition(t.matrixWorld),e.position.copy(gu),_u.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(_u),e.updateMatrixWorld(),Al.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Al,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Al)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Li=class extends ir{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,o=r+h*this.view.width,a-=f*this.view.offsetY,l=a-f*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ul=class extends Dl{constructor(){super(new Li(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},cr=class extends Lo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(He.DEFAULT_UP),this.updateMatrix(),this.target=new He,this.shadow=new Ul}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Do=class extends Xe{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var nc="\\[\\]\\.:\\/",Lm=new RegExp("["+nc+"]","g"),ic="[^"+nc+"]",Dm="[^"+nc.replace("\\.","")+"]",Um=/((?:WC+[\/:])*)/.source.replace("WC",ic),Fm=/(WCOD+)?/.source.replace("WCOD",Dm),Nm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ic),Om=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ic),Bm=new RegExp("^"+Um+Fm+Nm+Om+"$"),km=["material","materials","bones","map"],Fl=class{constructor(t,e,n){let s=n||_e.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},_e=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Lm,"")}static parseTrackName(t){let e=Bm.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);km.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let f=0;f<t.length;f++)if(t[f].name===h){h=f;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(h!==void 0){if(t[h]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[h]}}let o=t[s];if(o===void 0){let h=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_e.Composite=Fl;_e.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_e.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_e.prototype.GetterByBindingType=[_e.prototype._getValue_direct,_e.prototype._getValue_array,_e.prototype._getValue_arrayElement,_e.prototype._getValue_toArray];_e.prototype.SetterByBindingTypeAndVersioning=[[_e.prototype._setValue_direct,_e.prototype._setValue_direct_setNeedsUpdate,_e.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_array,_e.prototype._setValue_array_setNeedsUpdate,_e.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_arrayElement,_e.prototype._setValue_arrayElement_setNeedsUpdate,_e.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_fromArray,_e.prototype._setValue_fromArray_setNeedsUpdate,_e.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var EM=new Float32Array(1);function sc(i,t,e,n){let s=zm(n);switch(e){case Yl:return i*t;case Zl:return i*t/s.components*s.byteLength;case Yo:return i*t/s.components*s.byteLength;case Jl:return i*t*2/s.components*s.byteLength;case $o:return i*t*2/s.components*s.byteLength;case $l:return i*t*3/s.components*s.byteLength;case hn:return i*t*4/s.components*s.byteLength;case Zo:return i*t*4/s.components*s.byteLength;case dr:case fr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case pr:case mr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ko:case Qo:return Math.max(i,16)*Math.max(t,8)/4;case Jo:case jo:return Math.max(i,8)*Math.max(t,8)/2;case ta:case ea:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case na:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ia:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case sa:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ra:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case oa:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case aa:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case la:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ca:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ha:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ua:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case da:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case fa:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case pa:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case ma:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ga:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case _a:case xa:case ya:return Math.ceil(i/4)*Math.ceil(t/4)*16;case va:case Ma:return Math.ceil(i/4)*Math.ceil(t/4)*8;case ba:case Sa:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function zm(i){switch(i){case vn:case Gl:return{byteLength:1,components:1};case Ss:case Wl:case ws:return{byteLength:2,components:1};case Xo:case qo:return{byteLength:2,components:4};case pi:case Wo:case Rn:return{byteLength:4,components:1};case Xl:case ql:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Dd(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Hm(i){let t=new WeakMap;function e(a,l){let h=a.array,f=a.usage,c=h.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,h,f),a.onUploadCallback();let u;if(h instanceof Float32Array)u=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)u=i.HALF_FLOAT;else if(h instanceof Uint16Array)a.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)u=i.SHORT;else if(h instanceof Uint32Array)u=i.UNSIGNED_INT;else if(h instanceof Int32Array)u=i.INT;else if(h instanceof Int8Array)u=i.BYTE;else if(h instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:u,bytesPerElement:h.BYTES_PER_ELEMENT,version:a.version,size:c}}function n(a,l,h){let f=l.array,c=l.updateRanges;if(i.bindBuffer(h,a),c.length===0)i.bufferSubData(h,0,f);else{c.sort((u,p)=>u.start-p.start);let d=0;for(let u=1;u<c.length;u++){let p=c[d],_=c[u];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++d,c[d]=_)}c.length=d+1;for(let u=0,p=c.length;u<p;u++){let _=c[u];i.bufferSubData(h,_.start*f.BYTES_PER_ELEMENT,f,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let f=t.get(a);(!f||f.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let h=t.get(a);if(h===void 0)t.set(a,e(a,l));else if(h.version<a.version){if(h.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,a,l),h.version=a.version}}return{get:s,remove:r,update:o}}var Gm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Wm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Xm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,qm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ym=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,$m=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Zm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Jm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Km=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,jm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Qm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,t0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,e0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,n0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,i0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,s0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,r0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,o0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,a0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,l0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,c0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,h0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,u0=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,d0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,f0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,p0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,m0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,g0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,_0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,x0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,y0="gl_FragColor = linearToOutputTexel( gl_FragColor );",v0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,M0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,b0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,S0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,w0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,T0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,E0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,A0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,C0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,R0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,I0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,P0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,L0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,D0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,U0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,F0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,N0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,O0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,B0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,k0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,z0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,V0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,H0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,G0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,W0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,X0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,q0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Y0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Z0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,J0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,K0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,j0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Q0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,eg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ng=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ig=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,rg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,og=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ag=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,lg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ug=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,dg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,fg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,pg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,mg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,gg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_g=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,xg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,yg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Mg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,bg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Sg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Tg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Eg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ag=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Cg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Rg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ig=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Pg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Lg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Dg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ug=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Fg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ng=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Og=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Bg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Vg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Hg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Gg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Yg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$g=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Zg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Jg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Kg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,jg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Qg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,t_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,e_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,n_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,i_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,r_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,o_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,a_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,c_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,h_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,u_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,d_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,f_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,p_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,m_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,__=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,x_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,y_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,v_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,M_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Kt={alphahash_fragment:Gm,alphahash_pars_fragment:Wm,alphamap_fragment:Xm,alphamap_pars_fragment:qm,alphatest_fragment:Ym,alphatest_pars_fragment:$m,aomap_fragment:Zm,aomap_pars_fragment:Jm,batching_pars_vertex:Km,batching_vertex:jm,begin_vertex:Qm,beginnormal_vertex:t0,bsdfs:e0,iridescence_fragment:n0,bumpmap_pars_fragment:i0,clipping_planes_fragment:s0,clipping_planes_pars_fragment:r0,clipping_planes_pars_vertex:o0,clipping_planes_vertex:a0,color_fragment:l0,color_pars_fragment:c0,color_pars_vertex:h0,color_vertex:u0,common:d0,cube_uv_reflection_fragment:f0,defaultnormal_vertex:p0,displacementmap_pars_vertex:m0,displacementmap_vertex:g0,emissivemap_fragment:_0,emissivemap_pars_fragment:x0,colorspace_fragment:y0,colorspace_pars_fragment:v0,envmap_fragment:M0,envmap_common_pars_fragment:b0,envmap_pars_fragment:S0,envmap_pars_vertex:w0,envmap_physical_pars_fragment:F0,envmap_vertex:T0,fog_vertex:E0,fog_pars_vertex:A0,fog_fragment:C0,fog_pars_fragment:R0,gradientmap_pars_fragment:I0,lightmap_pars_fragment:P0,lights_lambert_fragment:L0,lights_lambert_pars_fragment:D0,lights_pars_begin:U0,lights_toon_fragment:N0,lights_toon_pars_fragment:O0,lights_phong_fragment:B0,lights_phong_pars_fragment:k0,lights_physical_fragment:z0,lights_physical_pars_fragment:V0,lights_fragment_begin:H0,lights_fragment_maps:G0,lights_fragment_end:W0,logdepthbuf_fragment:X0,logdepthbuf_pars_fragment:q0,logdepthbuf_pars_vertex:Y0,logdepthbuf_vertex:$0,map_fragment:Z0,map_pars_fragment:J0,map_particle_fragment:K0,map_particle_pars_fragment:j0,metalnessmap_fragment:Q0,metalnessmap_pars_fragment:tg,morphinstance_vertex:eg,morphcolor_vertex:ng,morphnormal_vertex:ig,morphtarget_pars_vertex:sg,morphtarget_vertex:rg,normal_fragment_begin:og,normal_fragment_maps:ag,normal_pars_fragment:lg,normal_pars_vertex:cg,normal_vertex:hg,normalmap_pars_fragment:ug,clearcoat_normal_fragment_begin:dg,clearcoat_normal_fragment_maps:fg,clearcoat_pars_fragment:pg,iridescence_pars_fragment:mg,opaque_fragment:gg,packing:_g,premultiplied_alpha_fragment:xg,project_vertex:yg,dithering_fragment:vg,dithering_pars_fragment:Mg,roughnessmap_fragment:bg,roughnessmap_pars_fragment:Sg,shadowmap_pars_fragment:wg,shadowmap_pars_vertex:Tg,shadowmap_vertex:Eg,shadowmask_pars_fragment:Ag,skinbase_vertex:Cg,skinning_pars_vertex:Rg,skinning_vertex:Ig,skinnormal_vertex:Pg,specularmap_fragment:Lg,specularmap_pars_fragment:Dg,tonemapping_fragment:Ug,tonemapping_pars_fragment:Fg,transmission_fragment:Ng,transmission_pars_fragment:Og,uv_pars_fragment:Bg,uv_pars_vertex:kg,uv_vertex:zg,worldpos_vertex:Vg,background_vert:Hg,background_frag:Gg,backgroundCube_vert:Wg,backgroundCube_frag:Xg,cube_vert:qg,cube_frag:Yg,depth_vert:$g,depth_frag:Zg,distanceRGBA_vert:Jg,distanceRGBA_frag:Kg,equirect_vert:jg,equirect_frag:Qg,linedashed_vert:t_,linedashed_frag:e_,meshbasic_vert:n_,meshbasic_frag:i_,meshlambert_vert:s_,meshlambert_frag:r_,meshmatcap_vert:o_,meshmatcap_frag:a_,meshnormal_vert:l_,meshnormal_frag:c_,meshphong_vert:h_,meshphong_frag:u_,meshphysical_vert:d_,meshphysical_frag:f_,meshtoon_vert:p_,meshtoon_frag:m_,points_vert:g_,points_frag:__,shadow_vert:x_,shadow_frag:y_,sprite_vert:v_,sprite_frag:M_},Pt={common:{diffuse:{value:new te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Zt}},envmap:{envMap:{value:null},envMapRotation:{value:new Zt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Zt},normalScale:{value:new oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0},uvTransform:{value:new Zt}},sprite:{diffuse:{value:new te(16777215)},opacity:{value:1},center:{value:new oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}}},In={basic:{uniforms:ke([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.fog]),vertexShader:Kt.meshbasic_vert,fragmentShader:Kt.meshbasic_frag},lambert:{uniforms:ke([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new te(0)}}]),vertexShader:Kt.meshlambert_vert,fragmentShader:Kt.meshlambert_frag},phong:{uniforms:ke([Pt.common,Pt.specularmap,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,Pt.lights,{emissive:{value:new te(0)},specular:{value:new te(1118481)},shininess:{value:30}}]),vertexShader:Kt.meshphong_vert,fragmentShader:Kt.meshphong_frag},standard:{uniforms:ke([Pt.common,Pt.envmap,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.roughnessmap,Pt.metalnessmap,Pt.fog,Pt.lights,{emissive:{value:new te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag},toon:{uniforms:ke([Pt.common,Pt.aomap,Pt.lightmap,Pt.emissivemap,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.gradientmap,Pt.fog,Pt.lights,{emissive:{value:new te(0)}}]),vertexShader:Kt.meshtoon_vert,fragmentShader:Kt.meshtoon_frag},matcap:{uniforms:ke([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,Pt.fog,{matcap:{value:null}}]),vertexShader:Kt.meshmatcap_vert,fragmentShader:Kt.meshmatcap_frag},points:{uniforms:ke([Pt.points,Pt.fog]),vertexShader:Kt.points_vert,fragmentShader:Kt.points_frag},dashed:{uniforms:ke([Pt.common,Pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Kt.linedashed_vert,fragmentShader:Kt.linedashed_frag},depth:{uniforms:ke([Pt.common,Pt.displacementmap]),vertexShader:Kt.depth_vert,fragmentShader:Kt.depth_frag},normal:{uniforms:ke([Pt.common,Pt.bumpmap,Pt.normalmap,Pt.displacementmap,{opacity:{value:1}}]),vertexShader:Kt.meshnormal_vert,fragmentShader:Kt.meshnormal_frag},sprite:{uniforms:ke([Pt.sprite,Pt.fog]),vertexShader:Kt.sprite_vert,fragmentShader:Kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Kt.background_vert,fragmentShader:Kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Zt}},vertexShader:Kt.backgroundCube_vert,fragmentShader:Kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Kt.cube_vert,fragmentShader:Kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Kt.equirect_vert,fragmentShader:Kt.equirect_frag},distanceRGBA:{uniforms:ke([Pt.common,Pt.displacementmap,{referencePosition:{value:new et},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Kt.distanceRGBA_vert,fragmentShader:Kt.distanceRGBA_frag},shadow:{uniforms:ke([Pt.lights,Pt.fog,{color:{value:new te(0)},opacity:{value:1}}]),vertexShader:Kt.shadow_vert,fragmentShader:Kt.shadow_frag}};In.physical={uniforms:ke([In.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Zt},clearcoatNormalScale:{value:new oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Zt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Zt},sheen:{value:0},sheenColor:{value:new te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Zt},transmissionSamplerSize:{value:new oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Zt},attenuationDistance:{value:0},attenuationColor:{value:new te(0)},specularColor:{value:new te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Zt},anisotropyVector:{value:new oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Zt}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag};var wa={r:0,b:0,g:0},Ni=new Qe,b_=new Ae;function S_(i,t,e,n,s,r,o){let a=new te(0),l=r===!0?0:1,h,f,c=null,d=0,u=null;function p(v){let x=v.isScene===!0?v.background:null;return x&&x.isTexture&&(x=(v.backgroundBlurriness>0?e:t).get(x)),x}function _(v){let x=!1,E=p(v);E===null?m(a,l):E&&E.isColor&&(m(E,1),x=!0);let y=i.xr.getEnvironmentBlendMode();y==="additive"?n.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(v,x){let E=p(x);E&&(E.isCubeTexture||E.mapping===hr)?(f===void 0&&(f=new Ue(new xs(1,1,1),new yn({name:"BackgroundCubeMaterial",uniforms:Fi(In.backgroundCube.uniforms),vertexShader:In.backgroundCube.vertexShader,fragmentShader:In.backgroundCube.fragmentShader,side:Fe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(y,A,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(f)),Ni.copy(x.backgroundRotation),Ni.x*=-1,Ni.y*=-1,Ni.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Ni.y*=-1,Ni.z*=-1),f.material.uniforms.envMap.value=E,f.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(b_.makeRotationFromEuler(Ni)),f.material.toneMapped=ie.getTransfer(E.colorSpace)!==he,(c!==E||d!==E.version||u!==i.toneMapping)&&(f.material.needsUpdate=!0,c=E,d=E.version,u=i.toneMapping),f.layers.enableAll(),v.unshift(f,f.geometry,f.material,0,0,null)):E&&E.isTexture&&(h===void 0&&(h=new Ue(new Ii(2,2),new yn({name:"BackgroundMaterial",uniforms:Fi(In.background.uniforms),vertexShader:In.background.vertexShader,fragmentShader:In.background.fragmentShader,side:zn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),Object.defineProperty(h.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(h)),h.material.uniforms.t2D.value=E,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.toneMapped=ie.getTransfer(E.colorSpace)!==he,E.matrixAutoUpdate===!0&&E.updateMatrix(),h.material.uniforms.uvTransform.value.copy(E.matrix),(c!==E||d!==E.version||u!==i.toneMapping)&&(h.material.needsUpdate=!0,c=E,d=E.version,u=i.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null))}function m(v,x){v.getRGB(wa,ec(i)),n.buffers.color.setClear(wa.r,wa.g,wa.b,x,o)}function b(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,x=1){a.set(v),l=x,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,m(a,l)},render:_,addToRenderList:g,dispose:b}}function w_(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(S,I,k,z,B){let U=!1,N=c(z,k,I);r!==N&&(r=N,h(r.object)),U=u(S,z,k,B),U&&p(S,z,k,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,x(S,I,k,z),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return i.createVertexArray()}function h(S){return i.bindVertexArray(S)}function f(S){return i.deleteVertexArray(S)}function c(S,I,k){let z=k.wireframe===!0,B=n[S.id];B===void 0&&(B={},n[S.id]=B);let U=B[I.id];U===void 0&&(U={},B[I.id]=U);let N=U[z];return N===void 0&&(N=d(l()),U[z]=N),N}function d(S){let I=[],k=[],z=[];for(let B=0;B<e;B++)I[B]=0,k[B]=0,z[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:k,attributeDivisors:z,object:S,attributes:{},index:null}}function u(S,I,k,z){let B=r.attributes,U=I.attributes,N=0,F=k.getAttributes();for(let D in F)if(F[D].location>=0){let q=B[D],mt=U[D];if(mt===void 0&&(D==="instanceMatrix"&&S.instanceMatrix&&(mt=S.instanceMatrix),D==="instanceColor"&&S.instanceColor&&(mt=S.instanceColor)),q===void 0||q.attribute!==mt||mt&&q.data!==mt.data)return!0;N++}return r.attributesNum!==N||r.index!==z}function p(S,I,k,z){let B={},U=I.attributes,N=0,F=k.getAttributes();for(let D in F)if(F[D].location>=0){let q=U[D];q===void 0&&(D==="instanceMatrix"&&S.instanceMatrix&&(q=S.instanceMatrix),D==="instanceColor"&&S.instanceColor&&(q=S.instanceColor));let mt={};mt.attribute=q,q&&q.data&&(mt.data=q.data),B[D]=mt,N++}r.attributes=B,r.attributesNum=N,r.index=z}function _(){let S=r.newAttributes;for(let I=0,k=S.length;I<k;I++)S[I]=0}function g(S){m(S,0)}function m(S,I){let k=r.newAttributes,z=r.enabledAttributes,B=r.attributeDivisors;k[S]=1,z[S]===0&&(i.enableVertexAttribArray(S),z[S]=1),B[S]!==I&&(i.vertexAttribDivisor(S,I),B[S]=I)}function b(){let S=r.newAttributes,I=r.enabledAttributes;for(let k=0,z=I.length;k<z;k++)I[k]!==S[k]&&(i.disableVertexAttribArray(k),I[k]=0)}function v(S,I,k,z,B,U,N){N===!0?i.vertexAttribIPointer(S,I,k,B,U):i.vertexAttribPointer(S,I,k,z,B,U)}function x(S,I,k,z){_();let B=z.attributes,U=k.getAttributes(),N=I.defaultAttributeValues;for(let F in U){let D=U[F];if(D.location>=0){let J=B[F];if(J===void 0&&(F==="instanceMatrix"&&S.instanceMatrix&&(J=S.instanceMatrix),F==="instanceColor"&&S.instanceColor&&(J=S.instanceColor)),J!==void 0){let q=J.normalized,mt=J.itemSize,Tt=t.get(J);if(Tt===void 0)continue;let Gt=Tt.buffer,Xt=Tt.type,Dt=Tt.bytesPerElement,G=Xt===i.INT||Xt===i.UNSIGNED_INT||J.gpuType===Wo;if(J.isInterleavedBufferAttribute){let lt=J.data,yt=lt.stride,Lt=J.offset;if(lt.isInstancedInterleavedBuffer){for(let bt=0;bt<D.locationSize;bt++)m(D.location+bt,lt.meshPerAttribute);S.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let bt=0;bt<D.locationSize;bt++)g(D.location+bt);i.bindBuffer(i.ARRAY_BUFFER,Gt);for(let bt=0;bt<D.locationSize;bt++)v(D.location+bt,mt/D.locationSize,Xt,q,yt*Dt,(Lt+mt/D.locationSize*bt)*Dt,G)}else{if(J.isInstancedBufferAttribute){for(let lt=0;lt<D.locationSize;lt++)m(D.location+lt,J.meshPerAttribute);S.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let lt=0;lt<D.locationSize;lt++)g(D.location+lt);i.bindBuffer(i.ARRAY_BUFFER,Gt);for(let lt=0;lt<D.locationSize;lt++)v(D.location+lt,mt/D.locationSize,Xt,q,mt*Dt,mt/D.locationSize*lt*Dt,G)}}else if(N!==void 0){let q=N[F];if(q!==void 0)switch(q.length){case 2:i.vertexAttrib2fv(D.location,q);break;case 3:i.vertexAttrib3fv(D.location,q);break;case 4:i.vertexAttrib4fv(D.location,q);break;default:i.vertexAttrib1fv(D.location,q)}}}}b()}function E(){P();for(let S in n){let I=n[S];for(let k in I){let z=I[k];for(let B in z)f(z[B].object),delete z[B];delete I[k]}delete n[S]}}function y(S){if(n[S.id]===void 0)return;let I=n[S.id];for(let k in I){let z=I[k];for(let B in z)f(z[B].object),delete z[B];delete I[k]}delete n[S.id]}function A(S){for(let I in n){let k=n[I];if(k[S.id]===void 0)continue;let z=k[S.id];for(let B in z)f(z[B].object),delete z[B];delete k[S.id]}}function P(){M(),o=!0,r!==s&&(r=s,h(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:M,dispose:E,releaseStatesOfGeometry:y,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:g,disableUnusedAttributes:b}}function T_(i,t,e){let n;function s(h){n=h}function r(h,f){i.drawArrays(n,h,f),e.update(f,n,1)}function o(h,f,c){c!==0&&(i.drawArraysInstanced(n,h,f,c),e.update(f,n,c))}function a(h,f,c){if(c===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,h,0,f,0,c);let u=0;for(let p=0;p<c;p++)u+=f[p];e.update(u,n,1)}function l(h,f,c,d){if(c===0)return;let u=t.get("WEBGL_multi_draw");if(u===null)for(let p=0;p<h.length;p++)o(h[p],f[p],d[p]);else{u.multiDrawArraysInstancedWEBGL(n,h,0,f,0,d,0,c);let p=0;for(let _=0;_<c;_++)p+=f[_]*d[_];e.update(p,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function E_(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==hn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let P=A===ws&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==vn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Rn&&!P)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=e.precision!==void 0?e.precision:"highp",f=l(h);f!==h&&(console.warn("THREE.WebGLRenderer:",h,"not supported, using",f,"instead."),h=f);let c=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=p>0,y=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:h,logarithmicDepthBuffer:c,reversedDepthBuffer:d,maxTextures:u,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:E,maxSamples:y}}function A_(i){let t=this,e=null,n=0,s=!1,r=!1,o=new ln,a=new Zt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(c,d){let u=c.length!==0||d||n!==0||s;return s=d,n=c.length,u},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(c,d){e=f(c,d,0)},this.setState=function(c,d,u){let p=c.clippingPlanes,_=c.clipIntersection,g=c.clipShadows,m=i.get(c);if(!s||p===null||p.length===0||r&&!g)r?f(null):h();else{let b=r?0:n,v=b*4,x=m.clippingState||null;l.value=x,x=f(p,d,v,u);for(let E=0;E!==v;++E)x[E]=e[E];m.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function h(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function f(c,d,u,p){let _=c!==null?c.length:0,g=null;if(_!==0){if(g=l.value,p!==!0||g===null){let m=u+_*4,b=d.matrixWorldInverse;a.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let v=0,x=u;v!==_;++v,x+=4)o.copy(c[v]).applyMatrix4(b,a),o.normal.toArray(g,x),g[x+3]=o.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function C_(i){let t=new WeakMap;function e(o,a){return a===Vo?o.mapping=Di:a===Ho&&(o.mapping=Ui),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Vo||a===Ho)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let h=new vo(l.height);return h.fromEquirectangularTexture(i,o),t.set(o,h),o.addEventListener("dispose",s),e(h.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Cs=4,hd=[.125,.215,.35,.446,.526,.582],ki=20,rc=new Li,ud=new te,oc=null,ac=0,lc=0,cc=!1,Bi=(1+Math.sqrt(5))/2,As=1/Bi,dd=[new et(-Bi,As,0),new et(Bi,As,0),new et(-As,0,Bi),new et(As,0,Bi),new et(0,Bi,-As),new et(0,Bi,As),new et(-1,1,-1),new et(1,1,-1),new et(-1,1,1),new et(1,1,1)],R_=new et,Is=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=R_}=r;oc=this._renderer.getRenderTarget(),ac=this._renderer.getActiveCubeFace(),lc=this._renderer.getActiveMipmapLevel(),cc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=md(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=pd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(oc,ac,lc),this._renderer.xr.enabled=cc,t.scissorTest=!1,Ta(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Di||t.mapping===Ui?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),oc=this._renderer.getRenderTarget(),ac=this._renderer.getActiveCubeFace(),lc=this._renderer.getActiveMipmapLevel(),cc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:gn,minFilter:gn,generateMipmaps:!1,type:ws,format:hn,colorSpace:Ri,depthBuffer:!1},s=fd(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=fd(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=I_(r)),this._blurMaterial=P_(r,t,e)}return s}_compileMaterial(t){let e=new Ue(this._lodPlanes[0],t);this._renderer.compile(e,rc)}_sceneToCubeUV(t,e,n,s,r){let l=new Xe(90,1,e,n),h=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],c=this._renderer,d=c.autoClear,u=c.toneMapping;c.getClearColor(ud),c.toneMapping=Xn,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(s),c.clearDepth(),c.setRenderTarget(null));let _=new Gn({name:"PMREM.Background",side:Fe,depthWrite:!1,depthTest:!1}),g=new Ue(new xs,_),m=!1,b=t.background;b?b.isColor&&(_.color.copy(b),t.background=null,m=!0):(_.color.copy(ud),m=!0);for(let v=0;v<6;v++){let x=v%3;x===0?(l.up.set(0,h[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[v],r.y,r.z)):x===1?(l.up.set(0,0,h[v]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[v],r.z)):(l.up.set(0,h[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[v]));let E=this._cubeSize;Ta(s,x*E,v>2?E:0,E,E),c.setRenderTarget(s),m&&c.render(g,l),c.render(t,l)}g.geometry.dispose(),g.material.dispose(),c.toneMapping=u,c.autoClear=d,t.background=b}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Di||t.mapping===Ui;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=md()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=pd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Ue(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;Ta(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,rc)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=dd[(s-r-1)%dd.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let l=this._renderer,h=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let f=3,c=new Ue(this._lodPlanes[s],h),d=h.uniforms,u=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*ki-1),_=r/p,g=isFinite(r)?1+Math.floor(f*_):ki;g>ki&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${ki}`);let m=[],b=0;for(let A=0;A<ki;++A){let P=A/_,M=Math.exp(-P*P/2);m.push(M),A===0?b+=M:A<g&&(b+=2*M)}for(let A=0;A<m.length;A++)m[A]=m[A]/b;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=m,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:v}=this;d.dTheta.value=p,d.mipInt.value=v-n;let x=this._sizeLods[s],E=3*x*(s>v-Cs?s-v+Cs:0),y=4*(this._cubeSize-x);Ta(e,E,y,3*x,2*x),l.setRenderTarget(e),l.render(c,rc)}};function I_(i){let t=[],e=[],n=[],s=i,r=i-Cs+1+hd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>i-Cs?l=hd[o-i+Cs-1]:o===0&&(l=0),n.push(l);let h=1/(a-2),f=-h,c=1+h,d=[f,f,c,f,c,c,f,f,c,c,f,c],u=6,p=6,_=3,g=2,m=1,b=new Float32Array(_*p*u),v=new Float32Array(g*p*u),x=new Float32Array(m*p*u);for(let y=0;y<u;y++){let A=y%3*2/3-1,P=y>2?0:-1,M=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];b.set(M,_*p*y),v.set(d,g*p*y);let S=[y,y,y,y,y,y];x.set(S,m*p*y)}let E=new xn;E.setAttribute("position",new Be(b,_)),E.setAttribute("uv",new Be(v,g)),E.setAttribute("faceIndex",new Be(x,m)),t.push(E),s>Cs&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function fd(i,t,e){let n=new An(i,t,e);return n.texture.mapping=hr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ta(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function P_(i,t,e){let n=new Float32Array(ki),s=new et(0,1,0);return new yn({name:"SphericalGaussianBlur",defines:{n:ki,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:yc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Wn,depthTest:!1,depthWrite:!1})}function pd(){return new yn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:yc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Wn,depthTest:!1,depthWrite:!1})}function md(){return new yn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:yc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Wn,depthTest:!1,depthWrite:!1})}function yc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function L_(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let l=a.mapping,h=l===Vo||l===Ho,f=l===Di||l===Ui;if(h||f){let c=t.get(a),d=c!==void 0?c.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new Is(i)),c=h?e.fromEquirectangular(a,c):e.fromCubemap(a,c),c.texture.pmremVersion=a.pmremVersion,t.set(a,c),c.texture;if(c!==void 0)return c.texture;{let u=a.image;return h&&u&&u.height>0||f&&u&&s(u)?(e===null&&(e=new Is(i)),c=h?e.fromEquirectangular(a):e.fromCubemap(a),c.texture.pmremVersion=a.pmremVersion,t.set(a,c),a.addEventListener("dispose",r),c.texture):null}}}return a}function s(a){let l=0,h=6;for(let f=0;f<h;f++)a[f]!==void 0&&l++;return l===h}function r(a){let l=a.target;l.removeEventListener("dispose",r);let h=t.get(l);h!==void 0&&(t.delete(l),h.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function D_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ms("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function U_(i,t,e,n){let s={},r=new WeakMap;function o(c){let d=c.target;d.index!==null&&t.remove(d.index);for(let p in d.attributes)t.remove(d.attributes[p]);d.removeEventListener("dispose",o),delete s[d.id];let u=r.get(d);u&&(t.remove(u),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(c,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function l(c){let d=c.attributes;for(let u in d)t.update(d[u],i.ARRAY_BUFFER)}function h(c){let d=[],u=c.index,p=c.attributes.position,_=0;if(u!==null){let b=u.array;_=u.version;for(let v=0,x=b.length;v<x;v+=3){let E=b[v+0],y=b[v+1],A=b[v+2];d.push(E,y,y,A,A,E)}}else if(p!==void 0){let b=p.array;_=p.version;for(let v=0,x=b.length/3-1;v<x;v+=3){let E=v+0,y=v+1,A=v+2;d.push(E,y,y,A,A,E)}}else return;let g=new(tc(d)?nr:er)(d,1);g.version=_;let m=r.get(c);m&&t.remove(m),r.set(c,g)}function f(c){let d=r.get(c);if(d){let u=c.index;u!==null&&d.version<u.version&&h(c)}else h(c);return r.get(c)}return{get:a,update:l,getWireframeAttribute:f}}function F_(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*o),e.update(u,n,1)}function h(d,u,p){p!==0&&(i.drawElementsInstanced(n,u,r,d*o,p),e.update(u,n,p))}function f(d,u,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,p);let g=0;for(let m=0;m<p;m++)g+=u[m];e.update(g,n,1)}function c(d,u,p,_){if(p===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<d.length;m++)h(d[m]/o,u[m],_[m]);else{g.multiDrawElementsInstancedWEBGL(n,u,0,r,d,0,_,0,p);let m=0;for(let b=0;b<p;b++)m+=u[b]*_[b];e.update(m,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=h,this.renderMultiDraw=f,this.renderMultiDrawInstances=c}function N_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function O_(i,t,e){let n=new WeakMap,s=new be;function r(o,a,l){let h=o.morphTargetInfluences,f=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,c=f!==void 0?f.length:0,d=n.get(a);if(d===void 0||d.count!==c){let M=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",M)};d!==void 0&&d.texture.dispose();let u=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],v=0;u===!0&&(v=1),p===!0&&(v=2),_===!0&&(v=3);let x=a.attributes.position.count*v,E=1;x>t.maxTextureSize&&(E=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let y=new Float32Array(x*E*4*c),A=new Qs(y,x,E,c);A.type=Rn,A.needsUpdate=!0;let P=v*4;for(let S=0;S<c;S++){let I=g[S],k=m[S],z=b[S],B=x*E*4*S;for(let U=0;U<I.count;U++){let N=U*P;u===!0&&(s.fromBufferAttribute(I,U),y[B+N+0]=s.x,y[B+N+1]=s.y,y[B+N+2]=s.z,y[B+N+3]=0),p===!0&&(s.fromBufferAttribute(k,U),y[B+N+4]=s.x,y[B+N+5]=s.y,y[B+N+6]=s.z,y[B+N+7]=0),_===!0&&(s.fromBufferAttribute(z,U),y[B+N+8]=s.x,y[B+N+9]=s.y,y[B+N+10]=s.z,y[B+N+11]=z.itemSize===4?s.w:1)}}d={count:c,texture:A,size:new oe(x,E)},n.set(a,d),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let u=0;for(let _=0;_<h.length;_++)u+=h[_];let p=a.morphTargetsRelative?1:1-u;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",h)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function B_(i,t,e,n){let s=new WeakMap;function r(l){let h=n.render.frame,f=l.geometry,c=t.get(l,f);if(s.get(c)!==h&&(t.update(c),s.set(c,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==h&&(d.update(),s.set(d,h))}return c}function o(){s=new WeakMap}function a(l){let h=l.target;h.removeEventListener("dispose",a),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:r,dispose:o}}var Ud=new je,gd=new rr(1,1),Fd=new Qs,Nd=new _o,Od=new sr,_d=[],xd=[],yd=new Float32Array(16),vd=new Float32Array(9),Md=new Float32Array(4);function Ps(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=_d[s];if(r===void 0&&(r=new Float32Array(s),_d[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Pe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Le(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ca(i,t){let e=xd[t];e===void 0&&(e=new Int32Array(t),xd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function k_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function z_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;i.uniform2fv(this.addr,t),Le(e,t)}}function V_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Pe(e,t))return;i.uniform3fv(this.addr,t),Le(e,t)}}function H_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;i.uniform4fv(this.addr,t),Le(e,t)}}function G_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,n))return;Md.set(n),i.uniformMatrix2fv(this.addr,!1,Md),Le(e,n)}}function W_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,n))return;vd.set(n),i.uniformMatrix3fv(this.addr,!1,vd),Le(e,n)}}function X_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,n))return;yd.set(n),i.uniformMatrix4fv(this.addr,!1,yd),Le(e,n)}}function q_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Y_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;i.uniform2iv(this.addr,t),Le(e,t)}}function $_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;i.uniform3iv(this.addr,t),Le(e,t)}}function Z_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;i.uniform4iv(this.addr,t),Le(e,t)}}function J_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function K_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;i.uniform2uiv(this.addr,t),Le(e,t)}}function j_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;i.uniform3uiv(this.addr,t),Le(e,t)}}function Q_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;i.uniform4uiv(this.addr,t),Le(e,t)}}function tx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(gd.compareFunction=jl,r=gd):r=Ud,e.setTexture2D(t||r,s)}function ex(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Nd,s)}function nx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Od,s)}function ix(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Fd,s)}function sx(i){switch(i){case 5126:return k_;case 35664:return z_;case 35665:return V_;case 35666:return H_;case 35674:return G_;case 35675:return W_;case 35676:return X_;case 5124:case 35670:return q_;case 35667:case 35671:return Y_;case 35668:case 35672:return $_;case 35669:case 35673:return Z_;case 5125:return J_;case 36294:return K_;case 36295:return j_;case 36296:return Q_;case 35678:case 36198:case 36298:case 36306:case 35682:return tx;case 35679:case 36299:case 36307:return ex;case 35680:case 36300:case 36308:case 36293:return nx;case 36289:case 36303:case 36311:case 36292:return ix}}function rx(i,t){i.uniform1fv(this.addr,t)}function ox(i,t){let e=Ps(t,this.size,2);i.uniform2fv(this.addr,e)}function ax(i,t){let e=Ps(t,this.size,3);i.uniform3fv(this.addr,e)}function lx(i,t){let e=Ps(t,this.size,4);i.uniform4fv(this.addr,e)}function cx(i,t){let e=Ps(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function hx(i,t){let e=Ps(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function ux(i,t){let e=Ps(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function dx(i,t){i.uniform1iv(this.addr,t)}function fx(i,t){i.uniform2iv(this.addr,t)}function px(i,t){i.uniform3iv(this.addr,t)}function mx(i,t){i.uniform4iv(this.addr,t)}function gx(i,t){i.uniform1uiv(this.addr,t)}function _x(i,t){i.uniform2uiv(this.addr,t)}function xx(i,t){i.uniform3uiv(this.addr,t)}function yx(i,t){i.uniform4uiv(this.addr,t)}function vx(i,t,e){let n=this.cache,s=t.length,r=Ca(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Ud,r[o])}function Mx(i,t,e){let n=this.cache,s=t.length,r=Ca(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Nd,r[o])}function bx(i,t,e){let n=this.cache,s=t.length,r=Ca(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Od,r[o])}function Sx(i,t,e){let n=this.cache,s=t.length,r=Ca(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Fd,r[o])}function wx(i){switch(i){case 5126:return rx;case 35664:return ox;case 35665:return ax;case 35666:return lx;case 35674:return cx;case 35675:return hx;case 35676:return ux;case 5124:case 35670:return dx;case 35667:case 35671:return fx;case 35668:case 35672:return px;case 35669:case 35673:return mx;case 5125:return gx;case 36294:return _x;case 36295:return xx;case 36296:return yx;case 35678:case 36198:case 36298:case 36306:case 35682:return vx;case 35679:case 36299:case 36307:return Mx;case 35680:case 36300:case 36308:case 36293:return bx;case 36289:case 36303:case 36311:case 36292:return Sx}}var uc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=sx(e.type)}},dc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=wx(e.type)}},fc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},hc=/(\w+)(\])?(\[|\.)?/g;function bd(i,t){i.seq.push(t),i.map[t.id]=t}function Tx(i,t,e){let n=i.name,s=n.length;for(hc.lastIndex=0;;){let r=hc.exec(n),o=hc.lastIndex,a=r[1],l=r[2]==="]",h=r[3];if(l&&(a=a|0),h===void 0||h==="["&&o+2===s){bd(e,h===void 0?new uc(a,i,t):new dc(a,i,t));break}else{let c=e.map[a];c===void 0&&(c=new fc(a),bd(e,c)),e=c}}}var Rs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Tx(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Sd(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Ex=37297,Ax=0;function Cx(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var wd=new Zt;function Rx(i){ie._getMatrix(wd,ie.workingColorSpace,i);let t=`mat3( ${wd.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(i)){case Js:return[t,"LinearTransferOETF"];case he:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Td(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Cx(i.getShaderSource(t),a)}else return r}function Ix(i,t){let e=Rx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Px(i,t){let e;switch(t){case Vu:e="Linear";break;case Hu:e="Reinhard";break;case Gu:e="Cineon";break;case Wu:e="ACESFilmic";break;case qu:e="AgX";break;case Yu:e="Neutral";break;case Xu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ea=new et;function Lx(){ie.getLuminanceCoefficients(Ea);let i=Ea.x.toFixed(4),t=Ea.y.toFixed(4),e=Ea.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Dx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_r).join(`
`)}function Ux(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Fx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function _r(i){return i!==""}function Ed(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ad(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Nx=/^[ \t]*#include +<([\w\d./]+)>/gm;function pc(i){return i.replace(Nx,Bx)}var Ox=new Map;function Bx(i,t){let e=Kt[t];if(e===void 0){let n=Ox.get(t);if(n!==void 0)e=Kt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return pc(e)}var kx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Cd(i){return i.replace(kx,zx)}function zx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Rd(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Vx(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Ol?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===vu?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Cn&&(t="SHADOWMAP_TYPE_VSM"),t}function Hx(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Di:case Ui:t="ENVMAP_TYPE_CUBE";break;case hr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Gx(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Ui&&(t="ENVMAP_MODE_REFRACTION"),t}function Wx(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Vl:t="ENVMAP_BLENDING_MULTIPLY";break;case ku:t="ENVMAP_BLENDING_MIX";break;case zu:t="ENVMAP_BLENDING_ADD";break}return t}function Xx(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function qx(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Vx(e),h=Hx(e),f=Gx(e),c=Wx(e),d=Xx(e),u=Dx(e),p=Ux(r),_=s.createProgram(),g,m,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(_r).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(_r).join(`
`),m.length>0&&(m+=`
`)):(g=[Rd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_r).join(`
`),m=[Rd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMap?"#define "+c:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Xn?"#define TONE_MAPPING":"",e.toneMapping!==Xn?Kt.tonemapping_pars_fragment:"",e.toneMapping!==Xn?Px("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Kt.colorspace_pars_fragment,Ix("linearToOutputTexel",e.outputColorSpace),Lx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(_r).join(`
`)),o=pc(o),o=Ed(o,e),o=Ad(o,e),a=pc(a),a=Ed(a,e),a=Ad(a,e),o=Cd(o),a=Cd(a),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===Ql?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ql?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=b+g+o,x=b+m+a,E=Sd(s,s.VERTEX_SHADER,v),y=Sd(s,s.FRAGMENT_SHADER,x);s.attachShader(_,E),s.attachShader(_,y),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function A(I){if(i.debug.checkShaderErrors){let k=s.getProgramInfoLog(_)||"",z=s.getShaderInfoLog(E)||"",B=s.getShaderInfoLog(y)||"",U=k.trim(),N=z.trim(),F=B.trim(),D=!0,J=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(D=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,E,y);else{let q=Td(s,E,"vertex"),mt=Td(s,y,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+U+`
`+q+`
`+mt)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(N===""||F==="")&&(J=!1);J&&(I.diagnostics={runnable:D,programLog:U,vertexShader:{log:N,prefix:g},fragmentShader:{log:F,prefix:m}})}s.deleteShader(E),s.deleteShader(y),P=new Rs(s,_),M=Fx(s,_)}let P;this.getUniforms=function(){return P===void 0&&A(this),P};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(_,Ex)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ax++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=E,this.fragmentShader=y,this}var Yx=0,mc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new gc(t),e.set(t,n)),n}},gc=class{constructor(t){this.id=Yx++,this.code=t,this.usedTimes=0}};function $x(i,t,e,n,s,r,o){let a=new tr,l=new mc,h=new Set,f=[],c=s.logarithmicDepthBuffer,d=s.vertexTextures,u=s.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return h.add(M),M===0?"uv":`uv${M}`}function g(M,S,I,k,z){let B=k.fog,U=z.geometry,N=M.isMeshStandardMaterial?k.environment:null,F=(M.isMeshStandardMaterial?e:t).get(M.envMap||N),D=F&&F.mapping===hr?F.image.height:null,J=p[M.type];M.precision!==null&&(u=s.getMaxPrecision(M.precision),u!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",u,"instead."));let q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,mt=q!==void 0?q.length:0,Tt=0;U.morphAttributes.position!==void 0&&(Tt=1),U.morphAttributes.normal!==void 0&&(Tt=2),U.morphAttributes.color!==void 0&&(Tt=3);let Gt,Xt,Dt,G;if(J){let wt=In[J];Gt=wt.vertexShader,Xt=wt.fragmentShader}else Gt=M.vertexShader,Xt=M.fragmentShader,l.update(M),Dt=l.getVertexShaderID(M),G=l.getFragmentShaderID(M);let lt=i.getRenderTarget(),yt=i.state.buffers.depth.getReversed(),Lt=z.isInstancedMesh===!0,bt=z.isBatchedMesh===!0,Bt=!!M.map,zt=!!M.matcap,R=!!F,Ut=!!M.aoMap,Mt=!!M.lightMap,ft=!!M.bumpMap,Et=!!M.normalMap,Jt=!!M.displacementMap,At=!!M.emissiveMap,kt=!!M.metalnessMap,pe=!!M.roughnessMap,ee=M.anisotropy>0,L=M.clearcoat>0,T=M.dispersion>0,Q=M.iridescence>0,ot=M.sheen>0,gt=M.transmission>0,ct=ee&&!!M.anisotropyMap,O=L&&!!M.clearcoatMap,W=L&&!!M.clearcoatNormalMap,st=L&&!!M.clearcoatRoughnessMap,Z=Q&&!!M.iridescenceMap,Y=Q&&!!M.iridescenceThicknessMap,tt=ot&&!!M.sheenColorMap,at=ot&&!!M.sheenRoughnessMap,_t=!!M.specularMap,ht=!!M.specularColorMap,ut=!!M.specularIntensityMap,w=gt&&!!M.transmissionMap,H=gt&&!!M.thicknessMap,V=!!M.gradientMap,K=!!M.alphaMap,nt=M.alphaTest>0,j=!!M.alphaHash,dt=!!M.extensions,St=Xn;M.toneMapped&&(lt===null||lt.isXRRenderTarget===!0)&&(St=i.toneMapping);let Ct={shaderID:J,shaderType:M.type,shaderName:M.name,vertexShader:Gt,fragmentShader:Xt,defines:M.defines,customVertexShaderID:Dt,customFragmentShaderID:G,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:u,batching:bt,batchingColor:bt&&z._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&z.instanceColor!==null,instancingMorph:Lt&&z.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:lt===null?i.outputColorSpace:lt.isXRRenderTarget===!0?lt.texture.colorSpace:Ri,alphaToCoverage:!!M.alphaToCoverage,map:Bt,matcap:zt,envMap:R,envMapMode:R&&F.mapping,envMapCubeUVHeight:D,aoMap:Ut,lightMap:Mt,bumpMap:ft,normalMap:Et,displacementMap:d&&Jt,emissiveMap:At,normalMapObjectSpace:Et&&M.normalMapType===Ku,normalMapTangentSpace:Et&&M.normalMapType===Kl,metalnessMap:kt,roughnessMap:pe,anisotropy:ee,anisotropyMap:ct,clearcoat:L,clearcoatMap:O,clearcoatNormalMap:W,clearcoatRoughnessMap:st,dispersion:T,iridescence:Q,iridescenceMap:Z,iridescenceThicknessMap:Y,sheen:ot,sheenColorMap:tt,sheenRoughnessMap:at,specularMap:_t,specularColorMap:ht,specularIntensityMap:ut,transmission:gt,transmissionMap:w,thicknessMap:H,gradientMap:V,opaque:M.transparent===!1&&M.blending===Ai&&M.alphaToCoverage===!1,alphaMap:K,alphaTest:nt,alphaHash:j,combine:M.combine,mapUv:Bt&&_(M.map.channel),aoMapUv:Ut&&_(M.aoMap.channel),lightMapUv:Mt&&_(M.lightMap.channel),bumpMapUv:ft&&_(M.bumpMap.channel),normalMapUv:Et&&_(M.normalMap.channel),displacementMapUv:Jt&&_(M.displacementMap.channel),emissiveMapUv:At&&_(M.emissiveMap.channel),metalnessMapUv:kt&&_(M.metalnessMap.channel),roughnessMapUv:pe&&_(M.roughnessMap.channel),anisotropyMapUv:ct&&_(M.anisotropyMap.channel),clearcoatMapUv:O&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:W&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:Y&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:tt&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:at&&_(M.sheenRoughnessMap.channel),specularMapUv:_t&&_(M.specularMap.channel),specularColorMapUv:ht&&_(M.specularColorMap.channel),specularIntensityMapUv:ut&&_(M.specularIntensityMap.channel),transmissionMapUv:w&&_(M.transmissionMap.channel),thicknessMapUv:H&&_(M.thicknessMap.channel),alphaMapUv:K&&_(M.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Et||ee),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!U.attributes.uv&&(Bt||K),fog:!!B,useFog:M.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:c,reversedDepthBuffer:yt,skinning:z.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:mt,morphTextureStride:Tt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:St,decodeVideoTexture:Bt&&M.map.isVideoTexture===!0&&ie.getTransfer(M.map.colorSpace)===he,decodeVideoTextureEmissive:At&&M.emissiveMap.isVideoTexture===!0&&ie.getTransfer(M.emissiveMap.colorSpace)===he,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===en,flipSided:M.side===Fe,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:dt&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(dt&&M.extensions.multiDraw===!0||bt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Ct.vertexUv1s=h.has(1),Ct.vertexUv2s=h.has(2),Ct.vertexUv3s=h.has(3),h.clear(),Ct}function m(M){let S=[];if(M.shaderID?S.push(M.shaderID):(S.push(M.customVertexShaderID),S.push(M.customFragmentShaderID)),M.defines!==void 0)for(let I in M.defines)S.push(I),S.push(M.defines[I]);return M.isRawShaderMaterial===!1&&(b(S,M),v(S,M),S.push(i.outputColorSpace)),S.push(M.customProgramCacheKey),S.join()}function b(M,S){M.push(S.precision),M.push(S.outputColorSpace),M.push(S.envMapMode),M.push(S.envMapCubeUVHeight),M.push(S.mapUv),M.push(S.alphaMapUv),M.push(S.lightMapUv),M.push(S.aoMapUv),M.push(S.bumpMapUv),M.push(S.normalMapUv),M.push(S.displacementMapUv),M.push(S.emissiveMapUv),M.push(S.metalnessMapUv),M.push(S.roughnessMapUv),M.push(S.anisotropyMapUv),M.push(S.clearcoatMapUv),M.push(S.clearcoatNormalMapUv),M.push(S.clearcoatRoughnessMapUv),M.push(S.iridescenceMapUv),M.push(S.iridescenceThicknessMapUv),M.push(S.sheenColorMapUv),M.push(S.sheenRoughnessMapUv),M.push(S.specularMapUv),M.push(S.specularColorMapUv),M.push(S.specularIntensityMapUv),M.push(S.transmissionMapUv),M.push(S.thicknessMapUv),M.push(S.combine),M.push(S.fogExp2),M.push(S.sizeAttenuation),M.push(S.morphTargetsCount),M.push(S.morphAttributeCount),M.push(S.numDirLights),M.push(S.numPointLights),M.push(S.numSpotLights),M.push(S.numSpotLightMaps),M.push(S.numHemiLights),M.push(S.numRectAreaLights),M.push(S.numDirLightShadows),M.push(S.numPointLightShadows),M.push(S.numSpotLightShadows),M.push(S.numSpotLightShadowsWithMaps),M.push(S.numLightProbes),M.push(S.shadowMapType),M.push(S.toneMapping),M.push(S.numClippingPlanes),M.push(S.numClipIntersection),M.push(S.depthPacking)}function v(M,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),S.gradientMap&&a.enable(22),M.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),M.push(a.mask)}function x(M){let S=p[M.type],I;if(S){let k=In[S];I=ld.clone(k.uniforms)}else I=M.uniforms;return I}function E(M,S){let I;for(let k=0,z=f.length;k<z;k++){let B=f[k];if(B.cacheKey===S){I=B,++I.usedTimes;break}}return I===void 0&&(I=new qx(i,S,M,r),f.push(I)),I}function y(M){if(--M.usedTimes===0){let S=f.indexOf(M);f[S]=f[f.length-1],f.pop(),M.destroy()}}function A(M){l.remove(M)}function P(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:x,acquireProgram:E,releaseProgram:y,releaseShaderCache:A,programs:f,dispose:P}}function Zx(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Jx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Id(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Pd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(c,d,u,p,_,g){let m=i[t];return m===void 0?(m={id:c.id,object:c,geometry:d,material:u,groupOrder:p,renderOrder:c.renderOrder,z:_,group:g},i[t]=m):(m.id=c.id,m.object=c,m.geometry=d,m.material=u,m.groupOrder=p,m.renderOrder=c.renderOrder,m.z=_,m.group=g),t++,m}function a(c,d,u,p,_,g){let m=o(c,d,u,p,_,g);u.transmission>0?n.push(m):u.transparent===!0?s.push(m):e.push(m)}function l(c,d,u,p,_,g){let m=o(c,d,u,p,_,g);u.transmission>0?n.unshift(m):u.transparent===!0?s.unshift(m):e.unshift(m)}function h(c,d){e.length>1&&e.sort(c||Jx),n.length>1&&n.sort(d||Id),s.length>1&&s.sort(d||Id)}function f(){for(let c=t,d=i.length;c<d;c++){let u=i[c];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:f,sort:h}}function Kx(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Pd,i.set(n,[o])):s>=r.length?(o=new Pd,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function jx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new et,color:new te};break;case"SpotLight":e={position:new et,direction:new et,color:new te,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new et,color:new te,distance:0,decay:0};break;case"HemisphereLight":e={direction:new et,skyColor:new te,groundColor:new te};break;case"RectAreaLight":e={color:new te,position:new et,halfWidth:new et,halfHeight:new et};break}return i[t.id]=e,e}}}function Qx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var ty=0;function ey(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function ny(i){let t=new jx,e=Qx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)n.probe.push(new et);let s=new et,r=new Ae,o=new Ae;function a(h){let f=0,c=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let u=0,p=0,_=0,g=0,m=0,b=0,v=0,x=0,E=0,y=0,A=0;h.sort(ey);for(let M=0,S=h.length;M<S;M++){let I=h[M],k=I.color,z=I.intensity,B=I.distance,U=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)f+=k.r*z,c+=k.g*z,d+=k.b*z;else if(I.isLightProbe){for(let N=0;N<9;N++)n.probe[N].addScaledVector(I.sh.coefficients[N],z);A++}else if(I.isDirectionalLight){let N=t.get(I);if(N.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let F=I.shadow,D=e.get(I);D.shadowIntensity=F.intensity,D.shadowBias=F.bias,D.shadowNormalBias=F.normalBias,D.shadowRadius=F.radius,D.shadowMapSize=F.mapSize,n.directionalShadow[u]=D,n.directionalShadowMap[u]=U,n.directionalShadowMatrix[u]=I.shadow.matrix,b++}n.directional[u]=N,u++}else if(I.isSpotLight){let N=t.get(I);N.position.setFromMatrixPosition(I.matrixWorld),N.color.copy(k).multiplyScalar(z),N.distance=B,N.coneCos=Math.cos(I.angle),N.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),N.decay=I.decay,n.spot[_]=N;let F=I.shadow;if(I.map&&(n.spotLightMap[E]=I.map,E++,F.updateMatrices(I),I.castShadow&&y++),n.spotLightMatrix[_]=F.matrix,I.castShadow){let D=e.get(I);D.shadowIntensity=F.intensity,D.shadowBias=F.bias,D.shadowNormalBias=F.normalBias,D.shadowRadius=F.radius,D.shadowMapSize=F.mapSize,n.spotShadow[_]=D,n.spotShadowMap[_]=U,x++}_++}else if(I.isRectAreaLight){let N=t.get(I);N.color.copy(k).multiplyScalar(z),N.halfWidth.set(I.width*.5,0,0),N.halfHeight.set(0,I.height*.5,0),n.rectArea[g]=N,g++}else if(I.isPointLight){let N=t.get(I);if(N.color.copy(I.color).multiplyScalar(I.intensity),N.distance=I.distance,N.decay=I.decay,I.castShadow){let F=I.shadow,D=e.get(I);D.shadowIntensity=F.intensity,D.shadowBias=F.bias,D.shadowNormalBias=F.normalBias,D.shadowRadius=F.radius,D.shadowMapSize=F.mapSize,D.shadowCameraNear=F.camera.near,D.shadowCameraFar=F.camera.far,n.pointShadow[p]=D,n.pointShadowMap[p]=U,n.pointShadowMatrix[p]=I.shadow.matrix,v++}n.point[p]=N,p++}else if(I.isHemisphereLight){let N=t.get(I);N.skyColor.copy(I.color).multiplyScalar(z),N.groundColor.copy(I.groundColor).multiplyScalar(z),n.hemi[m]=N,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Pt.LTC_FLOAT_1,n.rectAreaLTC2=Pt.LTC_FLOAT_2):(n.rectAreaLTC1=Pt.LTC_HALF_1,n.rectAreaLTC2=Pt.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=c,n.ambient[2]=d;let P=n.hash;(P.directionalLength!==u||P.pointLength!==p||P.spotLength!==_||P.rectAreaLength!==g||P.hemiLength!==m||P.numDirectionalShadows!==b||P.numPointShadows!==v||P.numSpotShadows!==x||P.numSpotMaps!==E||P.numLightProbes!==A)&&(n.directional.length=u,n.spot.length=_,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=x+E-y,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=y,n.numLightProbes=A,P.directionalLength=u,P.pointLength=p,P.spotLength=_,P.rectAreaLength=g,P.hemiLength=m,P.numDirectionalShadows=b,P.numPointShadows=v,P.numSpotShadows=x,P.numSpotMaps=E,P.numLightProbes=A,n.version=ty++)}function l(h,f){let c=0,d=0,u=0,p=0,_=0,g=f.matrixWorldInverse;for(let m=0,b=h.length;m<b;m++){let v=h[m];if(v.isDirectionalLight){let x=n.directional[c];x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),c++}else if(v.isSpotLight){let x=n.spot[u];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),u++}else if(v.isRectAreaLight){let x=n.rectArea[p];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),p++}else if(v.isPointLight){let x=n.point[d];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),d++}else if(v.isHemisphereLight){let x=n.hemi[_];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:a,setupView:l,state:n}}function Ld(i){let t=new ny(i),e=[],n=[];function s(f){h.camera=f,e.length=0,n.length=0}function r(f){e.push(f)}function o(f){n.push(f)}function a(){t.setup(e)}function l(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:h,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function iy(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Ld(i),t.set(s,[a])):r>=o.length?(a=new Ld(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var sy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ry=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function oy(i,t,e){let n=new Ms,s=new oe,r=new oe,o=new be,a=new Mo({depthPacking:Ju}),l=new bo,h={},f=e.maxTextureSize,c={[zn]:Fe,[Fe]:zn,[en]:en},d=new yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new oe},radius:{value:4}},vertexShader:sy,fragmentShader:ry}),u=d.clone();u.defines.HORIZONTAL_PASS=1;let p=new xn;p.setAttribute("position",new Be(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Ue(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ol;let m=this.type;this.render=function(y,A,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||y.length===0)return;let M=i.getRenderTarget(),S=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),k=i.state;k.setBlending(Wn),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let z=m!==Cn&&this.type===Cn,B=m===Cn&&this.type!==Cn;for(let U=0,N=y.length;U<N;U++){let F=y[U],D=F.shadow;if(D===void 0){console.warn("THREE.WebGLShadowMap:",F,"has no shadow.");continue}if(D.autoUpdate===!1&&D.needsUpdate===!1)continue;s.copy(D.mapSize);let J=D.getFrameExtents();if(s.multiply(J),r.copy(D.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/J.x),s.x=r.x*J.x,D.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/J.y),s.y=r.y*J.y,D.mapSize.y=r.y)),D.map===null||z===!0||B===!0){let mt=this.type!==Cn?{minFilter:cn,magFilter:cn}:{};D.map!==null&&D.map.dispose(),D.map=new An(s.x,s.y,mt),D.map.texture.name=F.name+".shadowMap",D.camera.updateProjectionMatrix()}i.setRenderTarget(D.map),i.clear();let q=D.getViewportCount();for(let mt=0;mt<q;mt++){let Tt=D.getViewport(mt);o.set(r.x*Tt.x,r.y*Tt.y,r.x*Tt.z,r.y*Tt.w),k.viewport(o),D.updateMatrices(F,mt),n=D.getFrustum(),x(A,P,D.camera,F,this.type)}D.isPointLightShadow!==!0&&this.type===Cn&&b(D,P),D.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(M,S,I)};function b(y,A){let P=t.update(_);d.defines.VSM_SAMPLES!==y.blurSamples&&(d.defines.VSM_SAMPLES=y.blurSamples,u.defines.VSM_SAMPLES=y.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),y.mapPass===null&&(y.mapPass=new An(s.x,s.y)),d.uniforms.shadow_pass.value=y.map.texture,d.uniforms.resolution.value=y.mapSize,d.uniforms.radius.value=y.radius,i.setRenderTarget(y.mapPass),i.clear(),i.renderBufferDirect(A,null,P,d,_,null),u.uniforms.shadow_pass.value=y.mapPass.texture,u.uniforms.resolution.value=y.mapSize,u.uniforms.radius.value=y.radius,i.setRenderTarget(y.map),i.clear(),i.renderBufferDirect(A,null,P,u,_,null)}function v(y,A,P,M){let S=null,I=P.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(I!==void 0)S=I;else if(S=P.isPointLight===!0?l:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let k=S.uuid,z=A.uuid,B=h[k];B===void 0&&(B={},h[k]=B);let U=B[z];U===void 0&&(U=S.clone(),B[z]=U,A.addEventListener("dispose",E)),S=U}if(S.visible=A.visible,S.wireframe=A.wireframe,M===Cn?S.side=A.shadowSide!==null?A.shadowSide:A.side:S.side=A.shadowSide!==null?A.shadowSide:c[A.side],S.alphaMap=A.alphaMap,S.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,S.map=A.map,S.clipShadows=A.clipShadows,S.clippingPlanes=A.clippingPlanes,S.clipIntersection=A.clipIntersection,S.displacementMap=A.displacementMap,S.displacementScale=A.displacementScale,S.displacementBias=A.displacementBias,S.wireframeLinewidth=A.wireframeLinewidth,S.linewidth=A.linewidth,P.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let k=i.properties.get(S);k.light=P}return S}function x(y,A,P,M,S){if(y.visible===!1)return;if(y.layers.test(A.layers)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&S===Cn)&&(!y.frustumCulled||n.intersectsObject(y))){y.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,y.matrixWorld);let z=t.update(y),B=y.material;if(Array.isArray(B)){let U=z.groups;for(let N=0,F=U.length;N<F;N++){let D=U[N],J=B[D.materialIndex];if(J&&J.visible){let q=v(y,J,M,S);y.onBeforeShadow(i,y,A,P,z,q,D),i.renderBufferDirect(P,null,z,q,y,D),y.onAfterShadow(i,y,A,P,z,q,D)}}}else if(B.visible){let U=v(y,B,M,S);y.onBeforeShadow(i,y,A,P,z,U,null),i.renderBufferDirect(P,null,z,U,y,null),y.onAfterShadow(i,y,A,P,z,U,null)}}let k=y.children;for(let z=0,B=k.length;z<B;z++)x(k[z],A,P,M,S)}function E(y){y.target.removeEventListener("dispose",E);for(let P in h){let M=h[P],S=y.target.uuid;S in M&&(M[S].dispose(),delete M[S])}}}var ay={[Uo]:Fo,[No]:ko,[Oo]:zo,[Ci]:Bo,[Fo]:Uo,[ko]:No,[zo]:Oo,[Bo]:Ci};function ly(i,t){function e(){let w=!1,H=new be,V=null,K=new be(0,0,0,0);return{setMask:function(nt){V!==nt&&!w&&(i.colorMask(nt,nt,nt,nt),V=nt)},setLocked:function(nt){w=nt},setClear:function(nt,j,dt,St,Ct){Ct===!0&&(nt*=St,j*=St,dt*=St),H.set(nt,j,dt,St),K.equals(H)===!1&&(i.clearColor(nt,j,dt,St),K.copy(H))},reset:function(){w=!1,V=null,K.set(-1,0,0,0)}}}function n(){let w=!1,H=!1,V=null,K=null,nt=null;return{setReversed:function(j){if(H!==j){let dt=t.get("EXT_clip_control");j?dt.clipControlEXT(dt.LOWER_LEFT_EXT,dt.ZERO_TO_ONE_EXT):dt.clipControlEXT(dt.LOWER_LEFT_EXT,dt.NEGATIVE_ONE_TO_ONE_EXT),H=j;let St=nt;nt=null,this.setClear(St)}},getReversed:function(){return H},setTest:function(j){j?lt(i.DEPTH_TEST):yt(i.DEPTH_TEST)},setMask:function(j){V!==j&&!w&&(i.depthMask(j),V=j)},setFunc:function(j){if(H&&(j=ay[j]),K!==j){switch(j){case Uo:i.depthFunc(i.NEVER);break;case Fo:i.depthFunc(i.ALWAYS);break;case No:i.depthFunc(i.LESS);break;case Ci:i.depthFunc(i.LEQUAL);break;case Oo:i.depthFunc(i.EQUAL);break;case Bo:i.depthFunc(i.GEQUAL);break;case ko:i.depthFunc(i.GREATER);break;case zo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}K=j}},setLocked:function(j){w=j},setClear:function(j){nt!==j&&(H&&(j=1-j),i.clearDepth(j),nt=j)},reset:function(){w=!1,V=null,K=null,nt=null,H=!1}}}function s(){let w=!1,H=null,V=null,K=null,nt=null,j=null,dt=null,St=null,Ct=null;return{setTest:function(wt){w||(wt?lt(i.STENCIL_TEST):yt(i.STENCIL_TEST))},setMask:function(wt){H!==wt&&!w&&(i.stencilMask(wt),H=wt)},setFunc:function(wt,Vt,Ft){(V!==wt||K!==Vt||nt!==Ft)&&(i.stencilFunc(wt,Vt,Ft),V=wt,K=Vt,nt=Ft)},setOp:function(wt,Vt,Ft){(j!==wt||dt!==Vt||St!==Ft)&&(i.stencilOp(wt,Vt,Ft),j=wt,dt=Vt,St=Ft)},setLocked:function(wt){w=wt},setClear:function(wt){Ct!==wt&&(i.clearStencil(wt),Ct=wt)},reset:function(){w=!1,H=null,V=null,K=null,nt=null,j=null,dt=null,St=null,Ct=null}}}let r=new e,o=new n,a=new s,l=new WeakMap,h=new WeakMap,f={},c={},d=new WeakMap,u=[],p=null,_=!1,g=null,m=null,b=null,v=null,x=null,E=null,y=null,A=new te(0,0,0),P=0,M=!1,S=null,I=null,k=null,z=null,B=null,U=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,F=0,D=i.getParameter(i.VERSION);D.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(D)[1]),N=F>=1):D.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(D)[1]),N=F>=2);let J=null,q={},mt=i.getParameter(i.SCISSOR_BOX),Tt=i.getParameter(i.VIEWPORT),Gt=new be().fromArray(mt),Xt=new be().fromArray(Tt);function Dt(w,H,V,K){let nt=new Uint8Array(4),j=i.createTexture();i.bindTexture(w,j),i.texParameteri(w,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(w,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let dt=0;dt<V;dt++)w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY?i.texImage3D(H,0,i.RGBA,1,1,K,0,i.RGBA,i.UNSIGNED_BYTE,nt):i.texImage2D(H+dt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,nt);return j}let G={};G[i.TEXTURE_2D]=Dt(i.TEXTURE_2D,i.TEXTURE_2D,1),G[i.TEXTURE_CUBE_MAP]=Dt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),G[i.TEXTURE_2D_ARRAY]=Dt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),G[i.TEXTURE_3D]=Dt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),lt(i.DEPTH_TEST),o.setFunc(Ci),ft(!1),Et(Nl),lt(i.CULL_FACE),Ut(Wn);function lt(w){f[w]!==!0&&(i.enable(w),f[w]=!0)}function yt(w){f[w]!==!1&&(i.disable(w),f[w]=!1)}function Lt(w,H){return c[w]!==H?(i.bindFramebuffer(w,H),c[w]=H,w===i.DRAW_FRAMEBUFFER&&(c[i.FRAMEBUFFER]=H),w===i.FRAMEBUFFER&&(c[i.DRAW_FRAMEBUFFER]=H),!0):!1}function bt(w,H){let V=u,K=!1;if(w){V=d.get(H),V===void 0&&(V=[],d.set(H,V));let nt=w.textures;if(V.length!==nt.length||V[0]!==i.COLOR_ATTACHMENT0){for(let j=0,dt=nt.length;j<dt;j++)V[j]=i.COLOR_ATTACHMENT0+j;V.length=nt.length,K=!0}}else V[0]!==i.BACK&&(V[0]=i.BACK,K=!0);K&&i.drawBuffers(V)}function Bt(w){return p!==w?(i.useProgram(w),p=w,!0):!1}let zt={[ci]:i.FUNC_ADD,[bu]:i.FUNC_SUBTRACT,[Su]:i.FUNC_REVERSE_SUBTRACT};zt[wu]=i.MIN,zt[Tu]=i.MAX;let R={[Eu]:i.ZERO,[Au]:i.ONE,[Cu]:i.SRC_COLOR,[lo]:i.SRC_ALPHA,[Uu]:i.SRC_ALPHA_SATURATE,[Lu]:i.DST_COLOR,[Iu]:i.DST_ALPHA,[Ru]:i.ONE_MINUS_SRC_COLOR,[co]:i.ONE_MINUS_SRC_ALPHA,[Du]:i.ONE_MINUS_DST_COLOR,[Pu]:i.ONE_MINUS_DST_ALPHA,[Fu]:i.CONSTANT_COLOR,[Nu]:i.ONE_MINUS_CONSTANT_COLOR,[Ou]:i.CONSTANT_ALPHA,[Bu]:i.ONE_MINUS_CONSTANT_ALPHA};function Ut(w,H,V,K,nt,j,dt,St,Ct,wt){if(w===Wn){_===!0&&(yt(i.BLEND),_=!1);return}if(_===!1&&(lt(i.BLEND),_=!0),w!==Mu){if(w!==g||wt!==M){if((m!==ci||x!==ci)&&(i.blendEquation(i.FUNC_ADD),m=ci,x=ci),wt)switch(w){case Ai:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Bl:i.blendFunc(i.ONE,i.ONE);break;case kl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case zl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",w);break}else switch(w){case Ai:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Bl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case kl:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case zl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",w);break}b=null,v=null,E=null,y=null,A.set(0,0,0),P=0,g=w,M=wt}return}nt=nt||H,j=j||V,dt=dt||K,(H!==m||nt!==x)&&(i.blendEquationSeparate(zt[H],zt[nt]),m=H,x=nt),(V!==b||K!==v||j!==E||dt!==y)&&(i.blendFuncSeparate(R[V],R[K],R[j],R[dt]),b=V,v=K,E=j,y=dt),(St.equals(A)===!1||Ct!==P)&&(i.blendColor(St.r,St.g,St.b,Ct),A.copy(St),P=Ct),g=w,M=!1}function Mt(w,H){w.side===en?yt(i.CULL_FACE):lt(i.CULL_FACE);let V=w.side===Fe;H&&(V=!V),ft(V),w.blending===Ai&&w.transparent===!1?Ut(Wn):Ut(w.blending,w.blendEquation,w.blendSrc,w.blendDst,w.blendEquationAlpha,w.blendSrcAlpha,w.blendDstAlpha,w.blendColor,w.blendAlpha,w.premultipliedAlpha),o.setFunc(w.depthFunc),o.setTest(w.depthTest),o.setMask(w.depthWrite),r.setMask(w.colorWrite);let K=w.stencilWrite;a.setTest(K),K&&(a.setMask(w.stencilWriteMask),a.setFunc(w.stencilFunc,w.stencilRef,w.stencilFuncMask),a.setOp(w.stencilFail,w.stencilZFail,w.stencilZPass)),At(w.polygonOffset,w.polygonOffsetFactor,w.polygonOffsetUnits),w.alphaToCoverage===!0?lt(i.SAMPLE_ALPHA_TO_COVERAGE):yt(i.SAMPLE_ALPHA_TO_COVERAGE)}function ft(w){S!==w&&(w?i.frontFace(i.CW):i.frontFace(i.CCW),S=w)}function Et(w){w!==xu?(lt(i.CULL_FACE),w!==I&&(w===Nl?i.cullFace(i.BACK):w===yu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):yt(i.CULL_FACE),I=w}function Jt(w){w!==k&&(N&&i.lineWidth(w),k=w)}function At(w,H,V){w?(lt(i.POLYGON_OFFSET_FILL),(z!==H||B!==V)&&(i.polygonOffset(H,V),z=H,B=V)):yt(i.POLYGON_OFFSET_FILL)}function kt(w){w?lt(i.SCISSOR_TEST):yt(i.SCISSOR_TEST)}function pe(w){w===void 0&&(w=i.TEXTURE0+U-1),J!==w&&(i.activeTexture(w),J=w)}function ee(w,H,V){V===void 0&&(J===null?V=i.TEXTURE0+U-1:V=J);let K=q[V];K===void 0&&(K={type:void 0,texture:void 0},q[V]=K),(K.type!==w||K.texture!==H)&&(J!==V&&(i.activeTexture(V),J=V),i.bindTexture(w,H||G[w]),K.type=w,K.texture=H)}function L(){let w=q[J];w!==void 0&&w.type!==void 0&&(i.bindTexture(w.type,null),w.type=void 0,w.texture=void 0)}function T(){try{i.compressedTexImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function Q(){try{i.compressedTexImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function ot(){try{i.texSubImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function gt(){try{i.texSubImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function ct(){try{i.compressedTexSubImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function O(){try{i.compressedTexSubImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function W(){try{i.texStorage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function st(){try{i.texStorage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function Z(){try{i.texImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function Y(){try{i.texImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}}function tt(w){Gt.equals(w)===!1&&(i.scissor(w.x,w.y,w.z,w.w),Gt.copy(w))}function at(w){Xt.equals(w)===!1&&(i.viewport(w.x,w.y,w.z,w.w),Xt.copy(w))}function _t(w,H){let V=h.get(H);V===void 0&&(V=new WeakMap,h.set(H,V));let K=V.get(w);K===void 0&&(K=i.getUniformBlockIndex(H,w.name),V.set(w,K))}function ht(w,H){let K=h.get(H).get(w);l.get(H)!==K&&(i.uniformBlockBinding(H,K,w.__bindingPointIndex),l.set(H,K))}function ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},J=null,q={},c={},d=new WeakMap,u=[],p=null,_=!1,g=null,m=null,b=null,v=null,x=null,E=null,y=null,A=new te(0,0,0),P=0,M=!1,S=null,I=null,k=null,z=null,B=null,Gt.set(0,0,i.canvas.width,i.canvas.height),Xt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:lt,disable:yt,bindFramebuffer:Lt,drawBuffers:bt,useProgram:Bt,setBlending:Ut,setMaterial:Mt,setFlipSided:ft,setCullFace:Et,setLineWidth:Jt,setPolygonOffset:At,setScissorTest:kt,activeTexture:pe,bindTexture:ee,unbindTexture:L,compressedTexImage2D:T,compressedTexImage3D:Q,texImage2D:Z,texImage3D:Y,updateUBOMapping:_t,uniformBlockBinding:ht,texStorage2D:W,texStorage3D:st,texSubImage2D:ot,texSubImage3D:gt,compressedTexSubImage2D:ct,compressedTexSubImage3D:O,scissor:tt,viewport:at,reset:ut}}function cy(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new oe,f=new WeakMap,c,d=new WeakMap,u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(L,T){return u?new OffscreenCanvas(L,T):js("canvas")}function _(L,T,Q){let ot=1,gt=ee(L);if((gt.width>Q||gt.height>Q)&&(ot=Q/Math.max(gt.width,gt.height)),ot<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let ct=Math.floor(ot*gt.width),O=Math.floor(ot*gt.height);c===void 0&&(c=p(ct,O));let W=T?p(ct,O):c;return W.width=ct,W.height=O,W.getContext("2d").drawImage(L,0,0,ct,O),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+gt.width+"x"+gt.height+") to ("+ct+"x"+O+")."),W}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+gt.width+"x"+gt.height+")."),L;return L}function g(L){return L.generateMipmaps}function m(L){i.generateMipmap(L)}function b(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(L,T,Q,ot,gt=!1){if(L!==null){if(i[L]!==void 0)return i[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let ct=T;if(T===i.RED&&(Q===i.FLOAT&&(ct=i.R32F),Q===i.HALF_FLOAT&&(ct=i.R16F),Q===i.UNSIGNED_BYTE&&(ct=i.R8)),T===i.RED_INTEGER&&(Q===i.UNSIGNED_BYTE&&(ct=i.R8UI),Q===i.UNSIGNED_SHORT&&(ct=i.R16UI),Q===i.UNSIGNED_INT&&(ct=i.R32UI),Q===i.BYTE&&(ct=i.R8I),Q===i.SHORT&&(ct=i.R16I),Q===i.INT&&(ct=i.R32I)),T===i.RG&&(Q===i.FLOAT&&(ct=i.RG32F),Q===i.HALF_FLOAT&&(ct=i.RG16F),Q===i.UNSIGNED_BYTE&&(ct=i.RG8)),T===i.RG_INTEGER&&(Q===i.UNSIGNED_BYTE&&(ct=i.RG8UI),Q===i.UNSIGNED_SHORT&&(ct=i.RG16UI),Q===i.UNSIGNED_INT&&(ct=i.RG32UI),Q===i.BYTE&&(ct=i.RG8I),Q===i.SHORT&&(ct=i.RG16I),Q===i.INT&&(ct=i.RG32I)),T===i.RGB_INTEGER&&(Q===i.UNSIGNED_BYTE&&(ct=i.RGB8UI),Q===i.UNSIGNED_SHORT&&(ct=i.RGB16UI),Q===i.UNSIGNED_INT&&(ct=i.RGB32UI),Q===i.BYTE&&(ct=i.RGB8I),Q===i.SHORT&&(ct=i.RGB16I),Q===i.INT&&(ct=i.RGB32I)),T===i.RGBA_INTEGER&&(Q===i.UNSIGNED_BYTE&&(ct=i.RGBA8UI),Q===i.UNSIGNED_SHORT&&(ct=i.RGBA16UI),Q===i.UNSIGNED_INT&&(ct=i.RGBA32UI),Q===i.BYTE&&(ct=i.RGBA8I),Q===i.SHORT&&(ct=i.RGBA16I),Q===i.INT&&(ct=i.RGBA32I)),T===i.RGB&&(Q===i.UNSIGNED_INT_5_9_9_9_REV&&(ct=i.RGB9_E5),Q===i.UNSIGNED_INT_10F_11F_11F_REV&&(ct=i.R11F_G11F_B10F)),T===i.RGBA){let O=gt?Js:ie.getTransfer(ot);Q===i.FLOAT&&(ct=i.RGBA32F),Q===i.HALF_FLOAT&&(ct=i.RGBA16F),Q===i.UNSIGNED_BYTE&&(ct=O===he?i.SRGB8_ALPHA8:i.RGBA8),Q===i.UNSIGNED_SHORT_4_4_4_4&&(ct=i.RGBA4),Q===i.UNSIGNED_SHORT_5_5_5_1&&(ct=i.RGB5_A1)}return(ct===i.R16F||ct===i.R32F||ct===i.RG16F||ct===i.RG32F||ct===i.RGBA16F||ct===i.RGBA32F)&&t.get("EXT_color_buffer_float"),ct}function x(L,T){let Q;return L?T===null||T===pi||T===Ts?Q=i.DEPTH24_STENCIL8:T===Rn?Q=i.DEPTH32F_STENCIL8:T===Ss&&(Q=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===pi||T===Ts?Q=i.DEPTH_COMPONENT24:T===Rn?Q=i.DEPTH_COMPONENT32F:T===Ss&&(Q=i.DEPTH_COMPONENT16),Q}function E(L,T){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==cn&&L.minFilter!==gn?Math.log2(Math.max(T.width,T.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?T.mipmaps.length:1}function y(L){let T=L.target;T.removeEventListener("dispose",y),P(T),T.isVideoTexture&&f.delete(T)}function A(L){let T=L.target;T.removeEventListener("dispose",A),S(T)}function P(L){let T=n.get(L);if(T.__webglInit===void 0)return;let Q=L.source,ot=d.get(Q);if(ot){let gt=ot[T.__cacheKey];gt.usedTimes--,gt.usedTimes===0&&M(L),Object.keys(ot).length===0&&d.delete(Q)}n.remove(L)}function M(L){let T=n.get(L);i.deleteTexture(T.__webglTexture);let Q=L.source,ot=d.get(Q);delete ot[T.__cacheKey],o.memory.textures--}function S(L){let T=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let ot=0;ot<6;ot++){if(Array.isArray(T.__webglFramebuffer[ot]))for(let gt=0;gt<T.__webglFramebuffer[ot].length;gt++)i.deleteFramebuffer(T.__webglFramebuffer[ot][gt]);else i.deleteFramebuffer(T.__webglFramebuffer[ot]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[ot])}else{if(Array.isArray(T.__webglFramebuffer))for(let ot=0;ot<T.__webglFramebuffer.length;ot++)i.deleteFramebuffer(T.__webglFramebuffer[ot]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let ot=0;ot<T.__webglColorRenderbuffer.length;ot++)T.__webglColorRenderbuffer[ot]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[ot]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let Q=L.textures;for(let ot=0,gt=Q.length;ot<gt;ot++){let ct=n.get(Q[ot]);ct.__webglTexture&&(i.deleteTexture(ct.__webglTexture),o.memory.textures--),n.remove(Q[ot])}n.remove(L)}let I=0;function k(){I=0}function z(){let L=I;return L>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),I+=1,L}function B(L){let T=[];return T.push(L.wrapS),T.push(L.wrapT),T.push(L.wrapR||0),T.push(L.magFilter),T.push(L.minFilter),T.push(L.anisotropy),T.push(L.internalFormat),T.push(L.format),T.push(L.type),T.push(L.generateMipmaps),T.push(L.premultiplyAlpha),T.push(L.flipY),T.push(L.unpackAlignment),T.push(L.colorSpace),T.join()}function U(L,T){let Q=n.get(L);if(L.isVideoTexture&&kt(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&Q.__version!==L.version){let ot=L.image;if(ot===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{G(Q,L,T);return}}else L.isExternalTexture&&(Q.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,Q.__webglTexture,i.TEXTURE0+T)}function N(L,T){let Q=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Q.__version!==L.version){G(Q,L,T);return}e.bindTexture(i.TEXTURE_2D_ARRAY,Q.__webglTexture,i.TEXTURE0+T)}function F(L,T){let Q=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Q.__version!==L.version){G(Q,L,T);return}e.bindTexture(i.TEXTURE_3D,Q.__webglTexture,i.TEXTURE0+T)}function D(L,T){let Q=n.get(L);if(L.version>0&&Q.__version!==L.version){lt(Q,L,T);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture,i.TEXTURE0+T)}let J={[ho]:i.REPEAT,[li]:i.CLAMP_TO_EDGE,[uo]:i.MIRRORED_REPEAT},q={[cn]:i.NEAREST,[$u]:i.NEAREST_MIPMAP_NEAREST,[ur]:i.NEAREST_MIPMAP_LINEAR,[gn]:i.LINEAR,[Go]:i.LINEAR_MIPMAP_NEAREST,[fi]:i.LINEAR_MIPMAP_LINEAR},mt={[ju]:i.NEVER,[sd]:i.ALWAYS,[Qu]:i.LESS,[jl]:i.LEQUAL,[td]:i.EQUAL,[id]:i.GEQUAL,[ed]:i.GREATER,[nd]:i.NOTEQUAL};function Tt(L,T){if(T.type===Rn&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===gn||T.magFilter===Go||T.magFilter===ur||T.magFilter===fi||T.minFilter===gn||T.minFilter===Go||T.minFilter===ur||T.minFilter===fi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,J[T.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,J[T.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,J[T.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,q[T.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,q[T.minFilter]),T.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,mt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===cn||T.minFilter!==ur&&T.minFilter!==fi||T.type===Rn&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let Q=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Gt(L,T){let Q=!1;L.__webglInit===void 0&&(L.__webglInit=!0,T.addEventListener("dispose",y));let ot=T.source,gt=d.get(ot);gt===void 0&&(gt={},d.set(ot,gt));let ct=B(T);if(ct!==L.__cacheKey){gt[ct]===void 0&&(gt[ct]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,Q=!0),gt[ct].usedTimes++;let O=gt[L.__cacheKey];O!==void 0&&(gt[L.__cacheKey].usedTimes--,O.usedTimes===0&&M(T)),L.__cacheKey=ct,L.__webglTexture=gt[ct].texture}return Q}function Xt(L,T,Q){return Math.floor(Math.floor(L/Q)/T)}function Dt(L,T,Q,ot){let ct=L.updateRanges;if(ct.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,Q,ot,T.data);else{ct.sort((Y,tt)=>Y.start-tt.start);let O=0;for(let Y=1;Y<ct.length;Y++){let tt=ct[O],at=ct[Y],_t=tt.start+tt.count,ht=Xt(at.start,T.width,4),ut=Xt(tt.start,T.width,4);at.start<=_t+1&&ht===ut&&Xt(at.start+at.count-1,T.width,4)===ht?tt.count=Math.max(tt.count,at.start+at.count-tt.start):(++O,ct[O]=at)}ct.length=O+1;let W=i.getParameter(i.UNPACK_ROW_LENGTH),st=i.getParameter(i.UNPACK_SKIP_PIXELS),Z=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let Y=0,tt=ct.length;Y<tt;Y++){let at=ct[Y],_t=Math.floor(at.start/4),ht=Math.ceil(at.count/4),ut=_t%T.width,w=Math.floor(_t/T.width),H=ht,V=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,ut),i.pixelStorei(i.UNPACK_SKIP_ROWS,w),e.texSubImage2D(i.TEXTURE_2D,0,ut,w,H,V,Q,ot,T.data)}L.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,W),i.pixelStorei(i.UNPACK_SKIP_PIXELS,st),i.pixelStorei(i.UNPACK_SKIP_ROWS,Z)}}function G(L,T,Q){let ot=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ot=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ot=i.TEXTURE_3D);let gt=Gt(L,T),ct=T.source;e.bindTexture(ot,L.__webglTexture,i.TEXTURE0+Q);let O=n.get(ct);if(ct.version!==O.__version||gt===!0){e.activeTexture(i.TEXTURE0+Q);let W=ie.getPrimaries(ie.workingColorSpace),st=T.colorSpace===qn?null:ie.getPrimaries(T.colorSpace),Z=T.colorSpace===qn||W===st?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let Y=_(T.image,!1,s.maxTextureSize);Y=pe(T,Y);let tt=r.convert(T.format,T.colorSpace),at=r.convert(T.type),_t=v(T.internalFormat,tt,at,T.colorSpace,T.isVideoTexture);Tt(ot,T);let ht,ut=T.mipmaps,w=T.isVideoTexture!==!0,H=O.__version===void 0||gt===!0,V=ct.dataReady,K=E(T,Y);if(T.isDepthTexture)_t=x(T.format===Es,T.type),H&&(w?e.texStorage2D(i.TEXTURE_2D,1,_t,Y.width,Y.height):e.texImage2D(i.TEXTURE_2D,0,_t,Y.width,Y.height,0,tt,at,null));else if(T.isDataTexture)if(ut.length>0){w&&H&&e.texStorage2D(i.TEXTURE_2D,K,_t,ut[0].width,ut[0].height);for(let nt=0,j=ut.length;nt<j;nt++)ht=ut[nt],w?V&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,ht.width,ht.height,tt,at,ht.data):e.texImage2D(i.TEXTURE_2D,nt,_t,ht.width,ht.height,0,tt,at,ht.data);T.generateMipmaps=!1}else w?(H&&e.texStorage2D(i.TEXTURE_2D,K,_t,Y.width,Y.height),V&&Dt(T,Y,tt,at)):e.texImage2D(i.TEXTURE_2D,0,_t,Y.width,Y.height,0,tt,at,Y.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){w&&H&&e.texStorage3D(i.TEXTURE_2D_ARRAY,K,_t,ut[0].width,ut[0].height,Y.depth);for(let nt=0,j=ut.length;nt<j;nt++)if(ht=ut[nt],T.format!==hn)if(tt!==null)if(w){if(V)if(T.layerUpdates.size>0){let dt=sc(ht.width,ht.height,T.format,T.type);for(let St of T.layerUpdates){let Ct=ht.data.subarray(St*dt/ht.data.BYTES_PER_ELEMENT,(St+1)*dt/ht.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,St,ht.width,ht.height,1,tt,Ct)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,ht.width,ht.height,Y.depth,tt,ht.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,nt,_t,ht.width,ht.height,Y.depth,0,ht.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else w?V&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,ht.width,ht.height,Y.depth,tt,at,ht.data):e.texImage3D(i.TEXTURE_2D_ARRAY,nt,_t,ht.width,ht.height,Y.depth,0,tt,at,ht.data)}else{w&&H&&e.texStorage2D(i.TEXTURE_2D,K,_t,ut[0].width,ut[0].height);for(let nt=0,j=ut.length;nt<j;nt++)ht=ut[nt],T.format!==hn?tt!==null?w?V&&e.compressedTexSubImage2D(i.TEXTURE_2D,nt,0,0,ht.width,ht.height,tt,ht.data):e.compressedTexImage2D(i.TEXTURE_2D,nt,_t,ht.width,ht.height,0,ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):w?V&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,ht.width,ht.height,tt,at,ht.data):e.texImage2D(i.TEXTURE_2D,nt,_t,ht.width,ht.height,0,tt,at,ht.data)}else if(T.isDataArrayTexture)if(w){if(H&&e.texStorage3D(i.TEXTURE_2D_ARRAY,K,_t,Y.width,Y.height,Y.depth),V)if(T.layerUpdates.size>0){let nt=sc(Y.width,Y.height,T.format,T.type);for(let j of T.layerUpdates){let dt=Y.data.subarray(j*nt/Y.data.BYTES_PER_ELEMENT,(j+1)*nt/Y.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,j,Y.width,Y.height,1,tt,at,dt)}T.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,tt,at,Y.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,_t,Y.width,Y.height,Y.depth,0,tt,at,Y.data);else if(T.isData3DTexture)w?(H&&e.texStorage3D(i.TEXTURE_3D,K,_t,Y.width,Y.height,Y.depth),V&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,tt,at,Y.data)):e.texImage3D(i.TEXTURE_3D,0,_t,Y.width,Y.height,Y.depth,0,tt,at,Y.data);else if(T.isFramebufferTexture){if(H)if(w)e.texStorage2D(i.TEXTURE_2D,K,_t,Y.width,Y.height);else{let nt=Y.width,j=Y.height;for(let dt=0;dt<K;dt++)e.texImage2D(i.TEXTURE_2D,dt,_t,nt,j,0,tt,at,null),nt>>=1,j>>=1}}else if(ut.length>0){if(w&&H){let nt=ee(ut[0]);e.texStorage2D(i.TEXTURE_2D,K,_t,nt.width,nt.height)}for(let nt=0,j=ut.length;nt<j;nt++)ht=ut[nt],w?V&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,tt,at,ht):e.texImage2D(i.TEXTURE_2D,nt,_t,tt,at,ht);T.generateMipmaps=!1}else if(w){if(H){let nt=ee(Y);e.texStorage2D(i.TEXTURE_2D,K,_t,nt.width,nt.height)}V&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,tt,at,Y)}else e.texImage2D(i.TEXTURE_2D,0,_t,tt,at,Y);g(T)&&m(ot),O.__version=ct.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function lt(L,T,Q){if(T.image.length!==6)return;let ot=Gt(L,T),gt=T.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+Q);let ct=n.get(gt);if(gt.version!==ct.__version||ot===!0){e.activeTexture(i.TEXTURE0+Q);let O=ie.getPrimaries(ie.workingColorSpace),W=T.colorSpace===qn?null:ie.getPrimaries(T.colorSpace),st=T.colorSpace===qn||O===W?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let Z=T.isCompressedTexture||T.image[0].isCompressedTexture,Y=T.image[0]&&T.image[0].isDataTexture,tt=[];for(let j=0;j<6;j++)!Z&&!Y?tt[j]=_(T.image[j],!0,s.maxCubemapSize):tt[j]=Y?T.image[j].image:T.image[j],tt[j]=pe(T,tt[j]);let at=tt[0],_t=r.convert(T.format,T.colorSpace),ht=r.convert(T.type),ut=v(T.internalFormat,_t,ht,T.colorSpace),w=T.isVideoTexture!==!0,H=ct.__version===void 0||ot===!0,V=gt.dataReady,K=E(T,at);Tt(i.TEXTURE_CUBE_MAP,T);let nt;if(Z){w&&H&&e.texStorage2D(i.TEXTURE_CUBE_MAP,K,ut,at.width,at.height);for(let j=0;j<6;j++){nt=tt[j].mipmaps;for(let dt=0;dt<nt.length;dt++){let St=nt[dt];T.format!==hn?_t!==null?w?V&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt,0,0,St.width,St.height,_t,St.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt,ut,St.width,St.height,0,St.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):w?V&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt,0,0,St.width,St.height,_t,ht,St.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt,ut,St.width,St.height,0,_t,ht,St.data)}}}else{if(nt=T.mipmaps,w&&H){nt.length>0&&K++;let j=ee(tt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,K,ut,j.width,j.height)}for(let j=0;j<6;j++)if(Y){w?V&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,tt[j].width,tt[j].height,_t,ht,tt[j].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,ut,tt[j].width,tt[j].height,0,_t,ht,tt[j].data);for(let dt=0;dt<nt.length;dt++){let Ct=nt[dt].image[j].image;w?V&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt+1,0,0,Ct.width,Ct.height,_t,ht,Ct.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt+1,ut,Ct.width,Ct.height,0,_t,ht,Ct.data)}}else{w?V&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,_t,ht,tt[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,ut,_t,ht,tt[j]);for(let dt=0;dt<nt.length;dt++){let St=nt[dt];w?V&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt+1,0,0,_t,ht,St.image[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,dt+1,ut,_t,ht,St.image[j])}}}g(T)&&m(i.TEXTURE_CUBE_MAP),ct.__version=gt.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function yt(L,T,Q,ot,gt,ct){let O=r.convert(Q.format,Q.colorSpace),W=r.convert(Q.type),st=v(Q.internalFormat,O,W,Q.colorSpace),Z=n.get(T),Y=n.get(Q);if(Y.__renderTarget=T,!Z.__hasExternalTextures){let tt=Math.max(1,T.width>>ct),at=Math.max(1,T.height>>ct);gt===i.TEXTURE_3D||gt===i.TEXTURE_2D_ARRAY?e.texImage3D(gt,ct,st,tt,at,T.depth,0,O,W,null):e.texImage2D(gt,ct,st,tt,at,0,O,W,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),At(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,gt,Y.__webglTexture,0,Jt(T)):(gt===i.TEXTURE_2D||gt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&gt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ot,gt,Y.__webglTexture,ct),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Lt(L,T,Q){if(i.bindRenderbuffer(i.RENDERBUFFER,L),T.depthBuffer){let ot=T.depthTexture,gt=ot&&ot.isDepthTexture?ot.type:null,ct=x(T.stencilBuffer,gt),O=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=Jt(T);At(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,W,ct,T.width,T.height):Q?i.renderbufferStorageMultisample(i.RENDERBUFFER,W,ct,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,ct,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,O,i.RENDERBUFFER,L)}else{let ot=T.textures;for(let gt=0;gt<ot.length;gt++){let ct=ot[gt],O=r.convert(ct.format,ct.colorSpace),W=r.convert(ct.type),st=v(ct.internalFormat,O,W,ct.colorSpace),Z=Jt(T);Q&&At(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Z,st,T.width,T.height):At(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Z,st,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,st,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function bt(L,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ot=n.get(T.depthTexture);ot.__renderTarget=T,(!ot.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),U(T.depthTexture,0);let gt=ot.__webglTexture,ct=Jt(T);if(T.depthTexture.format===ps)At(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,gt,0,ct):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,gt,0);else if(T.depthTexture.format===Es)At(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,gt,0,ct):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,gt,0);else throw new Error("Unknown depthTexture format")}function Bt(L){let T=n.get(L),Q=L.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==L.depthTexture){let ot=L.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ot){let gt=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ot.removeEventListener("dispose",gt)};ot.addEventListener("dispose",gt),T.__depthDisposeCallback=gt}T.__boundDepthTexture=ot}if(L.depthTexture&&!T.__autoAllocateDepthBuffer){if(Q)throw new Error("target.depthTexture not supported in Cube render targets");let ot=L.texture.mipmaps;ot&&ot.length>0?bt(T.__webglFramebuffer[0],L):bt(T.__webglFramebuffer,L)}else if(Q){T.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)if(e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[ot]),T.__webglDepthbuffer[ot]===void 0)T.__webglDepthbuffer[ot]=i.createRenderbuffer(),Lt(T.__webglDepthbuffer[ot],L,!1);else{let gt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=T.__webglDepthbuffer[ot];i.bindRenderbuffer(i.RENDERBUFFER,ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,gt,i.RENDERBUFFER,ct)}}else{let ot=L.texture.mipmaps;if(ot&&ot.length>0?e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),Lt(T.__webglDepthbuffer,L,!1);else{let gt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,gt,i.RENDERBUFFER,ct)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function zt(L,T,Q){let ot=n.get(L);T!==void 0&&yt(ot.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Q!==void 0&&Bt(L)}function R(L){let T=L.texture,Q=n.get(L),ot=n.get(T);L.addEventListener("dispose",A);let gt=L.textures,ct=L.isWebGLCubeRenderTarget===!0,O=gt.length>1;if(O||(ot.__webglTexture===void 0&&(ot.__webglTexture=i.createTexture()),ot.__version=T.version,o.memory.textures++),ct){Q.__webglFramebuffer=[];for(let W=0;W<6;W++)if(T.mipmaps&&T.mipmaps.length>0){Q.__webglFramebuffer[W]=[];for(let st=0;st<T.mipmaps.length;st++)Q.__webglFramebuffer[W][st]=i.createFramebuffer()}else Q.__webglFramebuffer[W]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){Q.__webglFramebuffer=[];for(let W=0;W<T.mipmaps.length;W++)Q.__webglFramebuffer[W]=i.createFramebuffer()}else Q.__webglFramebuffer=i.createFramebuffer();if(O)for(let W=0,st=gt.length;W<st;W++){let Z=n.get(gt[W]);Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&At(L)===!1){Q.__webglMultisampledFramebuffer=i.createFramebuffer(),Q.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Q.__webglMultisampledFramebuffer);for(let W=0;W<gt.length;W++){let st=gt[W];Q.__webglColorRenderbuffer[W]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Q.__webglColorRenderbuffer[W]);let Z=r.convert(st.format,st.colorSpace),Y=r.convert(st.type),tt=v(st.internalFormat,Z,Y,st.colorSpace,L.isXRRenderTarget===!0),at=Jt(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,at,tt,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+W,i.RENDERBUFFER,Q.__webglColorRenderbuffer[W])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(Q.__webglDepthRenderbuffer=i.createRenderbuffer(),Lt(Q.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ct){e.bindTexture(i.TEXTURE_CUBE_MAP,ot.__webglTexture),Tt(i.TEXTURE_CUBE_MAP,T);for(let W=0;W<6;W++)if(T.mipmaps&&T.mipmaps.length>0)for(let st=0;st<T.mipmaps.length;st++)yt(Q.__webglFramebuffer[W][st],L,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,st);else yt(Q.__webglFramebuffer[W],L,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0);g(T)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(O){for(let W=0,st=gt.length;W<st;W++){let Z=gt[W],Y=n.get(Z),tt=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(tt=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(tt,Y.__webglTexture),Tt(tt,Z),yt(Q.__webglFramebuffer,L,Z,i.COLOR_ATTACHMENT0+W,tt,0),g(Z)&&m(tt)}e.unbindTexture()}else{let W=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(W=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(W,ot.__webglTexture),Tt(W,T),T.mipmaps&&T.mipmaps.length>0)for(let st=0;st<T.mipmaps.length;st++)yt(Q.__webglFramebuffer[st],L,T,i.COLOR_ATTACHMENT0,W,st);else yt(Q.__webglFramebuffer,L,T,i.COLOR_ATTACHMENT0,W,0);g(T)&&m(W),e.unbindTexture()}L.depthBuffer&&Bt(L)}function Ut(L){let T=L.textures;for(let Q=0,ot=T.length;Q<ot;Q++){let gt=T[Q];if(g(gt)){let ct=b(L),O=n.get(gt).__webglTexture;e.bindTexture(ct,O),m(ct),e.unbindTexture()}}}let Mt=[],ft=[];function Et(L){if(L.samples>0){if(At(L)===!1){let T=L.textures,Q=L.width,ot=L.height,gt=i.COLOR_BUFFER_BIT,ct=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,O=n.get(L),W=T.length>1;if(W)for(let Z=0;Z<T.length;Z++)e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,O.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,O.__webglMultisampledFramebuffer);let st=L.texture.mipmaps;st&&st.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,O.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,O.__webglFramebuffer);for(let Z=0;Z<T.length;Z++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(gt|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(gt|=i.STENCIL_BUFFER_BIT)),W){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,O.__webglColorRenderbuffer[Z]);let Y=n.get(T[Z]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Y,0)}i.blitFramebuffer(0,0,Q,ot,0,0,Q,ot,gt,i.NEAREST),l===!0&&(Mt.length=0,ft.length=0,Mt.push(i.COLOR_ATTACHMENT0+Z),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Mt.push(ct),ft.push(ct),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,ft)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Mt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),W)for(let Z=0;Z<T.length;Z++){e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,O.__webglColorRenderbuffer[Z]);let Y=n.get(T[Z]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,O.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.TEXTURE_2D,Y,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,O.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){let T=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function Jt(L){return Math.min(s.maxSamples,L.samples)}function At(L){let T=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function kt(L){let T=o.render.frame;f.get(L)!==T&&(f.set(L,T),L.update())}function pe(L,T){let Q=L.colorSpace,ot=L.format,gt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||Q!==Ri&&Q!==qn&&(ie.getTransfer(Q)===he?(ot!==hn||gt!==vn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",Q)),T}function ee(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(h.width=L.naturalWidth||L.width,h.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(h.width=L.displayWidth,h.height=L.displayHeight):(h.width=L.width,h.height=L.height),h}this.allocateTextureUnit=z,this.resetTextureUnits=k,this.setTexture2D=U,this.setTexture2DArray=N,this.setTexture3D=F,this.setTextureCube=D,this.rebindTextures=zt,this.setupRenderTarget=R,this.updateRenderTargetMipmap=Ut,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=Bt,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=At}function hy(i,t){function e(n,s=qn){let r,o=ie.getTransfer(s);if(n===vn)return i.UNSIGNED_BYTE;if(n===Xo)return i.UNSIGNED_SHORT_4_4_4_4;if(n===qo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Xl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ql)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Gl)return i.BYTE;if(n===Wl)return i.SHORT;if(n===Ss)return i.UNSIGNED_SHORT;if(n===Wo)return i.INT;if(n===pi)return i.UNSIGNED_INT;if(n===Rn)return i.FLOAT;if(n===ws)return i.HALF_FLOAT;if(n===Yl)return i.ALPHA;if(n===$l)return i.RGB;if(n===hn)return i.RGBA;if(n===ps)return i.DEPTH_COMPONENT;if(n===Es)return i.DEPTH_STENCIL;if(n===Zl)return i.RED;if(n===Yo)return i.RED_INTEGER;if(n===Jl)return i.RG;if(n===$o)return i.RG_INTEGER;if(n===Zo)return i.RGBA_INTEGER;if(n===dr||n===fr||n===pr||n===mr)if(o===he)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===dr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===dr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===pr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===mr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Jo||n===Ko||n===jo||n===Qo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Jo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ko)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===jo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Qo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ta||n===ea||n===na)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ta||n===ea)return o===he?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===na)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ia||n===sa||n===ra||n===oa||n===aa||n===la||n===ca||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ia)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===sa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ra)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===oa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===aa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===la)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ca)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ha)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ua)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===da)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===fa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===pa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ma)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ga)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===_a||n===xa||n===ya)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===_a)return o===he?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===xa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ya)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===va||n===Ma||n===ba||n===Sa)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===va)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ma)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ba)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Sa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ts?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var uy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,dy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,_c=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new or(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new yn({vertexShader:uy,fragmentShader:dy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ue(new Ii(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xc=class extends Vn{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,h=null,f=null,c=null,d=null,u=null,p=null,_=typeof XRWebGLBinding<"u",g=new _c,m={},b=e.getContextAttributes(),v=null,x=null,E=[],y=[],A=new oe,P=null,M=new Xe;M.viewport=new be;let S=new Xe;S.viewport=new be;let I=[M,S],k=new Do,z=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let lt=E[G];return lt===void 0&&(lt=new ys,E[G]=lt),lt.getTargetRaySpace()},this.getControllerGrip=function(G){let lt=E[G];return lt===void 0&&(lt=new ys,E[G]=lt),lt.getGripSpace()},this.getHand=function(G){let lt=E[G];return lt===void 0&&(lt=new ys,E[G]=lt),lt.getHandSpace()};function U(G){let lt=y.indexOf(G.inputSource);if(lt===-1)return;let yt=E[lt];yt!==void 0&&(yt.update(G.inputSource,G.frame,h||o),yt.dispatchEvent({type:G.type,data:G.inputSource}))}function N(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",N),s.removeEventListener("inputsourceschange",F);for(let G=0;G<E.length;G++){let lt=y[G];lt!==null&&(y[G]=null,E[G].disconnect(lt))}z=null,B=null,g.reset();for(let G in m)delete m[G];t.setRenderTarget(v),u=null,d=null,c=null,s=null,x=null,Dt.stop(),n.isPresenting=!1,t.setPixelRatio(P),t.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||o},this.setReferenceSpace=function(G){h=G},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return c===null&&_&&(c=new XRWebGLBinding(s,e)),c},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(v=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",N),s.addEventListener("inputsourceschange",F),b.xrCompatible!==!0&&await e.makeXRCompatible(),P=t.getPixelRatio(),t.getSize(A),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let yt=null,Lt=null,bt=null;b.depth&&(bt=b.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,yt=b.stencil?Es:ps,Lt=b.stencil?Ts:pi);let Bt={colorFormat:e.RGBA8,depthFormat:bt,scaleFactor:r};c=this.getBinding(),d=c.createProjectionLayer(Bt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),x=new An(d.textureWidth,d.textureHeight,{format:hn,type:vn,depthTexture:new rr(d.textureWidth,d.textureHeight,Lt,void 0,void 0,void 0,void 0,void 0,void 0,yt),stencilBuffer:b.stencil,colorSpace:t.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let yt={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,yt),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),x=new An(u.framebufferWidth,u.framebufferHeight,{format:hn,type:vn,colorSpace:t.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),h=null,o=await s.requestReferenceSpace(a),Dt.setContext(s),Dt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function F(G){for(let lt=0;lt<G.removed.length;lt++){let yt=G.removed[lt],Lt=y.indexOf(yt);Lt>=0&&(y[Lt]=null,E[Lt].disconnect(yt))}for(let lt=0;lt<G.added.length;lt++){let yt=G.added[lt],Lt=y.indexOf(yt);if(Lt===-1){for(let Bt=0;Bt<E.length;Bt++)if(Bt>=y.length){y.push(yt),Lt=Bt;break}else if(y[Bt]===null){y[Bt]=yt,Lt=Bt;break}if(Lt===-1)break}let bt=E[Lt];bt&&bt.connect(yt)}}let D=new et,J=new et;function q(G,lt,yt){D.setFromMatrixPosition(lt.matrixWorld),J.setFromMatrixPosition(yt.matrixWorld);let Lt=D.distanceTo(J),bt=lt.projectionMatrix.elements,Bt=yt.projectionMatrix.elements,zt=bt[14]/(bt[10]-1),R=bt[14]/(bt[10]+1),Ut=(bt[9]+1)/bt[5],Mt=(bt[9]-1)/bt[5],ft=(bt[8]-1)/bt[0],Et=(Bt[8]+1)/Bt[0],Jt=zt*ft,At=zt*Et,kt=Lt/(-ft+Et),pe=kt*-ft;if(lt.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(pe),G.translateZ(kt),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert(),bt[10]===-1)G.projectionMatrix.copy(lt.projectionMatrix),G.projectionMatrixInverse.copy(lt.projectionMatrixInverse);else{let ee=zt+kt,L=R+kt,T=Jt-pe,Q=At+(Lt-pe),ot=Ut*R/L*ee,gt=Mt*R/L*ee;G.projectionMatrix.makePerspective(T,Q,ot,gt,ee,L),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}}function mt(G,lt){lt===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(lt.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let lt=G.near,yt=G.far;g.texture!==null&&(g.depthNear>0&&(lt=g.depthNear),g.depthFar>0&&(yt=g.depthFar)),k.near=S.near=M.near=lt,k.far=S.far=M.far=yt,(z!==k.near||B!==k.far)&&(s.updateRenderState({depthNear:k.near,depthFar:k.far}),z=k.near,B=k.far),k.layers.mask=G.layers.mask|6,M.layers.mask=k.layers.mask&3,S.layers.mask=k.layers.mask&5;let Lt=G.parent,bt=k.cameras;mt(k,Lt);for(let Bt=0;Bt<bt.length;Bt++)mt(bt[Bt],Lt);bt.length===2?q(k,M,S):k.projectionMatrix.copy(M.projectionMatrix),Tt(G,k,Lt)};function Tt(G,lt,yt){yt===null?G.matrix.copy(lt.matrixWorld):(G.matrix.copy(yt.matrixWorld),G.matrix.invert(),G.matrix.multiply(lt.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(lt.projectionMatrix),G.projectionMatrixInverse.copy(lt.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=po*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(d===null&&u===null))return l},this.setFoveation=function(G){l=G,d!==null&&(d.fixedFoveation=G),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=G)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(k)},this.getCameraTexture=function(G){return m[G]};let Gt=null;function Xt(G,lt){if(f=lt.getViewerPose(h||o),p=lt,f!==null){let yt=f.views;u!==null&&(t.setRenderTargetFramebuffer(x,u.framebuffer),t.setRenderTarget(x));let Lt=!1;yt.length!==k.cameras.length&&(k.cameras.length=0,Lt=!0);for(let R=0;R<yt.length;R++){let Ut=yt[R],Mt=null;if(u!==null)Mt=u.getViewport(Ut);else{let Et=c.getViewSubImage(d,Ut);Mt=Et.viewport,R===0&&(t.setRenderTargetTextures(x,Et.colorTexture,Et.depthStencilTexture),t.setRenderTarget(x))}let ft=I[R];ft===void 0&&(ft=new Xe,ft.layers.enable(R),ft.viewport=new be,I[R]=ft),ft.matrix.fromArray(Ut.transform.matrix),ft.matrix.decompose(ft.position,ft.quaternion,ft.scale),ft.projectionMatrix.fromArray(Ut.projectionMatrix),ft.projectionMatrixInverse.copy(ft.projectionMatrix).invert(),ft.viewport.set(Mt.x,Mt.y,Mt.width,Mt.height),R===0&&(k.matrix.copy(ft.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),Lt===!0&&k.cameras.push(ft)}let bt=s.enabledFeatures;if(bt&&bt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){c=n.getBinding();let R=c.getDepthInformation(yt[0]);R&&R.isValid&&R.texture&&g.init(R,s.renderState)}if(bt&&bt.includes("camera-access")&&_){t.state.unbindTexture(),c=n.getBinding();for(let R=0;R<yt.length;R++){let Ut=yt[R].camera;if(Ut){let Mt=m[Ut];Mt||(Mt=new or,m[Ut]=Mt);let ft=c.getCameraImage(Ut);Mt.sourceTexture=ft}}}}for(let yt=0;yt<E.length;yt++){let Lt=y[yt],bt=E[yt];Lt!==null&&bt!==void 0&&bt.update(Lt,lt,h||o)}Gt&&Gt(G,lt),lt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:lt}),p=null}let Dt=new Dd;Dt.setAnimationLoop(Xt),this.setAnimationLoop=function(G){Gt=G},this.dispose=function(){}}},Oi=new Qe,fy=new Ae;function py(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,ec(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,v,x){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),c(g,m)):m.isMeshPhongMaterial?(r(g,m),f(g,m)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&u(g,m,x)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?l(g,m,b,v):m.isSpriteMaterial?h(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Fe&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Fe&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=t.get(m),v=b.envMap,x=b.envMapRotation;v&&(g.envMap.value=v,Oi.copy(x),Oi.x*=-1,Oi.y*=-1,Oi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Oi.y*=-1,Oi.z*=-1),g.envMapRotation.value.setFromMatrix4(fy.makeRotationFromEuler(Oi)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,b,v){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=v*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function f(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function c(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function u(g,m,b){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Fe&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){let b=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function my(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,v){let x=v.program;n.uniformBlockBinding(b,x)}function h(b,v){let x=s[b.id];x===void 0&&(p(b),x=f(b),s[b.id]=x,b.addEventListener("dispose",g));let E=v.program;n.updateUBOMapping(b,E);let y=t.render.frame;r[b.id]!==y&&(d(b),r[b.id]=y)}function f(b){let v=c();b.__bindingPointIndex=v;let x=i.createBuffer(),E=b.__size,y=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,E,y),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,x),x}function c(){for(let b=0;b<a;b++)if(o.indexOf(b)===-1)return o.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){let v=s[b.id],x=b.uniforms,E=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let y=0,A=x.length;y<A;y++){let P=Array.isArray(x[y])?x[y]:[x[y]];for(let M=0,S=P.length;M<S;M++){let I=P[M];if(u(I,y,M,E)===!0){let k=I.__offset,z=Array.isArray(I.value)?I.value:[I.value],B=0;for(let U=0;U<z.length;U++){let N=z[U],F=_(N);typeof N=="number"||typeof N=="boolean"?(I.__data[0]=N,i.bufferSubData(i.UNIFORM_BUFFER,k+B,I.__data)):N.isMatrix3?(I.__data[0]=N.elements[0],I.__data[1]=N.elements[1],I.__data[2]=N.elements[2],I.__data[3]=0,I.__data[4]=N.elements[3],I.__data[5]=N.elements[4],I.__data[6]=N.elements[5],I.__data[7]=0,I.__data[8]=N.elements[6],I.__data[9]=N.elements[7],I.__data[10]=N.elements[8],I.__data[11]=0):(N.toArray(I.__data,B),B+=F.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,k,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(b,v,x,E){let y=b.value,A=v+"_"+x;if(E[A]===void 0)return typeof y=="number"||typeof y=="boolean"?E[A]=y:E[A]=y.clone(),!0;{let P=E[A];if(typeof y=="number"||typeof y=="boolean"){if(P!==y)return E[A]=y,!0}else if(P.equals(y)===!1)return P.copy(y),!0}return!1}function p(b){let v=b.uniforms,x=0,E=16;for(let A=0,P=v.length;A<P;A++){let M=Array.isArray(v[A])?v[A]:[v[A]];for(let S=0,I=M.length;S<I;S++){let k=M[S],z=Array.isArray(k.value)?k.value:[k.value];for(let B=0,U=z.length;B<U;B++){let N=z[B],F=_(N),D=x%E,J=D%F.boundary,q=D+J;x+=J,q!==0&&E-q<F.storage&&(x+=E-q),k.__data=new Float32Array(F.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=x,x+=F.storage}}}let y=x%E;return y>0&&(x+=E-y),b.__size=x,b.__cache={},this}function _(b){let v={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(v.boundary=4,v.storage=4):b.isVector2?(v.boundary=8,v.storage=8):b.isVector3||b.isColor?(v.boundary=16,v.storage=12):b.isVector4?(v.boundary=16,v.storage=16):b.isMatrix3?(v.boundary=48,v.storage=48):b.isMatrix4?(v.boundary=64,v.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),v}function g(b){let v=b.target;v.removeEventListener("dispose",g);let x=o.indexOf(v.__bindingPointIndex);o.splice(x,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function m(){for(let b in s)i.deleteBuffer(s[b]);o=[],s={},r={}}return{bind:l,update:h,dispose:m}}var Aa=class{constructor(t={}){let{canvas:e=rd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:h=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:c=!1,reversedDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let u;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=n.getContextAttributes().alpha}else u=o;let p=new Uint32Array(4),_=new Int32Array(4),g=null,m=null,b=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Xn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,E=!1;this._outputColorSpace=Je;let y=0,A=0,P=null,M=-1,S=null,I=new be,k=new be,z=null,B=new te(0),U=0,N=e.width,F=e.height,D=1,J=null,q=null,mt=new be(0,0,N,F),Tt=new be(0,0,N,F),Gt=!1,Xt=new Ms,Dt=!1,G=!1,lt=new Ae,yt=new et,Lt=new be,bt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Bt=!1;function zt(){return P===null?D:1}let R=n;function Ut(C,X){return e.getContext(C,X)}try{let C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:h,powerPreference:f,failIfMajorPerformanceCaveat:c};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",V,!1),e.addEventListener("webglcontextrestored",K,!1),e.addEventListener("webglcontextcreationerror",nt,!1),R===null){let X="webgl2";if(R=Ut(X,C),R===null)throw Ut(X)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let Mt,ft,Et,Jt,At,kt,pe,ee,L,T,Q,ot,gt,ct,O,W,st,Z,Y,tt,at,_t,ht,ut;function w(){Mt=new D_(R),Mt.init(),_t=new hy(R,Mt),ft=new E_(R,Mt,t,_t),Et=new ly(R,Mt),ft.reversedDepthBuffer&&d&&Et.buffers.depth.setReversed(!0),Jt=new N_(R),At=new Zx,kt=new cy(R,Mt,Et,At,ft,_t,Jt),pe=new C_(x),ee=new L_(x),L=new Hm(R),ht=new w_(R,L),T=new U_(R,L,Jt,ht),Q=new B_(R,T,L,Jt),Y=new O_(R,ft,kt),W=new A_(At),ot=new $x(x,pe,ee,Mt,ft,ht,W),gt=new py(x,At),ct=new Kx,O=new iy(Mt),Z=new S_(x,pe,ee,Et,Q,u,l),st=new oy(x,Q,ft),ut=new my(R,Jt,ft,Et),tt=new T_(R,Mt,Jt),at=new F_(R,Mt,Jt),Jt.programs=ot.programs,x.capabilities=ft,x.extensions=Mt,x.properties=At,x.renderLists=ct,x.shadowMap=st,x.state=Et,x.info=Jt}w();let H=new xc(x,R);this.xr=H,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let C=Mt.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=Mt.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return D},this.setPixelRatio=function(C){C!==void 0&&(D=C,this.setSize(N,F,!1))},this.getSize=function(C){return C.set(N,F)},this.setSize=function(C,X,it=!0){if(H.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=C,F=X,e.width=Math.floor(C*D),e.height=Math.floor(X*D),it===!0&&(e.style.width=C+"px",e.style.height=X+"px"),this.setViewport(0,0,C,X)},this.getDrawingBufferSize=function(C){return C.set(N*D,F*D).floor()},this.setDrawingBufferSize=function(C,X,it){N=C,F=X,D=it,e.width=Math.floor(C*it),e.height=Math.floor(X*it),this.setViewport(0,0,C,X)},this.getCurrentViewport=function(C){return C.copy(I)},this.getViewport=function(C){return C.copy(mt)},this.setViewport=function(C,X,it,rt){C.isVector4?mt.set(C.x,C.y,C.z,C.w):mt.set(C,X,it,rt),Et.viewport(I.copy(mt).multiplyScalar(D).round())},this.getScissor=function(C){return C.copy(Tt)},this.setScissor=function(C,X,it,rt){C.isVector4?Tt.set(C.x,C.y,C.z,C.w):Tt.set(C,X,it,rt),Et.scissor(k.copy(Tt).multiplyScalar(D).round())},this.getScissorTest=function(){return Gt},this.setScissorTest=function(C){Et.setScissorTest(Gt=C)},this.setOpaqueSort=function(C){J=C},this.setTransparentSort=function(C){q=C},this.getClearColor=function(C){return C.copy(Z.getClearColor())},this.setClearColor=function(){Z.setClearColor(...arguments)},this.getClearAlpha=function(){return Z.getClearAlpha()},this.setClearAlpha=function(){Z.setClearAlpha(...arguments)},this.clear=function(C=!0,X=!0,it=!0){let rt=0;if(C){let $=!1;if(P!==null){let vt=P.texture.format;$=vt===Zo||vt===$o||vt===Yo}if($){let vt=P.texture.type,It=vt===vn||vt===pi||vt===Ss||vt===Ts||vt===Xo||vt===qo,Ot=Z.getClearColor(),Nt=Z.getClearAlpha(),qt=Ot.r,Yt=Ot.g,Ht=Ot.b;It?(p[0]=qt,p[1]=Yt,p[2]=Ht,p[3]=Nt,R.clearBufferuiv(R.COLOR,0,p)):(_[0]=qt,_[1]=Yt,_[2]=Ht,_[3]=Nt,R.clearBufferiv(R.COLOR,0,_))}else rt|=R.COLOR_BUFFER_BIT}X&&(rt|=R.DEPTH_BUFFER_BIT),it&&(rt|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(rt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",V,!1),e.removeEventListener("webglcontextrestored",K,!1),e.removeEventListener("webglcontextcreationerror",nt,!1),Z.dispose(),ct.dispose(),O.dispose(),At.dispose(),pe.dispose(),ee.dispose(),Q.dispose(),ht.dispose(),ut.dispose(),ot.dispose(),H.dispose(),H.removeEventListener("sessionstart",Ft),H.removeEventListener("sessionend",se),xt.stop()};function V(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function K(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let C=Jt.autoReset,X=st.enabled,it=st.autoUpdate,rt=st.needsUpdate,$=st.type;w(),Jt.autoReset=C,st.enabled=X,st.autoUpdate=it,st.needsUpdate=rt,st.type=$}function nt(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function j(C){let X=C.target;X.removeEventListener("dispose",j),dt(X)}function dt(C){St(C),At.remove(C)}function St(C){let X=At.get(C).programs;X!==void 0&&(X.forEach(function(it){ot.releaseProgram(it)}),C.isShaderMaterial&&ot.releaseShaderCache(C))}this.renderBufferDirect=function(C,X,it,rt,$,vt){X===null&&(X=bt);let It=$.isMesh&&$.matrixWorld.determinant()<0,Ot=Se(C,X,it,rt,$);Et.setMaterial(rt,It);let Nt=it.index,qt=1;if(rt.wireframe===!0){if(Nt=T.getWireframeAttribute(it),Nt===void 0)return;qt=2}let Yt=it.drawRange,Ht=it.attributes.position,Qt=Yt.start*qt,ue=(Yt.start+Yt.count)*qt;vt!==null&&(Qt=Math.max(Qt,vt.start*qt),ue=Math.min(ue,(vt.start+vt.count)*qt)),Nt!==null?(Qt=Math.max(Qt,0),ue=Math.min(ue,Nt.count)):Ht!=null&&(Qt=Math.max(Qt,0),ue=Math.min(ue,Ht.count));let we=ue-Qt;if(we<0||we===1/0)return;ht.setup($,rt,Ot,it,Nt);let ge,fe=tt;if(Nt!==null&&(ge=L.get(Nt),fe=at,fe.setIndex(ge)),$.isMesh)rt.wireframe===!0?(Et.setLineWidth(rt.wireframeLinewidth*zt()),fe.setMode(R.LINES)):fe.setMode(R.TRIANGLES);else if($.isLine){let Wt=rt.linewidth;Wt===void 0&&(Wt=1),Et.setLineWidth(Wt*zt()),$.isLineSegments?fe.setMode(R.LINES):$.isLineLoop?fe.setMode(R.LINE_LOOP):fe.setMode(R.LINE_STRIP)}else $.isPoints?fe.setMode(R.POINTS):$.isSprite&&fe.setMode(R.TRIANGLES);if($.isBatchedMesh)if($._multiDrawInstances!==null)ms("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),fe.renderMultiDrawInstances($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount,$._multiDrawInstances);else if(Mt.get("WEBGL_multi_draw"))fe.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let Wt=$._multiDrawStarts,ye=$._multiDrawCounts,re=$._multiDrawCount,qe=Nt?L.get(Nt).bytesPerElement:1,Hi=At.get(rt).currentProgram.getUniforms();for(let Ye=0;Ye<re;Ye++)Hi.setValue(R,"_gl_DrawID",Ye),fe.render(Wt[Ye]/qe,ye[Ye])}else if($.isInstancedMesh)fe.renderInstances(Qt,we,$.count);else if(it.isInstancedBufferGeometry){let Wt=it._maxInstanceCount!==void 0?it._maxInstanceCount:1/0,ye=Math.min(it.instanceCount,Wt);fe.renderInstances(Qt,we,ye)}else fe.render(Qt,we)};function Ct(C,X,it){C.transparent===!0&&C.side===en&&C.forceSinglePass===!1?(C.side=Fe,C.needsUpdate=!0,nn(C,X,it),C.side=zn,C.needsUpdate=!0,nn(C,X,it),C.side=en):nn(C,X,it)}this.compile=function(C,X,it=null){it===null&&(it=C),m=O.get(it),m.init(X),v.push(m),it.traverseVisible(function($){$.isLight&&$.layers.test(X.layers)&&(m.pushLight($),$.castShadow&&m.pushShadow($))}),C!==it&&C.traverseVisible(function($){$.isLight&&$.layers.test(X.layers)&&(m.pushLight($),$.castShadow&&m.pushShadow($))}),m.setupLights();let rt=new Set;return C.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let vt=$.material;if(vt)if(Array.isArray(vt))for(let It=0;It<vt.length;It++){let Ot=vt[It];Ct(Ot,it,$),rt.add(Ot)}else Ct(vt,it,$),rt.add(vt)}),m=v.pop(),rt},this.compileAsync=function(C,X,it=null){let rt=this.compile(C,X,it);return new Promise($=>{function vt(){if(rt.forEach(function(It){At.get(It).currentProgram.isReady()&&rt.delete(It)}),rt.size===0){$(C);return}setTimeout(vt,10)}Mt.get("KHR_parallel_shader_compile")!==null?vt():setTimeout(vt,10)})};let wt=null;function Vt(C){wt&&wt(C)}function Ft(){xt.stop()}function se(){xt.start()}let xt=new Dd;xt.setAnimationLoop(Vt),typeof self<"u"&&xt.setContext(self),this.setAnimationLoop=function(C){wt=C,H.setAnimationLoop(C),C===null?xt.stop():xt.start()},H.addEventListener("sessionstart",Ft),H.addEventListener("sessionend",se),this.render=function(C,X){if(X!==void 0&&X.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),H.enabled===!0&&H.isPresenting===!0&&(H.cameraAutoUpdate===!0&&H.updateCamera(X),X=H.getCamera()),C.isScene===!0&&C.onBeforeRender(x,C,X,P),m=O.get(C,v.length),m.init(X),v.push(m),lt.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),Xt.setFromProjectionMatrix(lt,mn,X.reversedDepth),G=this.localClippingEnabled,Dt=W.init(this.clippingPlanes,G),g=ct.get(C,b.length),g.init(),b.push(g),H.enabled===!0&&H.isPresenting===!0){let vt=x.xr.getDepthSensingMesh();vt!==null&&Rt(vt,X,-1/0,x.sortObjects)}Rt(C,X,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(J,q),Bt=H.enabled===!1||H.isPresenting===!1||H.hasDepthSensing()===!1,Bt&&Z.addToRenderList(g,C),this.info.render.frame++,Dt===!0&&W.beginShadows();let it=m.state.shadowsArray;st.render(it,C,X),Dt===!0&&W.endShadows(),this.info.autoReset===!0&&this.info.reset();let rt=g.opaque,$=g.transmissive;if(m.setupLights(),X.isArrayCamera){let vt=X.cameras;if($.length>0)for(let It=0,Ot=vt.length;It<Ot;It++){let Nt=vt[It];de(rt,$,C,Nt)}Bt&&Z.render(C);for(let It=0,Ot=vt.length;It<Ot;It++){let Nt=vt[It];jt(g,C,Nt,Nt.viewport)}}else $.length>0&&de(rt,$,C,X),Bt&&Z.render(C),jt(g,C,X);P!==null&&A===0&&(kt.updateMultisampleRenderTarget(P),kt.updateRenderTargetMipmap(P)),C.isScene===!0&&C.onAfterRender(x,C,X),ht.resetDefaultState(),M=-1,S=null,v.pop(),v.length>0?(m=v[v.length-1],Dt===!0&&W.setGlobalState(x.clippingPlanes,m.state.camera)):m=null,b.pop(),b.length>0?g=b[b.length-1]:g=null};function Rt(C,X,it,rt){if(C.visible===!1)return;if(C.layers.test(X.layers)){if(C.isGroup)it=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(X);else if(C.isLight)m.pushLight(C),C.castShadow&&m.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||Xt.intersectsSprite(C)){rt&&Lt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(lt);let It=Q.update(C),Ot=C.material;Ot.visible&&g.push(C,It,Ot,it,Lt.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||Xt.intersectsObject(C))){let It=Q.update(C),Ot=C.material;if(rt&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),Lt.copy(C.boundingSphere.center)):(It.boundingSphere===null&&It.computeBoundingSphere(),Lt.copy(It.boundingSphere.center)),Lt.applyMatrix4(C.matrixWorld).applyMatrix4(lt)),Array.isArray(Ot)){let Nt=It.groups;for(let qt=0,Yt=Nt.length;qt<Yt;qt++){let Ht=Nt[qt],Qt=Ot[Ht.materialIndex];Qt&&Qt.visible&&g.push(C,It,Qt,it,Lt.z,Ht)}}else Ot.visible&&g.push(C,It,Ot,it,Lt.z,null)}}let vt=C.children;for(let It=0,Ot=vt.length;It<Ot;It++)Rt(vt[It],X,it,rt)}function jt(C,X,it,rt){let $=C.opaque,vt=C.transmissive,It=C.transparent;m.setupLightsView(it),Dt===!0&&W.setGlobalState(x.clippingPlanes,it),rt&&Et.viewport(I.copy(rt)),$.length>0&&ae($,X,it),vt.length>0&&ae(vt,X,it),It.length>0&&ae(It,X,it),Et.buffers.depth.setTest(!0),Et.buffers.depth.setMask(!0),Et.buffers.color.setMask(!0),Et.setPolygonOffset(!1)}function de(C,X,it,rt){if((it.isScene===!0?it.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[rt.id]===void 0&&(m.state.transmissionRenderTarget[rt.id]=new An(1,1,{generateMipmaps:!0,type:Mt.has("EXT_color_buffer_half_float")||Mt.has("EXT_color_buffer_float")?ws:vn,minFilter:fi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ie.workingColorSpace}));let vt=m.state.transmissionRenderTarget[rt.id],It=rt.viewport||I;vt.setSize(It.z*x.transmissionResolutionScale,It.w*x.transmissionResolutionScale);let Ot=x.getRenderTarget(),Nt=x.getActiveCubeFace(),qt=x.getActiveMipmapLevel();x.setRenderTarget(vt),x.getClearColor(B),U=x.getClearAlpha(),U<1&&x.setClearColor(16777215,.5),x.clear(),Bt&&Z.render(it);let Yt=x.toneMapping;x.toneMapping=Xn;let Ht=rt.viewport;if(rt.viewport!==void 0&&(rt.viewport=void 0),m.setupLightsView(rt),Dt===!0&&W.setGlobalState(x.clippingPlanes,rt),ae(C,it,rt),kt.updateMultisampleRenderTarget(vt),kt.updateRenderTargetMipmap(vt),Mt.has("WEBGL_multisampled_render_to_texture")===!1){let Qt=!1;for(let ue=0,we=X.length;ue<we;ue++){let ge=X[ue],fe=ge.object,Wt=ge.geometry,ye=ge.material,re=ge.group;if(ye.side===en&&fe.layers.test(rt.layers)){let qe=ye.side;ye.side=Fe,ye.needsUpdate=!0,xe(fe,it,rt,Wt,ye,re),ye.side=qe,ye.needsUpdate=!0,Qt=!0}}Qt===!0&&(kt.updateMultisampleRenderTarget(vt),kt.updateRenderTargetMipmap(vt))}x.setRenderTarget(Ot,Nt,qt),x.setClearColor(B,U),Ht!==void 0&&(rt.viewport=Ht),x.toneMapping=Yt}function ae(C,X,it){let rt=X.isScene===!0?X.overrideMaterial:null;for(let $=0,vt=C.length;$<vt;$++){let It=C[$],Ot=It.object,Nt=It.geometry,qt=It.group,Yt=It.material;Yt.allowOverride===!0&&rt!==null&&(Yt=rt),Ot.layers.test(it.layers)&&xe(Ot,X,it,Nt,Yt,qt)}}function xe(C,X,it,rt,$,vt){C.onBeforeRender(x,X,it,rt,$,vt),C.modelViewMatrix.multiplyMatrices(it.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),$.onBeforeRender(x,X,it,rt,C,vt),$.transparent===!0&&$.side===en&&$.forceSinglePass===!1?($.side=Fe,$.needsUpdate=!0,x.renderBufferDirect(it,X,rt,$,C,vt),$.side=zn,$.needsUpdate=!0,x.renderBufferDirect(it,X,rt,$,C,vt),$.side=en):x.renderBufferDirect(it,X,rt,$,C,vt),C.onAfterRender(x,X,it,rt,$,vt)}function nn(C,X,it){X.isScene!==!0&&(X=bt);let rt=At.get(C),$=m.state.lights,vt=m.state.shadowsArray,It=$.state.version,Ot=ot.getParameters(C,$.state,vt,X,it),Nt=ot.getProgramCacheKey(Ot),qt=rt.programs;rt.environment=C.isMeshStandardMaterial?X.environment:null,rt.fog=X.fog,rt.envMap=(C.isMeshStandardMaterial?ee:pe).get(C.envMap||rt.environment),rt.envMapRotation=rt.environment!==null&&C.envMap===null?X.environmentRotation:C.envMapRotation,qt===void 0&&(C.addEventListener("dispose",j),qt=new Map,rt.programs=qt);let Yt=qt.get(Nt);if(Yt!==void 0){if(rt.currentProgram===Yt&&rt.lightsStateVersion===It)return Kn(C,Ot),Yt}else Ot.uniforms=ot.getUniforms(C),C.onBeforeCompile(Ot,x),Yt=ot.acquireProgram(Ot,Nt),qt.set(Nt,Yt),rt.uniforms=Ot.uniforms;let Ht=rt.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Ht.clippingPlanes=W.uniform),Kn(C,Ot),rt.needsLights=ce(C),rt.lightsStateVersion=It,rt.needsLights&&(Ht.ambientLightColor.value=$.state.ambient,Ht.lightProbe.value=$.state.probe,Ht.directionalLights.value=$.state.directional,Ht.directionalLightShadows.value=$.state.directionalShadow,Ht.spotLights.value=$.state.spot,Ht.spotLightShadows.value=$.state.spotShadow,Ht.rectAreaLights.value=$.state.rectArea,Ht.ltc_1.value=$.state.rectAreaLTC1,Ht.ltc_2.value=$.state.rectAreaLTC2,Ht.pointLights.value=$.state.point,Ht.pointLightShadows.value=$.state.pointShadow,Ht.hemisphereLights.value=$.state.hemi,Ht.directionalShadowMap.value=$.state.directionalShadowMap,Ht.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Ht.spotShadowMap.value=$.state.spotShadowMap,Ht.spotLightMatrix.value=$.state.spotLightMatrix,Ht.spotLightMap.value=$.state.spotLightMap,Ht.pointShadowMap.value=$.state.pointShadowMap,Ht.pointShadowMatrix.value=$.state.pointShadowMatrix),rt.currentProgram=Yt,rt.uniformsList=null,Yt}function Jn(C){if(C.uniformsList===null){let X=C.currentProgram.getUniforms();C.uniformsList=Rs.seqWithValue(X.seq,C.uniforms)}return C.uniformsList}function Kn(C,X){let it=At.get(C);it.outputColorSpace=X.outputColorSpace,it.batching=X.batching,it.batchingColor=X.batchingColor,it.instancing=X.instancing,it.instancingColor=X.instancingColor,it.instancingMorph=X.instancingMorph,it.skinning=X.skinning,it.morphTargets=X.morphTargets,it.morphNormals=X.morphNormals,it.morphColors=X.morphColors,it.morphTargetsCount=X.morphTargetsCount,it.numClippingPlanes=X.numClippingPlanes,it.numIntersection=X.numClipIntersection,it.vertexAlphas=X.vertexAlphas,it.vertexTangents=X.vertexTangents,it.toneMapping=X.toneMapping}function Se(C,X,it,rt,$){X.isScene!==!0&&(X=bt),kt.resetTextureUnits();let vt=X.fog,It=rt.isMeshStandardMaterial?X.environment:null,Ot=P===null?x.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Ri,Nt=(rt.isMeshStandardMaterial?ee:pe).get(rt.envMap||It),qt=rt.vertexColors===!0&&!!it.attributes.color&&it.attributes.color.itemSize===4,Yt=!!it.attributes.tangent&&(!!rt.normalMap||rt.anisotropy>0),Ht=!!it.morphAttributes.position,Qt=!!it.morphAttributes.normal,ue=!!it.morphAttributes.color,we=Xn;rt.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(we=x.toneMapping);let ge=it.morphAttributes.position||it.morphAttributes.normal||it.morphAttributes.color,fe=ge!==void 0?ge.length:0,Wt=At.get(rt),ye=m.state.lights;if(Dt===!0&&(G===!0||C!==S)){let ze=C===S&&rt.id===M;W.setState(rt,C,ze)}let re=!1;rt.version===Wt.__version?(Wt.needsLights&&Wt.lightsStateVersion!==ye.state.version||Wt.outputColorSpace!==Ot||$.isBatchedMesh&&Wt.batching===!1||!$.isBatchedMesh&&Wt.batching===!0||$.isBatchedMesh&&Wt.batchingColor===!0&&$.colorTexture===null||$.isBatchedMesh&&Wt.batchingColor===!1&&$.colorTexture!==null||$.isInstancedMesh&&Wt.instancing===!1||!$.isInstancedMesh&&Wt.instancing===!0||$.isSkinnedMesh&&Wt.skinning===!1||!$.isSkinnedMesh&&Wt.skinning===!0||$.isInstancedMesh&&Wt.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Wt.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Wt.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Wt.instancingMorph===!1&&$.morphTexture!==null||Wt.envMap!==Nt||rt.fog===!0&&Wt.fog!==vt||Wt.numClippingPlanes!==void 0&&(Wt.numClippingPlanes!==W.numPlanes||Wt.numIntersection!==W.numIntersection)||Wt.vertexAlphas!==qt||Wt.vertexTangents!==Yt||Wt.morphTargets!==Ht||Wt.morphNormals!==Qt||Wt.morphColors!==ue||Wt.toneMapping!==we||Wt.morphTargetsCount!==fe)&&(re=!0):(re=!0,Wt.__version=rt.version);let qe=Wt.currentProgram;re===!0&&(qe=nn(rt,X,$));let Hi=!1,Ye=!1,Ls=!1,ve=qe.getUniforms(),sn=Wt.uniforms;if(Et.useProgram(qe.program)&&(Hi=!0,Ye=!0,Ls=!0),rt.id!==M&&(M=rt.id,Ye=!0),Hi||S!==C){Et.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),ve.setValue(R,"projectionMatrix",C.projectionMatrix),ve.setValue(R,"viewMatrix",C.matrixWorldInverse);let Ge=ve.map.cameraPosition;Ge!==void 0&&Ge.setValue(R,yt.setFromMatrixPosition(C.matrixWorld)),ft.logarithmicDepthBuffer&&ve.setValue(R,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(rt.isMeshPhongMaterial||rt.isMeshToonMaterial||rt.isMeshLambertMaterial||rt.isMeshBasicMaterial||rt.isMeshStandardMaterial||rt.isShaderMaterial)&&ve.setValue(R,"isOrthographic",C.isOrthographicCamera===!0),S!==C&&(S=C,Ye=!0,Ls=!0)}if($.isSkinnedMesh){ve.setOptional(R,$,"bindMatrix"),ve.setOptional(R,$,"bindMatrixInverse");let ze=$.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),ve.setValue(R,"boneTexture",ze.boneTexture,kt))}$.isBatchedMesh&&(ve.setOptional(R,$,"batchingTexture"),ve.setValue(R,"batchingTexture",$._matricesTexture,kt),ve.setOptional(R,$,"batchingIdTexture"),ve.setValue(R,"batchingIdTexture",$._indirectTexture,kt),ve.setOptional(R,$,"batchingColorTexture"),$._colorsTexture!==null&&ve.setValue(R,"batchingColorTexture",$._colorsTexture,kt));let rn=it.morphAttributes;if((rn.position!==void 0||rn.normal!==void 0||rn.color!==void 0)&&Y.update($,it,qe),(Ye||Wt.receiveShadow!==$.receiveShadow)&&(Wt.receiveShadow=$.receiveShadow,ve.setValue(R,"receiveShadow",$.receiveShadow)),rt.isMeshGouraudMaterial&&rt.envMap!==null&&(sn.envMap.value=Nt,sn.flipEnvMap.value=Nt.isCubeTexture&&Nt.isRenderTargetTexture===!1?-1:1),rt.isMeshStandardMaterial&&rt.envMap===null&&X.environment!==null&&(sn.envMapIntensity.value=X.environmentIntensity),Ye&&(ve.setValue(R,"toneMappingExposure",x.toneMappingExposure),Wt.needsLights&&le(sn,Ls),vt&&rt.fog===!0&&gt.refreshFogUniforms(sn,vt),gt.refreshMaterialUniforms(sn,rt,D,F,m.state.transmissionRenderTarget[C.id]),Rs.upload(R,Jn(Wt),sn,kt)),rt.isShaderMaterial&&rt.uniformsNeedUpdate===!0&&(Rs.upload(R,Jn(Wt),sn,kt),rt.uniformsNeedUpdate=!1),rt.isSpriteMaterial&&ve.setValue(R,"center",$.center),ve.setValue(R,"modelViewMatrix",$.modelViewMatrix),ve.setValue(R,"normalMatrix",$.normalMatrix),ve.setValue(R,"modelMatrix",$.matrixWorld),rt.isShaderMaterial||rt.isRawShaderMaterial){let ze=rt.uniformsGroups;for(let Ge=0,Da=ze.length;Ge<Da;Ge++){let gi=ze[Ge];ut.update(gi,qe),ut.bind(gi,qe)}}return qe}function le(C,X){C.ambientLightColor.needsUpdate=X,C.lightProbe.needsUpdate=X,C.directionalLights.needsUpdate=X,C.directionalLightShadows.needsUpdate=X,C.pointLights.needsUpdate=X,C.pointLightShadows.needsUpdate=X,C.spotLights.needsUpdate=X,C.spotLightShadows.needsUpdate=X,C.rectAreaLights.needsUpdate=X,C.hemisphereLights.needsUpdate=X}function ce(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(C,X,it){let rt=At.get(C);rt.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,rt.__autoAllocateDepthBuffer===!1&&(rt.__useRenderToTexture=!1),At.get(C.texture).__webglTexture=X,At.get(C.depthTexture).__webglTexture=rt.__autoAllocateDepthBuffer?void 0:it,rt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,X){let it=At.get(C);it.__webglFramebuffer=X,it.__useDefaultFramebuffer=X===void 0};let me=R.createFramebuffer();this.setRenderTarget=function(C,X=0,it=0){P=C,y=X,A=it;let rt=!0,$=null,vt=!1,It=!1;if(C){let Nt=At.get(C);if(Nt.__useDefaultFramebuffer!==void 0)Et.bindFramebuffer(R.FRAMEBUFFER,null),rt=!1;else if(Nt.__webglFramebuffer===void 0)kt.setupRenderTarget(C);else if(Nt.__hasExternalTextures)kt.rebindTextures(C,At.get(C.texture).__webglTexture,At.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let Ht=C.depthTexture;if(Nt.__boundDepthTexture!==Ht){if(Ht!==null&&At.has(Ht)&&(C.width!==Ht.image.width||C.height!==Ht.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");kt.setupDepthRenderbuffer(C)}}let qt=C.texture;(qt.isData3DTexture||qt.isDataArrayTexture||qt.isCompressedArrayTexture)&&(It=!0);let Yt=At.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Yt[X])?$=Yt[X][it]:$=Yt[X],vt=!0):C.samples>0&&kt.useMultisampledRTT(C)===!1?$=At.get(C).__webglMultisampledFramebuffer:Array.isArray(Yt)?$=Yt[it]:$=Yt,I.copy(C.viewport),k.copy(C.scissor),z=C.scissorTest}else I.copy(mt).multiplyScalar(D).floor(),k.copy(Tt).multiplyScalar(D).floor(),z=Gt;if(it!==0&&($=me),Et.bindFramebuffer(R.FRAMEBUFFER,$)&&rt&&Et.drawBuffers(C,$),Et.viewport(I),Et.scissor(k),Et.setScissorTest(z),vt){let Nt=At.get(C.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+X,Nt.__webglTexture,it)}else if(It){let Nt=X;for(let qt=0;qt<C.textures.length;qt++){let Yt=At.get(C.textures[qt]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+qt,Yt.__webglTexture,it,Nt)}}else if(C!==null&&it!==0){let Nt=At.get(C.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Nt.__webglTexture,it)}M=-1},this.readRenderTargetPixels=function(C,X,it,rt,$,vt,It,Ot=0){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Nt=At.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&It!==void 0&&(Nt=Nt[It]),Nt){Et.bindFramebuffer(R.FRAMEBUFFER,Nt);try{let qt=C.textures[Ot],Yt=qt.format,Ht=qt.type;if(!ft.textureFormatReadable(Yt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ft.textureTypeReadable(Ht)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}X>=0&&X<=C.width-rt&&it>=0&&it<=C.height-$&&(C.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+Ot),R.readPixels(X,it,rt,$,_t.convert(Yt),_t.convert(Ht),vt))}finally{let qt=P!==null?At.get(P).__webglFramebuffer:null;Et.bindFramebuffer(R.FRAMEBUFFER,qt)}}},this.readRenderTargetPixelsAsync=async function(C,X,it,rt,$,vt,It,Ot=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Nt=At.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&It!==void 0&&(Nt=Nt[It]),Nt)if(X>=0&&X<=C.width-rt&&it>=0&&it<=C.height-$){Et.bindFramebuffer(R.FRAMEBUFFER,Nt);let qt=C.textures[Ot],Yt=qt.format,Ht=qt.type;if(!ft.textureFormatReadable(Yt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ft.textureTypeReadable(Ht))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Qt=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Qt),R.bufferData(R.PIXEL_PACK_BUFFER,vt.byteLength,R.STREAM_READ),C.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+Ot),R.readPixels(X,it,rt,$,_t.convert(Yt),_t.convert(Ht),0);let ue=P!==null?At.get(P).__webglFramebuffer:null;Et.bindFramebuffer(R.FRAMEBUFFER,ue);let we=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await od(R,we,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Qt),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,vt),R.deleteBuffer(Qt),R.deleteSync(we),vt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,X=null,it=0){let rt=Math.pow(2,-it),$=Math.floor(C.image.width*rt),vt=Math.floor(C.image.height*rt),It=X!==null?X.x:0,Ot=X!==null?X.y:0;kt.setTexture2D(C,0),R.copyTexSubImage2D(R.TEXTURE_2D,it,0,0,It,Ot,$,vt),Et.unbindTexture()};let Te=R.createFramebuffer(),mi=R.createFramebuffer();this.copyTextureToTexture=function(C,X,it=null,rt=null,$=0,vt=null){vt===null&&($!==0?(ms("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),vt=$,$=0):vt=0);let It,Ot,Nt,qt,Yt,Ht,Qt,ue,we,ge=C.isCompressedTexture?C.mipmaps[vt]:C.image;if(it!==null)It=it.max.x-it.min.x,Ot=it.max.y-it.min.y,Nt=it.isBox3?it.max.z-it.min.z:1,qt=it.min.x,Yt=it.min.y,Ht=it.isBox3?it.min.z:0;else{let rn=Math.pow(2,-$);It=Math.floor(ge.width*rn),Ot=Math.floor(ge.height*rn),C.isDataArrayTexture?Nt=ge.depth:C.isData3DTexture?Nt=Math.floor(ge.depth*rn):Nt=1,qt=0,Yt=0,Ht=0}rt!==null?(Qt=rt.x,ue=rt.y,we=rt.z):(Qt=0,ue=0,we=0);let fe=_t.convert(X.format),Wt=_t.convert(X.type),ye;X.isData3DTexture?(kt.setTexture3D(X,0),ye=R.TEXTURE_3D):X.isDataArrayTexture||X.isCompressedArrayTexture?(kt.setTexture2DArray(X,0),ye=R.TEXTURE_2D_ARRAY):(kt.setTexture2D(X,0),ye=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,X.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,X.unpackAlignment);let re=R.getParameter(R.UNPACK_ROW_LENGTH),qe=R.getParameter(R.UNPACK_IMAGE_HEIGHT),Hi=R.getParameter(R.UNPACK_SKIP_PIXELS),Ye=R.getParameter(R.UNPACK_SKIP_ROWS),Ls=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,ge.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,ge.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,qt),R.pixelStorei(R.UNPACK_SKIP_ROWS,Yt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ht);let ve=C.isDataArrayTexture||C.isData3DTexture,sn=X.isDataArrayTexture||X.isData3DTexture;if(C.isDepthTexture){let rn=At.get(C),ze=At.get(X),Ge=At.get(rn.__renderTarget),Da=At.get(ze.__renderTarget);Et.bindFramebuffer(R.READ_FRAMEBUFFER,Ge.__webglFramebuffer),Et.bindFramebuffer(R.DRAW_FRAMEBUFFER,Da.__webglFramebuffer);for(let gi=0;gi<Nt;gi++)ve&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,At.get(C).__webglTexture,$,Ht+gi),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,At.get(X).__webglTexture,vt,we+gi)),R.blitFramebuffer(qt,Yt,It,Ot,Qt,ue,It,Ot,R.DEPTH_BUFFER_BIT,R.NEAREST);Et.bindFramebuffer(R.READ_FRAMEBUFFER,null),Et.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if($!==0||C.isRenderTargetTexture||At.has(C)){let rn=At.get(C),ze=At.get(X);Et.bindFramebuffer(R.READ_FRAMEBUFFER,Te),Et.bindFramebuffer(R.DRAW_FRAMEBUFFER,mi);for(let Ge=0;Ge<Nt;Ge++)ve?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,rn.__webglTexture,$,Ht+Ge):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,rn.__webglTexture,$),sn?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,ze.__webglTexture,vt,we+Ge):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,ze.__webglTexture,vt),$!==0?R.blitFramebuffer(qt,Yt,It,Ot,Qt,ue,It,Ot,R.COLOR_BUFFER_BIT,R.NEAREST):sn?R.copyTexSubImage3D(ye,vt,Qt,ue,we+Ge,qt,Yt,It,Ot):R.copyTexSubImage2D(ye,vt,Qt,ue,qt,Yt,It,Ot);Et.bindFramebuffer(R.READ_FRAMEBUFFER,null),Et.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else sn?C.isDataTexture||C.isData3DTexture?R.texSubImage3D(ye,vt,Qt,ue,we,It,Ot,Nt,fe,Wt,ge.data):X.isCompressedArrayTexture?R.compressedTexSubImage3D(ye,vt,Qt,ue,we,It,Ot,Nt,fe,ge.data):R.texSubImage3D(ye,vt,Qt,ue,we,It,Ot,Nt,fe,Wt,ge):C.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,vt,Qt,ue,It,Ot,fe,Wt,ge.data):C.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,vt,Qt,ue,ge.width,ge.height,fe,ge.data):R.texSubImage2D(R.TEXTURE_2D,vt,Qt,ue,It,Ot,fe,Wt,ge);R.pixelStorei(R.UNPACK_ROW_LENGTH,re),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,qe),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Hi),R.pixelStorei(R.UNPACK_SKIP_ROWS,Ye),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ls),vt===0&&X.generateMipmaps&&R.generateMipmap(ye),Et.unbindTexture()},this.initRenderTarget=function(C){At.get(C).__webglFramebuffer===void 0&&kt.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?kt.setTextureCube(C,0):C.isData3DTexture?kt.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?kt.setTexture2DArray(C,0):kt.setTexture2D(C,0),Et.unbindTexture()},this.resetState=function(){y=0,A=0,P=null,Et.reset(),ht.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}};var $n=[-48,-36,-24,-12,0,12,24,36,48],Zn=[-24,-12,0,12,24],Bd=3,Yn=400,_y=96,kd=-1.5,xy=15.48,zd={at:[0,2.2,-2.4],radii:[7.9,11.2,10]};function yy(i){let t=new DataView(i);if(i.byteLength>=84&&i.byteLength===84+t.getUint32(80,!0)*50){let e=new Float32Array(t.getUint32(80,!0)*9);for(let n=0,s=0;s<e.length;n++)for(let r=0;r<9;r++)e[s++]=t.getFloat32(84+n*50+12+r*4,!0);return e}return Float32Array.from([...new TextDecoder().decode(i).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap(e=>[+e[1],+e[2],+e[3]]))}function vy(i){let t=new Float32Array(i.length);for(let d=0;d<i.length;d+=3)t[d]=i[d]/10,t[d+1]=i[d+2]/10,t[d+2]=-i[d+1]/10;let e=[],n=new Map,s=new et,r=new et,o=new et,a=d=>`${Math.round(t[d]*500)},${Math.round(t[d+1]*500)},${Math.round(t[d+2]*500)}`;for(let d=0;d<t.length;d+=9){s.fromArray(t,d),r.fromArray(t,d+3),o.fromArray(t,d+6);let u=r.clone().sub(s).cross(o.clone().sub(s));e.push(u);for(let p=0;p<9;p+=3){let _=a(d+p);n.has(_)||n.set(_,[]),n.get(_).push(d/9)}}let l=e.map(d=>d.clone().normalize()),h=new Float32Array(t.length),f=new et;for(let d=0;d<t.length;d+=9)for(let u=0;u<9;u+=3){f.set(0,0,0);for(let p of n.get(a(d+u)))l[p].dot(l[d/9])>.76&&f.add(e[p]);f.normalize().toArray(h,d+u)}let c=new xn;return c.setAttribute("position",new Be(t,3)),c.setAttribute("normal",new Be(h,3)),c.computeBoundingBox(),c}var zi=new Map,Vd=[],vc=i=>{let t=zi.get(i);return t&&(zi.delete(i),zi.set(i,t)),t},Mc=(i,t)=>{if(zi.set(i,t),zi.size>_y){let[e,n]=zi.entries().next().value;zi.delete(e),Vd.push(n)}return t},My=0,Ra=null;function by(){if(Ra)return Ra;let i=new Aa({alpha:!0,antialias:!0,preserveDrawingBuffer:!0});i.setSize(Yn,Yn,!1),i.localClippingEnabled=!0;let t=new vs;t.add(new Ue(new bs(50,32,16),new Gn({color:6973024,side:Fe})));for(let[r,o,a,l,h,f]of[[-30,25,25,26,18,5],[35,8,20,14,30,2.5],[0,45,-5,40,25,3],[10,-35,20,40,14,.8],[-35,0,-25,10,40,2]]){let c=new Ue(new Ii(l,h),new Gn({color:new te(f,f,f),side:en}));c.position.set(r,o,a),c.lookAt(0,0,0),t.add(c)}let e=Object.assign(document.createElement("canvas"),{width:128,height:128}),n=e.getContext("2d"),s=n.createImageData(128,128);for(let r=0,o=11;r<s.data.length;r+=4)o=o*16807%2147483647,s.data.set([o%256,o%256,o%256,22],r);return n.putImageData(s,0,0),Ra={renderer:i,environment:new Is(i).fromScene(t,.03).texture,grain:e},Ra}function Sy(i,t,e,n){let{renderer:s,environment:r,grain:o}=by(),a=i.styles[e],l=i.colours[n],h=new vs,f=new Bn;h.environment=r;let c=new cr(16773856,1.6);c.position.set(-20,30,40),h.add(c,f);let d=new ln,u=[],p=new _n;for(let{role:U,shape:N}of t){if(!a.includes(U))continue;let F=i.finish?.[U]??{},D=new ar({color:l[U]??"#888888",metalness:F.metal??0,roughness:F.rough??.5,side:en,transparent:F.opacity!==void 0,opacity:F.opacity??1,depthWrite:F.opacity===void 0});u.push(D);let J=new Ue(N,D),q=new et(...i.offset??[0,0,0]);J.position.copy(q),f.add(J),p.union(N.boundingBox.clone().translate(q))}let _=i.group!=="hands",g=i.group==="hats";if(i.lean){let U=-i.lean*Math.PI/180,N=new et(0,p.min.y,p.max.z),F=new et(1,0,0);for(let D of f.children)D.position.sub(N).applyAxisAngle(F,U).add(N),D.rotation.x=U;f.updateMatrixWorld(!0),p.setFromObject(f)}if(_){let U=new Ue(new bs(1,48,32),new Gn({colorWrite:!1}));U.position.set(...zd.at),U.scale.set(...zd.radii),i.slot==="eyes"&&(U.position.z-=4),U.renderOrder=-1,f.add(U)}let m=_?$n:[0],b=_?Zn:[0],v=(U,N)=>new Qe(N*Math.PI/180,U*Math.PI/180,0,"YXZ"),x=new _n,E=new et;for(let U of[m[0],0,m.at(-1)])for(let N of[b[0],0,b.at(-1)]){let F=v(U,N);for(let D=0;D<8;D++)x.expandByPoint(E.set(D&1?p.max.x:p.min.x,D&2?p.max.y:p.min.y,D&4?p.max.z:p.min.z).applyEuler(F))}let y=(x.min.y+x.max.y)/2,A=2*Math.max(-x.min.x,x.max.x,(x.max.y-x.min.y)/2)*1.04,P=new Li(-A/2,A/2,y+A/2,y-A/2,1,500);P.position.set(0,0,200);let M=My++,S=-1,I="",k=!1,z=(U,N,F)=>{let D=v(U,N);if(f.rotation.copy(D),f.updateMatrixWorld(!0),F==="whole")for(let mt of u)mt.clippingPlanes=null;else if(g){d.set(E.set(0,0,F==="back"?-1:1),F==="back"?kd:-kd).applyMatrix4(f.matrixWorld);for(let mt of u)mt.clippingPlanes=[d]}_&&(f.children.at(-1).visible=F!=="back"),s.render(h,P);let J=Object.assign(Vd.pop()??document.createElement("canvas"),{width:Yn,height:Yn}),q=J.getContext("2d");return q.filter="blur(0.6px)",q.drawImage(s.domElement,0,0),q.filter="none",q.globalCompositeOperation="source-atop",q.fillStyle=q.createPattern(o,"repeat"),q.fillRect(0,0,Yn,Yn),J},B=(U,N)=>Math.round(Math.max(U[0],Math.min(U.at(-1),N))/Bd)*Bd;return{views:{yaws:m,pitches:b,cell:Yn,span:A,up:y,top:x.max.y,bottom:x.min.y,wide:p.max.x-p.min.x},split:g,pose:_?(U,N)=>{let F=B(m,U),D=B(b,N),J=`${M} ${F},${D},whole`;return{from:vc(J)??Mc(J,z(F,D,"whole")),side:Yn,yaw:F,pitch:D}}:null,draw(U,N,F,D){let J=`${M} ${U},${N},${F}`,q=vc(J);return!q&&(D!==S||I===`${U},${N}`||!k)&&(q=Mc(J,z(m[U],b[N],F)),k=!0,S=D,I=`${U},${N}`),this.last??={},q?this.last[F]=J:q=vc(this.last[F])??Mc(this.last[F]=J,z(m[U],b[N],F)),[q,0,0,Yn]}}}async function bc(i){let t=`${i}pieces/`,e=async u=>(await fetch(u)).json(),n=await Promise.all((await e(`${t}index.json`)).map(u=>e(`${t}${u}.json`)));n.sort((u,p)=>u.order-p.order);let s=new Map(n.map(u=>[u.id,u])),r=new Map,o=new Map,a=async u=>createImageBitmap(await(await fetch(u)).blob()),l=u=>(r.has(u.id)||r.set(u.id,u.sheet?Promise.all([u.sheet.art,u.sheet.back].map(p=>p&&a(`${i}${p}`))).then(([p,_])=>({front:p,back:_})):Promise.all(u.parts.map(async({file:p,role:_})=>({role:_,shape:vy(yy(await(await fetch(`${t}${p}`)).arrayBuffer()))})))),r.get(u.id)),h=u=>Object.keys(u??{})[0],f=(u,p={})=>({style:u.styles?.[p.style]?p.style:h(u.styles),colour:u.colours?.[p.colour]?p.colour:h(u.colours),preset:u.presets[p.preset]?p.preset:Object.keys(u.presets)[1]??h(u.presets)}),c=async(u,p)=>{let _=s.get(u),g=f(_,p),m=`${u}|${g.style}|${g.colour}`,b=await l(_);if(!o.has(m))if(_.sheet){let v=_.sheet.views;o.set(m,{views:v,split:!!b.back,draw:(x,E,y)=>[y==="back"?b.back:b.front,x*v.cell,E*v.cell,v.cell]})}else o.set(m,Sy(_,b,g.style,g.colour));return{...o.get(m),id:u,piece:_,chosen:g,anchor:_.anchor,size:_.presets[g.preset],wobble:_.wobble??0,label:_.label}};return{list:n,byId:s,item:c,pick:f,thumb:async u=>{let p=await c(u),_=p.views,g=_.yaws.length>1?_.yaws.indexOf(12):0,m=_.pitches.length>1?_.pitches.indexOf(0):0,b=Object.assign(document.createElement("canvas"),{width:160,height:160}),v=b.getContext("2d"),x=Object.assign(document.createElement("canvas"),{width:400,height:400}),E=x.getContext("2d",{willReadFrequently:!0});for(let k of p.split?["back","front"]:["front"]){p.last={};let[z,B,U,N]=p.draw(g,m,k,-2);E.drawImage(z,B,U,N,N,0,0,400,400)}let{data:y}=E.getImageData(0,0,400,400),A=400,P=400,M=0,S=0;for(let k=3;k<y.length;k+=4)if(y[k]>30){let z=(k>>2)%400,B=(k>>2)/400|0;A=Math.min(A,z),M=Math.max(M,z),P=Math.min(P,B),S=Math.max(S,B)}let I=Math.max(M-A,S-P)+8;return I>8&&v.drawImage(x,(A+M-I)/2,(P+S-I)/2,I,I,0,0,160,160),b.toDataURL()},per:xy}}var Hd=()=>({tick(){}});var Gd=.6666666666666666,Wd=new Set(["hearts-orbit","stars-orbit","butterflies","bees","flower-ring","ghost-live","cat","bunny"]);var wy=.75,Ty=1.85,Ey=[.65,.82,1,1.18,1.35],Ia={at:[0,2.2,-2.4],wide:7.9,deep:10,tall:11.2},$d=.42,Pa=[.42,.5],Ay=[70,63,105,66,107,9,336,296,334,293,300,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127],Cy=250,Sc=600,Zd=1.12,Ry=1e3,wc=350,Jd=2500,Iy=.75,Py=.2,Ly=.03,Dy=500,Uy=2e3,La=i=>{let t=new Map;return e=>t.get(e)??t.set(e,i(e)).get(e)};async function Tc({base:i,roomMost:t=Py}){let e=async O=>(await fetch(`${i}${O}`)).json(),[{settings:n},s,r]=await Promise.all([e("mode.json"),e("face-model.json"),bc(i)]),o=(O,W)=>O.reduce((st,Z,Y)=>Math.abs(Z-W)<Math.abs(O[st]-W)?Y:st,0),a=[],l=-1/0,h=[],f=null,c={neck:null,lip:null,eyes:null,hats:null,hands:null},d={},u=async(O,W)=>{let st=r.byId.get(O),Z=st.slot??st.group,Y=d[Z]=(d[Z]??0)+1,tt=await r.item(O,W);return Y===d[Z]&&(c[Z]=tt),tt},p=O=>{d[O]=(d[O]??0)+1,c[O]=null},_=new URL(location.href).searchParams.get("effect")??n.effect,g=await Promise.all(String(_??"").split(",").filter(O=>/^[a-z0-9-]+$/.test(O)).map(async O=>(await Promise.resolve().then(()=>(Yd(),qd))).default({base:i})));for(let O of(new URL(location.href).searchParams.get("wear")??n.wear??"").split(",").filter(Boolean)){let[W,st,Z,Y]=O.split(":");r.byId.has(W)&&await u(W,{colour:st,style:Z,preset:Y})}let m=(new URL(location.href).searchParams.get("wear")??n.wear??"").split(",")[0].split(":")[0];globalThis.mirrorPick=(O,W)=>O?u(O,W):p(W);let b=O=>Math.min(Ty,Math.max(wy,Number(O)||1)),v=b(new URL(location.href).searchParams.get("size")??n.size),x=v,E=-1/0;addEventListener("mirror:mode",({detail:O})=>{O||(x=v)});let y=null,A=0,P=60,M=(O,W)=>{if(O.ray){let Y=W(O.ray[0]);return W(O.ray[1]).map((at,_t)=>at+(O.out??0)*(at-Y[_t]))}let st=W(O.on[0]),Z=W(O.on[1]??O.on[0]);return st.map((Y,tt)=>(Y+Z[tt])/2)},S=(O,W)=>Math.hypot(O[0]-W[0],O[1]-W[1],O[2]-W[2]),I=(O,W,[st,Z,Y])=>{let tt=W*Math.PI/180,at=O*Math.PI/180;return[st*Math.cos(at)+(Z*Math.sin(tt)+Y*Math.cos(tt))*Math.sin(at),Z*Math.cos(tt)-Y*Math.sin(tt)]},k=(O,W,st,Z,Y,tt)=>{let at=V=>[(O[V].x+Y)*st,(O[V].y+tt)*Z,(O[V].z??0)*st],_t=at(127),ht=at(356),ut=0,w=0,H=Math.atan2(ht[1]-_t[1],ht[0]-_t[0]);if(W){let V=W.data,K=Math.hypot(V[0],V[1],V[2]),nt=(j,dt)=>V[dt*4+j]/K;ut=Math.atan2(nt(0,2),nt(2,2))*180/Math.PI,w=Math.asin(Math.max(-1,Math.min(1,-nt(1,2))))*180/Math.PI,H=-Math.atan2(nt(1,0),nt(1,1))}return{yaw:ut,pitch:w,roll:H,at,has:V=>!!O[V],middle:at(10),wide:S(_t,ht)}},z=O=>{let W=Ay.map(Y=>O.at(Y)),st=W.reduce((Y,tt)=>Y+tt[0],0)/W.length,Z=W.reduce((Y,tt)=>Y+tt[1],0)/W.length;return W.map(([Y,tt])=>[st+(Y-st)*Zd,Z+(tt-Z)*Zd])},B=O=>{let W=O.map(Z=>Z[0]),st=O.map(Z=>Z[1]);return{x0:Math.min(...W),x1:Math.max(...W),y0:Math.min(...st),y1:Math.max(...st)}},U=0,N=0,F=0,D=0,J=(O,W,st,Z)=>{let Y=W?.views;if(Y?.top===void 0)return 0;let tt=O.size/r.per*W.size*x,at=(Y.top-I($n[O.col],Zn[O.row],M(W.anchor,ht=>s[ht]))[1])*tt,_t=Math.min(1,Z*Pa[1]/at,Math.min(st,Z*innerWidth/innerHeight)*Pa[0]/((Y.wide??Y.span)*tt));return Math.min(Z*t,Math.max(0,at*_t+Z*Ly-M(W.anchor,O.head.at)[1]))},q=24,mt=Object.assign(document.createElement("canvas"),{width:q,height:1}),Tt=mt.getContext("2d",{willReadFrequently:!0}),Gt=document.createElement("canvas"),Xt=(O,W,st,Z,Y)=>{if(!U)return;let tt=O.canvas,at=tt.height/st,_t=st*.05;if(Y){O.drawImage(tt,0,0,tt.width,tt.height,0,U,W,st),Y.above(O,U);return}Tt.drawImage(tt,0,0,tt.width,Math.max(2,st*.02*at),0,0,q,1);let ht=Tt.getImageData(0,0,q,1),ut=ht.data,w=Array.from({length:q},(Ct,wt)=>Z.some(Vt=>Math.abs((wt+.5)/q*W-Vt.middle[0])<Vt.wide*1.1)),H=(Ct,wt)=>ut[Ct*4+wt]/(ut[Ct*4]+ut[Ct*4+1]+ut[Ct*4+2]+1)*255,V=[0,1,2].map(Ct=>{let wt=Array.from({length:q},(Vt,Ft)=>Ft).filter(Vt=>!w[Vt]).map(Vt=>H(Vt,Ct)).sort((Vt,Ft)=>Vt-Ft);return wt[wt.length>>1]??0}),K=w.map((Ct,wt)=>Ct||Math.hypot(...V.map((Vt,Ft)=>H(wt,Ft)-Vt))>9);if(K.filter(Boolean).length<q*.75&&K.forEach((Ct,wt)=>{w[wt]=Ct||K[wt-1]||K[wt+1]}),w.some(Boolean)&&!w.every(Boolean)){for(let Ct=0;Ct<q;Ct++)if(w[Ct]){let wt=Ct,Vt=Ct;for(;wt>=0&&w[wt];)wt--;for(;Vt<q&&w[Vt];)Vt++;for(let Ft=0;Ft<3;Ft++)ut[Ct*4+Ft]=wt<0?ut[Vt*4+Ft]:Vt>=q?ut[wt*4+Ft]:(ut[wt*4+Ft]*(Vt-Ct)+ut[Vt*4+Ft]*(Ct-wt))/(Vt-wt)}}Tt.putImageData(ht,0,0);let nt=Math.ceil((U+_t)/4),j=Math.ceil(W/4);(Gt.width!==j||Gt.height!==nt)&&Object.assign(Gt,{width:j,height:nt});let dt=Gt.getContext("2d");dt.globalCompositeOperation="source-over",dt.imageSmoothingQuality="high",dt.clearRect(0,0,j,nt),dt.drawImage(mt,0,0,q,1,0,0,j,nt);let St=dt.createLinearGradient(0,U/4,0,nt);St.addColorStop(0,"rgba(0,0,0,1)"),St.addColorStop(1,"rgba(0,0,0,0)"),dt.globalCompositeOperation="destination-in",dt.fillStyle=St,dt.fillRect(0,0,j,nt),O.drawImage(tt,0,0,tt.width,tt.height,0,U,W,st),O.drawImage(Gt,0,0,W,U+_t)},Dt=(O,W,st,Z,Y,tt,at,_t=[Z.head])=>{let ht=Y.piece.group==="hats",ut=ht?Math.max(0,Math.min(1,(Sc-(Z.age??0))/(Sc-Cy))):1;if(!ut)return;let w=Y.views,H=M(Y.anchor,Se=>s[Se]),V=M(Y.anchor,Z.head.at),K=Y.size*x*(Y.piece.group==="hats"?1+Z.pop:1),nt=Math.min(W,st*innerWidth/innerHeight);if(ht&&w.top!==void 0){let Se=Z.size/r.per*K,le=(w.top-I($n[Z.col],Zn[Z.row],H)[1])*Se,ce=Z.head.at(10),me=(ce[1]+U-st*.015)/(le+ce[1]-V[1]),Te=Math.min(st*Pa[1]/le,nt*Pa[0]/((w.wide??w.span)*Se)),mi=It=>Math.min(1,Math.max($d,Math.min(Math.max(me,It),Te))),C=mi($d),X=Wd.has(Y.piece.id)?mi(Gd):C,it=Math.sin(Z.roll),rt=Math.cos(Z.roll),$=(ce[0]-V[0])*it+(V[1]-ce[1])*rt+(I($n[Z.col],Zn[Z.row],H)[1]-w.bottom)*Se,vt=(X-C)*Math.max(0,$);K*=X,me<1&&(V=V.map((It,Ot)=>ce[Ot]+(It-ce[Ot])*X)),V=[V[0]+vt*it,V[1]-vt*rt,...V.slice(2)]}if(ht&&w.top!==void 0){let Se=Z.size/r.per*K,le=(w.top-I($n[Z.col],Zn[Z.row],H)[1])*Se,ce=w.span*Se/2;for(let me of _t){if(me===Z.head)continue;let Te=B(z(me));if(!(Te.x1<V[0]-ce||Te.x0>V[0]+ce||Te.y1<V[1]-le||Te.y0>V[1])){K*=Math.min(1,Math.max(Iy,Math.max(Te.x0-V[0],V[0]-Te.x1,0)/ce,Math.max(V[1]-Te.y1,0)/le));break}}}let j=Z.size/r.per*K,dt=w.span*j,St=Y.piece.group==="hats"&&!at?Math.max(-.35,Math.min(.35,Z.swing)):0,Ct=Y.pose?.(Z.yaw,Z.pitch),wt=Z.roll+St,Vt=Math.cos(wt),Ft=Math.sin(wt),se=Ct?.yaw??$n[Z.col],xt=Ct?.pitch??Zn[Z.row],Rt=Math.max(0,1-(tt-Z.seen)/wc)*ut;if(O.save(),ht)for(let Se of _t){let le=new Path2D;le.rect(0,-U,W,st+U),z(Se).forEach(([ce,me],Te)=>le[Te?"lineTo":"moveTo"](ce,me)),le.closePath(),O.clip(le,"evenodd")}O.globalAlpha=Rt;let[jt,de]=I(se,xt,H),ae=at||Y.piece.group!=="hats"?0:Math.max(-.08,Math.min(.08,Z.bob))*Z.head.wide,xe=-jt*j,nn=de*j,Jn=[V[0]+xe*Vt-nn*Ft,V[1]+xe*Ft+nn*Vt+ae],Kn=Se=>{let[le,ce,me,Te]=Ct?[Ct.from,0,0,Ct.side]:Y.draw(Z.col,Z.row,Se,tt);O.save(),O.translate(...Jn),O.rotate(wt),O.drawImage(le,ce,me,Te,Te,-dt/2,-dt/2-w.up*j,dt,dt),O.restore()};if(Y.split&&!Ct){let Se=Z.size/r.per,[le,ce]=I(se,xt,Ia.at),me=(le-jt)*Se,Te=(de-ce)*Se,mi=Math.cos(Z.roll),C=Math.sin(Z.roll),X=se*Math.PI/180,it=new Path2D;it.rect(0,-U,W,st+U),it.ellipse(V[0]+me*mi-Te*C,V[1]+me*C+Te*mi,Math.hypot(Ia.wide*Math.cos(X),Ia.deep*Math.sin(X))*Se,Ia.tall*Se,Z.roll,0,2*Math.PI),O.save(),O.clip(it,"evenodd"),Kn("back"),O.restore()}Kn("front"),O.restore(),ot.last.push({look:Y.id,group:Y.piece.group,anchor:Y.anchor,on:V,origin:Jn,bigger:K,perCm:j,yaw:se,pitch:xt,roll:wt,head:Z.head,seen:Z.seen,alpha:Rt})},G=(O,W,st,Z,Y,tt,at,_t)=>{let ht={at:La(Rt=>[Z[Rt].x*W,Z[Rt].y*st,(Z[Rt].z??0)*W])};h[Y]??=Hr();let ut=h[Y](ht,{now:at,since:0}),w=La(ut.at),H=[5,9,13,17].map(w),V=w(0),K=[0,1].map(Rt=>H.reduce((jt,de)=>jt+de[Rt],0)/4*.75+V[Rt]*.25),nt=w(5),j=w(17),dt=.7*Math.sin(Math.atan2(nt[0]-j[0],j[1]-nt[1])),St=S(V,w(9))/9*tt.size*x,Ct=tt.views,wt=Ct.span*St,[Vt,Ft,se,xt]=tt.draw(0,0,"front",at);if(O.save(),O.translate(K[0],K[1]),O.rotate(dt),O.drawImage(Vt,Ft,se,xt,xt,-wt/2,-wt/2-Ct.up*St,wt,wt),tt.label){let{text:Rt,at:jt,size:de}=tt.label;O.translate(jt[0]*St,-jt[1]*St),_t||O.scale(-1,1),O.font=`900 ${de*St}px system-ui, sans-serif`,O.textAlign="center",O.textBaseline="middle",O.fillStyle="#1d1d1d",O.fillText(Rt,0,0,14*St)}O.restore(),ot.last.push({look:tt.id,group:"hands",on:K,bigger:tt.size*x,perCm:St,roll:dt,seen:at,alpha:1})},lt=null;globalThis.mirrorHats=()=>{if(!lt?.video)return null;let{w:O,h:W,worn:st,now:Z,video:Y}=lt,tt=ot.last,at=()=>Object.assign(document.createElement("canvas"),{width:O,height:W}),_t=at(),ht=at(),ut=_t.getContext("2d");ht.getContext("2d").drawImage(Y,0,0,O,W),ot.last=[];for(let w of st)c.hats&&Dt(ut,O,W,w,c.hats,Z,!1,lt.faces);return ot.last=tt,{hats:_t.toDataURL(),camera:ht.toDataURL("image/jpeg",.95),people:st.length,hat:c.hats?.id??null,seen:st.map(w=>Z-w.seen),newest:Z}},globalThis.mirrorProbe=()=>{if(!lt)return[];let{w:O,h:W,worn:st,seen:Z,now:Y}=lt,tt=ot.last,at=[],_t=ht=>{let ut=Object.assign(document.createElement("canvas"),{width:O,height:W}),w=ut.getContext("2d",{willReadFrequently:!0});return ot.last=[],ht(w),{paint:w,drawn:ot.last[0]}};for(let ht of st.filter(ut=>ut.seen===Y))for(let ut of[c.neck,c.lip,c.eyes,c.hats])if(ut){let{paint:w,drawn:H}=_t(K=>Dt(K,O,W,ht,ut,Y,!1));if(!H)continue;let V=K=>K.map(nt=>ht.raw(nt).slice(0,2));at.push({id:ut.id,slot:ut.piece.slot??ut.piece.group,scale:ut.size*x,image:w.canvas.toDataURL(),pin:H.on.slice(0,2),raw:M(ut.anchor,ht.raw).slice(0,2),unit:S(ht.raw(33),ht.raw(263)),eyes:[V([33,160,158,133,153,144]),V([362,385,387,263,373,380])]})}if(c.hands)for(let[ht,ut]of Z.entries()){let{paint:w,drawn:H}=_t(K=>G(K,O,W,ut,ht,c.hands,Y,!1)),V=K=>[ut[K].x*O,ut[K].y*W];at.push({id:c.hands.id,slot:"hands",scale:H.bigger,whole:c.hands.draw(0,0,"front",Y)[0].toDataURL(),image:w.canvas.toDataURL(),pin:H.on,raw:[5,9,13,17].reduce((K,nt)=>[K[0]+V(nt)[0]*.1875,K[1]+V(nt)[1]*.1875],[V(0)[0]*.25,V(0)[1]*.25]),unit:Math.hypot(V(9)[0]-V(0)[0],V(9)[1]-V(0)[1]),eyes:[]})}return ot.last=tt,at};let yt=document.createElement("canvas"),Lt=(O,W,st,Z)=>{O.save(),O.globalCompositeOperation="destination-out";for(let Y of Z){let tt=w=>Y[w].x*W,at=w=>Y[w].y*st,_t=Math.max(Math.hypot(tt(5)-tt(17),at(5)-at(17)),Math.hypot(tt(0)-tt(9),at(0)-at(9))*.7)*.27,ht=new Path2D,ut=(...w)=>w.slice(1).forEach((H,V)=>{let K=w[V],nt=Math.atan2(at(H)-at(K),tt(H)-tt(K));ht.moveTo(tt(H)+_t/2*Math.cos(nt-Math.PI/2),at(H)+_t/2*Math.sin(nt-Math.PI/2)),ht.arc(tt(H),at(H),_t/2,nt-Math.PI/2,nt+Math.PI/2),ht.arc(tt(K),at(K),_t/2,nt+Math.PI/2,nt+Math.PI*1.5),ht.closePath()});for(let w of[[0,1,2,3,4],[0,5,6,7,8],[0,9,10,11,12],[0,13,14,15,16],[0,17,18,19,20]])ut(...w);[0,1,2,5,9,13,17].forEach((w,H)=>ht[H?"lineTo":"moveTo"](tt(w),at(w))),ht.closePath(),O.fill(ht,"nonzero")}O.restore()},bt=(O,W,st)=>Math.hypot((O[9].x-O[0].x)*W,(O[9].y-O[0].y)*st),Bt=[[1,3,1],[440/720,4,2],[300/720,6,3]].flatMap(([O,W,st])=>Array.from({length:W*st},(Z,Y)=>({side:O,i:Y%W,nx:W,j:Math.floor(Y/W),ny:st}))),zt=(O,W)=>[[0,0,1,1],...Bt.map(({side:st,i:Z,nx:Y,j:tt,ny:at})=>{let _t=st*W/O,ht=(ut,w,H)=>w>1?ut*(1-H)/(w-1):0;return[ht(Z,Y,_t),ht(tt,at,st),_t,st]})],R=[4,12],Ut=null,Mt=null,ft=null,Et=0,Jt=0,At=document.createElement("canvas"),kt=document.createElement("canvas"),pe=document.createElement("canvas"),ee=()=>{if(ft.turn!==Et){ft=null;return}let[O,W,st,Z]=ft.parts[ft.found.length],Y=st*At.width,tt=Z*At.height,at=Math.min(1,1280/Y,720/tt);createImageBitmap(At,O*At.width,W*At.height,Y,tt,at<1?{resizeWidth:Math.round(Y*at),resizeHeight:Math.round(tt*at)}:void 0).then(_t=>Ut.postMessage({picture:_t,at:Jt+=1,sure:ft.found.length>0},[_t]),()=>{ft=null})},L=()=>{let O=new Worker("/mirror/vendor/face-worker.js");return O.ready=!1,O.onmessage=({data:W})=>{if("ready"in W){O.ready=W.ready;return}if(!ft)return;ft.found.push(W.found);let st=ft.found.length===ft.parts.length;if(!st&&(!R.includes(ft.found.length)||Mt&&Mt.of!==ft)){ee();return}let Z=[],Y=[];if(ft.found.forEach((tt,at)=>{let[_t,ht,ut,w]=ft.parts[at];tt.faceLandmarks.forEach((H,V)=>{Z.push(H.map(K=>({x:_t+K.x*ut,y:ht+K.y*w,z:K.z*ut}))),Y.push(tt.facialTransformationMatrixes?.[V])})}),ft.turn===Et){let tt=pe;if(Object.assign(tt,{width:kt.width,height:kt.height}).getContext("2d").drawImage(kt,0,0),Mt={picture:tt,faces:Z,matrices:Y,of:ft},!st){ee();return}}ft=null},O.onerror=()=>{O.ready=!1},O.postMessage({faces:4,sure:!0,wasm:"/mirror/vendor/wasm",model:"/mirror/vendor/face_landmarker.task"}),O};Ut={ready:!1};let T=(O,W,st,Z,Y,tt)=>{if(!ft){ft={turn:Et,found:[],parts:zt(W,st),hung:Y};let ut=Y?.older??Z,w=ut.videoWidth||ut.width,H=ut.videoHeight||ut.height;Object.assign(At,{width:w,height:H}).getContext("2d").drawImage(ut,0,0,w,H),Object.assign(kt,{width:O.canvas.width,height:O.canvas.height}).getContext("2d").drawImage(O.canvas,0,0),ee()}if(!Mt)return null;let at=[];for(let[ut,w]of Mt.faces.entries()){let H=k(w,Mt.matrices[ut],W,st,0,0);at.some(V=>S(V.middle,H.middle)<Math.max(V.wide,H.wide)*.5)||at.push(H)}O.drawImage(Mt.picture,0,0,W,st),ot.last=[];let _t=[],ht=Math.max(...at.map(ut=>ut.wide));for(let ut of at.filter(w=>w.wide>=ht*.4).sort((w,H)=>w.wide-H.wide)){let w={head:ut,raw:ut.at,yaw:ut.yaw,pitch:ut.pitch,roll:ut.roll,size:S(ut.at(127),ut.at(356)),pop:0,swing:0,bob:0,seen:tt,age:0,col:o($n,ut.yaw),row:o(Zn,ut.pitch)};_t.push(w)}U=Math.max(F,..._t.map(ut=>J(ut,c.hats,W,st))),Xt(O,W,st,at,Mt.of.hung),O.save(),O.translate(0,U);for(let ut of _t)for(let w of[c.neck,c.lip,c.eyes,c.hats])w&&Dt(O,W,st,ut,w,tt,!0,at);return O.restore(),{people:_t,heads:at}},Q=(O,W,st,{seen:Z,palms:Y,now:tt,shooting:at,video:_t,worn:ht,faces:ut,heads:w})=>{Z.length&&(f={hands:Z,at:tt});let H=Z.length?Z:f&&tt-f.at<wc?f.hands:[];if(H.length||(h=[]),c.hands)for(let[V,K]of H.entries())G(O,W,st,K,V,c.hands,tt,at);lt={w:W,h:st,worn:ht,faces:ut,seen:H,now:tt,video:_t};for(let V of g)V(O,{w:W,h:st,palms:Y,hands:Z,heads:w,now:tt})},ot=(O,W,st,Z,Y,{count:tt,now:at,palms:_t=[],hands:ht=[],video:ut,hung:w,still:H=!1})=>{H&&(a=[],F=0),!a.length&&at-E>Jd&&(x=v),tt!==null&&(l=at);let V=tt!==null?tt<=1:at-l<Uy;if(W!==y&&(y&&(P+=(Math.min(at-A,500)-P)*.1),y=W,A=at),!V)Mt=null,Et=0;else if((Et||=at)&&Ut.ready&&ut&&[c.neck,c.lip,c.eyes,c.hats].some(Boolean)){let xt=T(O,st,Z,ut,w,at);return xt&&(O.save(),O.translate(0,U),Q(O,st,Z,{seen:ht,palms:_t,now:at,shooting:V,video:ut,worn:xt.people,faces:xt.heads,heads:xt.heads}),O.restore()),ot.room=xt?U:0,ct.tick(tt,ot.last.length>0),!!xt}let K=A+Math.max(200,P*3),nt=at<=K,j=[];for(let[xt,Rt]of W.faceLandmarks.slice(0,6).entries()){let jt=k(Rt,W.facialTransformationMatrixes?.[xt],st,Z,...Y(xt));jt.age=W.faceAge?.[xt]??0,j.some(de=>S(de.middle,jt.middle)<Math.max(de.wide,jt.wide)*.5)||j.push(jt)}a=a.filter(xt=>at-xt.seen<Jd);let dt=new Set(a);for(let xt of j){let Rt=null,jt=xt.wide*.9;for(let le of dt){let ce=Math.hypot(le.head.middle[0]-xt.middle[0],le.head.middle[1]-xt.middle[1]);ce<jt&&(Rt=le,jt=ce)}Rt?dt.delete(Rt):(Rt={swing:0,swingSpeed:0,bob:0,bobSpeed:0,pop:0,popSpeed:0},a.push(Rt));let de=c.hats?.wobble??0,ae={at:La(xt.at),yaw:xt.yaw,pitch:xt.pitch,roll:xt.roll,size:S(xt.at(127),xt.at(356))};Rt.follow??=Hr();let xe=Rt.follow(ae,{now:at,since:at-A}),nn={...xe,at:La(xe.at)};for(let le of["yaw","pitch","roll","size"])Rt[le]=nn[le];let Jn=Math.min(.05,Rt.seen===void 0?0:(at-Rt.seen)/1e3),Kn=xt.middle;if(Rt.was&&Jn>0){let le=ce=>Math.max(-1,Math.min(1,(Kn[ce]-Rt.was[ce])/xt.wide));Rt.swingSpeed+=-le(0)*5*de,Rt.bobSpeed+=-le(1)*4*de;for(let ce=Jn;ce>0;ce-=.01){let me=Math.min(.01,ce);Rt.swingSpeed+=(-150*Rt.swing-7*Rt.swingSpeed)*me,Rt.swing+=Rt.swingSpeed*me,Rt.bobSpeed+=(-200*Rt.bob-9*Rt.bobSpeed)*me,Rt.bob+=Rt.bobSpeed*me;let Te=de&&xt.has(13)&&xt.has(14)?S(xt.at(13),xt.at(14))/S(xt.at(33),xt.at(263)):0;Rt.popSpeed+=(170*((Te>.16?.18:0)-Rt.pop)-11*Rt.popSpeed)*me,Rt.pop+=Rt.popSpeed*me}}Rt.was=Kn,Rt.age=xt.age,Rt.seen=nt?at:K,Rt.head={...xt,at:nn.at},Rt.raw=xt.at,Rt.leaving=xt.middle[0]<xt.wide||xt.middle[0]>st-xt.wide||xt.middle[1]<0||xt.middle[1]>Z-xt.wide/2;let Se=(le,ce,me)=>me!==void 0&&Math.abs(ce-le[me])<(le[1]-le[0])*.65?me:o(le,ce);Rt.col=Se($n,Rt.yaw,Rt.col),Rt.row=Se(Zn,Rt.pitch,Rt.row)}let St=a.filter(xt=>xt.seen===at||!xt.leaving&&!V&&at-xt.seen<wc).sort((xt,Rt)=>xt.head.wide-Rt.head.wide),Ct=St.filter(xt=>xt.seen===at);for(let xt=St.length-1;xt>=0;xt--)St[xt].seen!==at&&Ct.some(Rt=>S(Rt.head.middle,St[xt].head.middle)<Math.max(Rt.head.wide,St[xt].head.wide)*1.5)&&St.splice(xt,1);let wt=Math.ceil(Math.max(0,...St.map(xt=>J(xt,c.hats,st,Z)))/(Z*.03))*Z*.03;(wt>=F||at-D>1500)&&(F=wt,D=at),wt===F&&(D=at);let Vt=F;U+=(Vt-U)*(1-Math.exp(-Math.min(1e3,at-N)/Dy)),N=at,(H||Math.abs(U-Vt)<1)&&(U=Vt),ot.room=U,Xt(O,st,Z,St.map(xt=>xt.head),w),ot.last=[];let Ft=a.filter(xt=>at-xt.seen<Ry).map(xt=>xt.head);if(St.length&&[c.neck,c.lip,c.eyes,c.hats].some(Boolean)){let xt=O.canvas.width/st,Rt=Math.round(st*xt),jt=Math.round(Z*xt);(yt.width!==Rt||yt.height!==jt)&&Object.assign(yt,{width:Rt,height:jt});let de=yt.getContext("2d");de.setTransform(xt,0,0,xt,0,U*xt),de.clearRect(0,-U,st,Z);for(let ae of St)for(let xe of[c.neck,c.lip,c.eyes,c.hats])xe&&Dt(de,st,Z,ae,xe,at,V,Ft);Lt(de,st,Z,ht.filter(ae=>St.some(xe=>bt(ae,st,Z)>xe.head.wide*.35))),O.drawImage(yt,0,0,st,Z)}ot.grow=x,O.save(),O.translate(0,U),Q(O,st,Z,{seen:ht,palms:_t,now:at,shooting:V,video:ut,worn:St,faces:Ft,heads:Ct.map(xt=>xt.head)}),O.restore(),ct.tick(tt,ot.last.length>0);let se=j.some(xt=>xt.age<Sc)&&[c.neck,c.lip,c.eyes,c.hats].some(Boolean)||!!c.hands&&ht.length>0;return ot.last.length>0||!se},gt={list:Ey.map(O=>b(v*O)),get:()=>x,set:O=>{x=b(O),E=performance.now()}},ct=Hd({size:gt,shelf:r,wearing:r.byId.has(m)?m:null});return ot}var Vi=1280,Kd=400,Fy=4e3,Ny=250,Oy=200,By=250,ky=1200,zy=2,Vy=.12,Hy=3e3,jd=9e3,Qd=768,Gy=260,Wy=6,Xy=200,qy=5,Yy=300,$y=800,Zy=1500,Jy=.03,xr=(i,t)=>Object.assign(document.createElement("canvas"),{width:i,height:t}),Ec=(i,t,e,n)=>{let s=Math.max(e/t.width,n/t.height);i.drawImage(t,(e-t.width*s)/2,(n-t.height*s)/2,t.width*s,t.height*s)};async function Mw({view:i,canvas:t,files:e,hands:n,on:s,backdrops:r,keep:o=()=>null,report:a={}}){let l=new Map(r.map(w=>[w.id,w])),h=w=>new URL(w,import.meta.url).href,f=(w,H)=>new Promise((V,K)=>{let nt=new Worker(h(w));nt.onmessage=({data:j})=>j.ready?V(nt):K(new Error(`its model did not load: ${j.why??w}`)),nt.onerror=j=>K(new Error(`${w} did not start: ${j.message}`)),nt.postMessage(H)}),[c,d]=await Promise.all([Tc({base:h("./"),roomMost:Vy}),f("./face-worker.js",{faces:4,far:!0,wasm:e.wasm,model:e.model})]),u=w=>f("./cutout-worker.js",{wasm:e.wasm,model:h("./selfie_segmenter.tflite"),also:w}),p=await import(h("../toon/toon.js")).then(async({createToon:w,createWorn:H})=>H(await w(),o)).catch(w=>(console.warn("[touch] no cartoon props:",w),null)),_=null,g=null,m=null,b=0,v=!0,x=0,E=()=>_?.pick(g&&!v?{style:g,strength:m}:null);try{_=jh()}catch(w){console.warn("[touch] no makeup in the mirror:",w)}let y=Cc({keepMs:Kd}),A=Rc(),P=th(),M=t.getContext("2d"),S=xr(1,1),I={faceLandmarks:[]},k=-1/0,z=!1,B=0,U=null,N=-1,F=!1,D=0,J=0,q=0,mt=0,Tt=0,Gt=null,Xt=null,Dt=Promise.resolve(),G=w=>{Xt=w??null;let H=p?.wear(Xt).catch(K=>{console.warn(`[touch] no ${w}:`,K)}),V=p?.has(Xt)?null:Xt;return V===Gt?Promise.all([Dt,H]):(Gt&&globalThis.mirrorPick(null,"hats"),Gt=V,Dt=Promise.resolve(V&&globalThis.mirrorPick(V)).catch(K=>{console.warn(`[touch] no ${V}:`,K)}),Promise.all([Dt,H]))},lt=new Map,yt=w=>(lt.has(w)||(lt.set(w,(async()=>{let{colours:H,picture:V}=l.get(w),K=xr(Vi,Vi),nt=K.getContext("2d");if(V){let dt=await fetch(new URL(V,document.baseURI).href);if(!dt.ok)throw new Error(`${V}: ${dt.status}`);return await createImageBitmap(await dt.blob())}let j=nt.createLinearGradient(0,0,0,Vi);return H.forEach((dt,St)=>j.addColorStop(St/Math.max(1,H.length-1),dt)),nt.fillStyle=j,nt.fillRect(0,0,Vi,Vi),K})()),lt.get(w).catch(()=>lt.delete(w))),lt.get(w)),Lt=-1/0,bt=-1/0,Bt=null,zt=null,R="",Ut=null,Mt=!1,ft=null,Et=null,Jt=null,At="",kt=0,pe=0,ee=0,L=()=>u(h("../glam/selfie_multiclass_256x256.tflite")),T=null,Q=()=>kt>Wy&&ee>Gy,ot=w=>{kt+=1,kt>2&&(ee+=(Math.min(1e3,w-pe)-ee)*(kt===3?1:.3)),pe=w},gt=()=>zt&&R===At?zt:null,ct=async w=>{if(w!==Ut&&(Ut=w,ft=zt=null,kt=0,At="",Mt=!1,!!w))try{let[H]=await Promise.all([yt(w),Et??=u()]);Ut===w&&(ft=H),(T??=L()).catch(()=>{})}catch(H){Et=null,console.warn("[touch] no backdrop, the room stays:",H),Ut===w&&(Mt=!0)}},O=(w,H,V)=>(K,nt)=>{K.save(),K.beginPath(),K.rect(0,0,H,nt+1),K.clip(),K.translate(0,nt+1),K.scale(1,-1),Ec(K,w,H,V),K.restore()},W=(w,H,V=!1)=>{z=!0,J=performance.now(),B=Math.max(B+1,H),d.postMessage({picture:w,at:B,fresh:V},[w])};d.onerror=w=>{F=!0,a.face={n:D,found:0,ms:0,trouble:"it stopped"},U?.(null),console.warn("[touch] the face reader stopped, no hats:",w.message)},d.onmessage=({data:w})=>{if(z=!1,D+=1,a.face={n:D,found:w.found.faceLandmarks.length,ms:performance.now()-J},q=performance.now()+(performance.now()-J)*zy,U&&w.at===U.at){U(w.found);return}let H=w.found.faceLandmarks.length,V=performance.now(),K=V-mt;Tt+=(Math.min(ky,K)-Tt)*.3,b=K>Yy?Math.max(0,b)+1:K<Xy?Math.min(0,b)-1:0,(v?b<=-qy:b>=2||K>$y)&&(v=!v,E()),mt=V,!(!H&&w.at-k<Kd)&&(y.see("faces",w.found.faceLandmarks,w.at),A.add(w.at,w.found.facialTransformationMatrixes),I=w.found,H&&(k=w.at))};let st=async w=>{if(F)return null;let H,V=await new Promise(K=>{U=K,H=setTimeout(()=>K(null),Fy),W(w,performance.now(),!0),U.at=B});return clearTimeout(H),U=null,V?.faceLandmarks.length?V:null},Z=w=>w*Math.min(1,By/(Tt*1.6||1)),Y=w=>{let{at:H,list:V}=n();return w-H<Ny?V:[]},tt=()=>{requestAnimationFrame(tt);let{videoWidth:w,videoHeight:H}=i,V=!!(Gt||ft||p?.on()||_&&g)&&!F&&s()&&w>0;if(t.hidden!==!V&&(t.hidden=!V,V||(c.room=0,I={faceLandmarks:[]},y.reset(),Jt?.reset())),!V||i.currentTime===N)return;N=i.currentTime;let K=performance.now(),nt=Math.min(1,Vi/Math.max(w,H)),j=Math.round(w*nt),dt=Math.round(H*nt);if(t.width!==j||t.height!==dt){for(let Ft of[t,S])Object.assign(Ft,{width:j,height:dt});y.reset(),I={faceLandmarks:[]}}S.getContext("2d").drawImage(i,0,0,j,dt),!z&&!U&&K>=q&&(z=!0,createImageBitmap(S).then(Ft=>{U?(z=!1,Ft.close()):W(Ft,K)},()=>{z=!1}));let St=y.now(K).faces.slice(0,I.faceLandmarks.length),Ct=St.map(Ft=>Ft.points);if(_?.on()){if(!_.draw(M,S,{faces:St.map(Ft=>({points:Ft.points.map(({x:se,y:xt})=>[se,xt]),age:Ft.age,patience:Z(Ft.age),nose:[Ft.points[1].real.x,Ft.points[1].real.y]})),hands:Y(K).map(Ft=>Ft.map(({x:se,y:xt})=>[se,xt])),now:K}))return}else M.drawImage(S,0,0);let wt=null;if(ft&&!Q()){if(P.add(K,{bodies:[]},Ct),At!==`${Ut} ${j} ${dt}`){At=`${Ut} ${j} ${dt}`;let se=At;Et.then(xt=>{if(At!==se)return;let Rt={postMessage:(ae,xe)=>xt.postMessage({...ae,hands:Y(performance.now())},xe)};Jt=jc(null,Rt,j,dt);let{moving:jt}=l.get(Ut)??{},de=ft;xt.onmessage=ae=>{let{mask:xe,took:nn}=ae.data;xe&&ot(performance.now()),xe&&gt()?.see(xe.pixels,xe.width,xe.height,performance.now()-nn),Rt.onmessage(ae)},Jt.scene(de,!1,null,jt?ae=>{let xe=gt();xe?ae.drawImage(xe.canvas,0,0):Ec(ae,de,j,dt)}:null),jt&&qc(jt,j,dt).then(ae=>{At===se&&(zt=ae,R=se)},ae=>{console.warn("[touch] the backdrop hangs still:",ae)})})}let Ft=gt();if(Ft){let{at:se,list:xt}=n();Ft.hands(xt,se),Ft.step(K)}Jt?.(M,K,P.between),Bt!==ft&&(Bt=ft,bt=K),Jt?.drawn()&&(Lt=K,wt={above:O(Ft?.canvas??ft,j,dt),older:Jt.older()})}let Vt={...I,facialTransformationMatrixes:A.now(K,I.facialTransformationMatrixes),faceLandmarks:Ct,faceAge:St.map(Ft=>Z(Ft.age))};if(p?.live(M,Vt,Y(K),K),!Gt){c.room=0,c.last=[];return}c(M,Vt,j,dt,()=>[0,0],{count:null,now:K,video:S,hands:Y(K),hung:wt})};requestAnimationFrame(tt);let at=async(w,H,V=!0)=>{let{width:K,height:nt}=w,j=Math.min(K,Math.round(nt*4/3)),dt=K>j*1.05?[0,K-j]:[0],St;try{let Ct=await(T??=L()),[wt,Vt,...Ft]=await Promise.all([createImageBitmap(w),createImageBitmap(w,{resizeWidth:Qd,resizeHeight:Math.round(Qd*nt/K)}),...dt.map(jt=>createImageBitmap(w,jt,0,j,nt,{resizeWidth:256,resizeHeight:256}))]),{mask:se,person:xt}=await new Promise((jt,de)=>{St=setTimeout(()=>de(new Error(`no cut-out after ${jd} ms`)),jd),Ct.onmessage=({data:ae})=>{ae.mask&&jt(ae)},Ct.onerror=ae=>de(new Error(ae.message)),Ct.postMessage({hands:H,full:wt,guide:Vt,pieces:Ft,places:dt.map(ae=>[ae/K,j/K])},[wt,Vt,...Ft])}),Rt=0;for(let jt of se.pixels)jt>>>24>230&&(Rt+=1);return Rt>se.pixels.length*Jy?xt:null}catch(Ct){return console.warn("[touch] the kept picture keeps its room:",Ct),(await Promise.resolve(T).catch(()=>null))?.terminate(),T=null,V?await at(w,H,!1):null}finally{clearTimeout(St)}},_t=new WeakMap,ht=Promise.resolve(),ut=async(w,{wear:H,scene:V,makeup:K=null})=>{if(!H&&!V)return w.picture;let{width:nt,height:j}=w.picture,{w:dt,h:St}=w,Ct=xr(nt,j),wt=Ct.getContext("2d");wt.drawImage(w.picture,0,0);let Vt=w.live&&w.had===`${H} ${V}`&&w.makeup===K?w.live:null,Ft=null;if(V){let xt=w.bare??w,Rt=await(xt.people??=at(xt.picture,await w.palms)),jt=Rt&&(_t.get(w.picture)??Qc(w.picture,Rt));if(jt&&_t.set(w.picture,jt),Ft=jt&&await yt(V).catch(()=>null),xt.uncut=!Ft&&!Vt,Ft)Ec(wt,Ft,nt,j),wt.drawImage(jt,0,0);else if(Vt)return Vt}if(!H)return Ct;let se=w.faces??=await st(await w.small());return!se&&!(p?.has(H)&&w.seen)?Vt??Ct:(await G(H),wt.setTransform(nt/dt,0,0,j/St,0,0),p?.has(H)?(p.kept(wt,se,w.seen,dt,St,w.hands),Ct):(c(wt,{...se,faceAge:se.faceLandmarks.map(()=>0)},dt,St,()=>[0,0],{count:null,now:performance.now(),video:w.picture,hands:w.hands,hung:Ft&&{above:O(Ft,dt,St),older:null},still:!0}),Ct))};return{tryOn:{pick:G,room:()=>t.hidden||!t.height?0:(c.room??0)*Math.max(innerWidth/t.width,innerHeight/t.height)},makeup:{has:!!_,pick(w,H){w===g&&H===m||(g||(x=performance.now()),g=w,m=H,E())},later:()=>!!g&&v&&performance.now()-x>Zy},backdrops:{pick:ct,trouble:()=>Mt,later:()=>!!ft&&Q(),lost:()=>!t.hidden&&!Q()&&!!ft&&performance.now()-Math.max(Lt,bt)>Hy},face(){let w=null;for(let H of I.faceLandmarks){let V=H.map(({y:dt})=>dt),K=H.map(({x:dt})=>dt),nt=Math.min(...V),j=Math.max(...V)-nt;(!w||j>w.high)&&(w={x:(Math.min(...K)+Math.max(...K))/2,y:nt+j/2,high:j})}return w},state:()=>({reads:D,makeup:_?.state()??null,worn:t.hidden?0:c.last?.length??0,faces:I.faceLandmarks.length,hung:!t.hidden&&!!(ft&&Jt?.drawn()),moving:gt()?.state()??null,apart:Math.round(ee),cuts:kt}),async still(){let{videoWidth:w,videoHeight:H}=i,V=xr(w,H),K=Math.min(1,Vi/Math.max(w,H)),nt=Math.round(w*K),j=Math.round(H*K),dt=t.hidden?null:xr(t.width,t.height);dt&&!p?.quick(dt.getContext("2d"),Y(performance.now()))&&dt.getContext("2d").drawImage(t,0,0),V.getContext("2d").drawImage(i,0,0,w,H);let St=performance.now(),Ct=Y(St),wt=new Promise(Ft=>{let se=()=>{let{at:xt,list:Rt}=n();xt>St?Ft(Rt):performance.now()-St>Oy?Ft(Ct):setTimeout(se,20)};se()}),Vt=p?.seen()??null;return{picture:V,live:dt,seen:Vt,makeup:t.hidden||!_||v?null:g,had:(!Gt||c.last?.length)&&(!p?.on()||Vt?.like.length)&&(!ft||!Q()&&Jt?.drawn())?`${Xt} ${ft?Ut:null}`:null,w:nt,h:j,hands:Ct,palms:wt,small:()=>createImageBitmap(V,{resizeWidth:nt,resizeHeight:j}),faces:null,people:null}},dress(w,H){let V=ht.then(()=>ut(w,H));return ht=V.catch(()=>{}),V}}}export{Mw as createProps};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
