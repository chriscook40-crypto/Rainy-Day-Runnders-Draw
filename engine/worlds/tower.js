// World: a giant block tower in the clouds. Moods: sky, vanish (floor falls away), lava, belt (factory), collapse (storm), summit.
import { buildTimeline } from '../timeline.js';
export function create(stage, ep) {
const{T,S,cv,tex,M,glow,mesh,box,rnd}=stage,G=new T.Group(),D=new T.Object3D(),C=c=>new T.Color(c),PI=Math.PI,tl=buildTimeline(ep),far=new T.Group();S.add(G,far);
S.fog=new T.FogExp2('#bfe6ff',.007);
const hemi=new T.HemisphereLight('#eaf6ff','#8a86b8',1.15),key=new T.DirectionalLight('#fff3dc',2.1);S.add(hemi,key,key.target);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-18,right:18,top:24,bottom:-34,near:1,far:90});key.shadow.bias=-.0006;
const PAINT=['#e8483f','#f08a24','#e0b020','#3fae5a','#2f8fd8','#8a55d6','#e0559a'],pick=a=>a[Math.floor(rnd()*a.length)],side=()=>rnd()<.5?-1:1;
const bevel=(w,h,d,r=.07)=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);return new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:2}).translate(0,0,-(d-2*r)/2)},cube=bevel(1,1,1);
// sky dome
const sky={top:{value:C('#fff')},low:{value:C('#fff')}};const dome=new T.Mesh(new T.SphereGeometry(330,32,20),new T.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:sky,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 top,low;void main(){gl_FragColor=vec4(mix(low,top,smoothstep(-.05,.5,h)),1.);}'}));dome.frustumCulled=false;far.add(dome);
// the path: 2 m blocks, laid out fresh around the runner in every picture
const COL=5,ROW=66,tiles=new T.InstancedMesh(bevel(1.95,1.2,1.95,.09),M('#fff',{roughness:.6}),COL*ROW);tiles.frustumCulled=false;tiles.castShadow=tiles.receiveShadow=true;S.add(tiles);
const gaps=tl.cues.filter(c=>c.move=='JUMP'),beams=tl.cues.filter(c=>c.move=='BALANCE').map(c=>[c.z+.5,c.z-c.hold*tl.levels[c.level].speed-.5]);
const inGap=(zr,z)=>Math.abs(zr-z)<1.99,hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const FLOOR={sky:['#8fd06a','#7fc45e'],vanish:['#f0a8c8','#e698bc'],lava:['#6b5566','#5f4b5c'],belt:['#7d8aa6','#7280a0'],collapse:['#8a78b8','#7e6cae'],summit:['#f0d27a','#e8c668']},tc=C('#fff'),zero=new T.Matrix4().makeScale(0,0,0);
const lay=(z,mood)=>{const r0=Math.floor(z/2)+2,f=FLOOR[mood];let i=0;for(let r=0;r<ROW;r++){const k=r0-r,zr=k*2,d=z-zr,gap=gaps.some(g=>inGap(zr,g.z)),beam=beams.some(([a,b])=>zr<a&&zr>b);
 for(let c=0;c<COL;c++,i++){const x=(c-2)*2;if(gap){tiles.setMatrixAt(i,zero);continue}
  let drop=0;const h=hash(k,c);if(beam&&c!=2)drop=Math.max(0,24-d-h*5);else if((mood=='vanish'||mood=='collapse')&&(c==0||c==4)&&h<.62)drop=Math.max(0,19-d-h*9);
  D.position.set(x,-.6-drop*drop*.09,zr);D.rotation.set(drop*.05*(h-.5),0,drop*.09*(h-.5));D.scale.setScalar(1);D.updateMatrix();tiles.setMatrixAt(i,D.matrix);
  tc.set(f[(k+c)&1]);if(mood=='belt'&&((k%4+4)%4)==Math.abs(c-2))tc.set('#c99a35');if(drop>0)tc.lerp(C('#c0504a'),Math.min(.6,drop*.12));tiles.setColorAt(i,tc)}}
 D.rotation.set(0,0,0);tiles.instanceMatrix.needsUpdate=true;tiles.instanceColor.needsUpdate=true};
// repeating scenery, every 160 m
const inst=(geo,mat,n,put,parent=G)=>{const m=new T.InstancedMesh(geo,mat,n*3);for(let i=0;i<n;i++){D.rotation.set(0,0,0);D.scale.set(1,1,1);const c=put(i,D),z=D.position.z;for(let k=0;k<3;k++){D.position.z=z-160*k;D.updateMatrix();m.setMatrixAt(i+n*k,D.matrix);m.setColorAt(i+n*k,C(c))}}m.frustumCulled=false;m.castShadow=m.receiveShadow=true;parent.add(m);return m};
const W=()=>M('#fff',{roughness:.65}),isle=[];for(let i=0;i<26;i++){const s=i%2?1:-1;isle.push([s*(15+rnd()*24),-7+rnd()*9,-i*6.1,3.5+rnd()*4])}
const green=new T.Group(),lava=new T.Group(),belt=new T.Group(),storm=new T.Group();G.add(green,lava,belt,storm);
inst(cube,W(),26,(i,d)=>{const[x,y,z,w]=isle[i];d.position.set(x,y,z);d.scale.set(w,1.1,w);return'#6fbf52'},green);
inst(cube,W(),52,(i,d)=>{const[x,y,z,w]=isle[i>>1],k=i%2;d.position.set(x,y-1.7-k*2,z);d.scale.set(w*(.8-k*.3),2.2,w*(.8-k*.3));return k?'#7d5a3c':'#946b47'},green);
inst(cube,W(),26,(i,d)=>{const[x,y,z]=isle[i];d.position.set(x,y+1.6,z);d.scale.set(.6,2.4,.6);return'#7a5230'},green);
inst(cube,W(),52,(i,d)=>{const[x,y,z]=isle[i>>1],k=i%2;d.position.set(x,y+3+k*1.3,z);d.scale.setScalar(k?1.5:2.4);return k?'#5fb84a':'#4aa33e'},green);
const cloudM=M('#fff',{roughness:1,emissive:'#fff',emissiveIntensity:.12});let kx,ky,kz;
const clouds=inst(cube,cloudM,150,(i,d)=>{if(i%5==0){kx=side()*(12+rnd()*48);ky=i%2?-16-rnd()*8:9+rnd()*18;kz=-rnd()*160}d.position.set(kx+(i%5-2)*2.6,ky+rnd()*1.4,kz+rnd()*3);d.scale.set(3.4+rnd()*2,1.6+rnd()*2,3+rnd()*2);return'#ffffff'});clouds.castShadow=false;
// side towers of stacked blocks
let sx,sz,sy;inst(cube,W(),150,(i,d)=>{if(i%5==0){sx=side()*(8.6+rnd()*3.4);sz=-rnd()*160;sy=-4}sy+=2.2;d.position.set(sx,sy-1,sz);d.rotation.y=rnd()*.5;d.scale.setScalar(2.1);return pick(PAINT)});
// lava: glowing lake, falls and dark pillars
const lt=tex(cv(512,512,(g,w,h)=>{g.fillStyle='#d8481a';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.fillStyle=['#f07a1e','#a82c12','#f7a030'][i%3];const s=32*(1+(rnd()*3|0));g.fillRect(rnd()*w,rnd()*h,s,s)}}),10,24,1),lake=mesh(new T.PlaneGeometry(200,480).rotateX(-PI/2),new T.MeshBasicMaterial({map:lt,color:'#e0c8c0'}),0,-9,-190,lava,0);
inst(cube,W(),64,(i,d)=>{d.position.set(side()*(10+rnd()*26),-5+rnd()*5,-rnd()*160);const w=2+rnd()*4;d.scale.set(w,9+rnd()*18,w);return pick(['#4a3a48','#594452','#3d3040'])},lava);
for(let i=0;i<24;i++){const f=mesh(cube,new T.MeshBasicMaterial({map:lt,color:'#e8b8a0'}),(i%2?1:-1)*(12+i%5*3),0,-i*18,lava,0);f.scale.set(2.2,20,2.2)}
// factory: turning gears and pipes
const gears=[],gearG=(()=>{const s=new T.Shape(),n=10;for(let i=0;i<n*4;i++){const a=i/(n*4)*2*PI,r=i%4<2?1:.8;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const h=new T.Path();h.absarc(0,0,.3,0,2*PI,true);s.holes.push(h);return new T.ExtrudeGeometry(s,{depth:.25,bevelSize:.03,bevelThickness:.03})})();
for(let i=0;i<44;i++){const s=i%2?1:-1,g=mesh(gearG,M(['#d89a30','#5f83b8','#c4584a','#58a08a'][i%4],{metalness:.35,roughness:.45}),s*(9+i%3*1.8),(i%5)*1.9-1,-i*10,belt);g.scale.setScalar(2.2+i%3);gears.push([g,(i%4<2?1:-1)*(.5+i%3*.2)])}
for(const s of[-1,1])for(const y of[-2.2,7.5]){const p=mesh(new T.CylinderGeometry(.7,.7,480,16).rotateX(PI/2),M('#64748f',{metalness:.4}),s*8.6,y,-200,belt)}
// storm: blocks tumbling out of the sky
const FN=130,fall=new T.InstancedMesh(cube,W(),FN),fd=Array.from({length:FN},(_,i)=>{fall.setColorAt(i,C(pick(PAINT)));return[side()*(8+rnd()*22),rnd()*46,rnd()*110,3+rnd()*4,1+rnd()*2,rnd()*6]});fall.frustumCulled=false;fall.castShadow=true;S.add(fall);
// the block tower ahead, with the golden block on top. It gets closer every level
const tower=new T.Group();far.add(tower);for(let i=0;i<15;i++){const w=34-i*1.7,b=mesh(cube,M(PAINT[i%7],{roughness:.7}),Math.sin(i*2.1)*1.6,-46+i*7,0,tower,0);b.scale.set(w,6.9,w);b.rotation.y=Math.sin(i*1.7)*.12}
const gold=mesh(cube,new T.MeshStandardMaterial({color:'#ffc52e',emissive:'#ff9a1a',emissiveIntensity:.35,roughness:.25,metalness:.3}),0,64,0,tower,0);gold.scale.setScalar(9);
// block friends cheering at the side
const faceT=(kind,bg)=>tex(cv(256,256,(g,w)=>{g.fillStyle=bg;g.fillRect(0,0,w,w);const eye=x=>{g.fillStyle='#fff';g.beginPath();g.arc(x,104,34,0,7);g.fill();g.fillStyle='#1a1630';g.beginPath();g.arc(x,110,17,0,7);g.fill()};eye(78);eye(178);g.strokeStyle='#1a1630';g.lineCap='round';g.lineWidth=13;g.beginPath();if(kind=='happy')g.arc(128,150,44,.35,PI-.35);else g.arc(128,222,44,PI+.45,-.45);g.stroke();if(kind=='grumpy'){g.lineWidth=16;for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*20,72);g.lineTo(128+s*86,46);g.stroke()}}}),1,1,1);
const faced=(kind,c)=>{const m=M(c,{roughness:.6}),f=M('#fff',{map:faceT(kind,c),roughness:.6});return[m,m,m,m,f,m]},plain=new T.BoxGeometry(1,1,1);
const pals=[];for(let i=0;i<34;i++){const s=i%2?1:-1,g=new T.Group(),c=PAINT[i*3%7];const b=mesh(plain,faced('happy',c),0,.62,0,g);b.scale.setScalar(.95);const st=mesh(cube,M('#f2ead8'),0,-.55,0,g);st.scale.set(1.7,1.1,1.7);for(const q of[-1,1])box(.18,.55,.18,c,q*.62,.95,0,g).rotation.z=-q*.7;S.add(g);pals.push([g,b,s*(6.5+i%3*.5),-i*4.7,i])}
// moves
const block=(c,w,x,y,z,p=S)=>{const b=mesh(cube,c.isMaterial?c:M(c,{roughness:.55}),x,y,z,p);b.scale.setScalar(w);return b},trim=glow('#ffd23c',1.25);
const build={
 END(l){const z=l.z1-32;for(let i=0;i<=12;i++){const a=i/12*PI;block(PAINT[i%7],1.35,Math.cos(a)*5.4,Math.sin(a)*4.8+.6,z).rotation.z=a}for(const s of[-1,1]){box(.14,4,.14,'#f4f4f4',s*5,2,z+4);const f=mesh(new T.PlaneGeometry(1.7,1),M('#2fae5a',{side:2}),s*5-s*.9,3.5,z+4)}if(l.index>=tl.levels.length-2){const b=mesh(cube,gold.material,0,8.2,z);b.scale.setScalar(2.4);b.rotation.y=.6}},
 JUMP({z}){const rs=[];for(let k=Math.round(z/2)-3;k<=Math.round(z/2)+3;k++)if(inGap(k*2,z))rs.push(k*2);for(const e of[Math.max(...rs)+1.15,Math.min(...rs)-1.15])box(9.9,.1,.26,trim,0,.05,e).castShadow=false},
 DUCK({z,t},mv){const g=new T.Group();g.position.set(0,9,z);S.add(g);for(let i=0;i<9;i++)block(i%2?'#e8483f':'#f4efe2',1.02,(i-4)*1.04,-6.8,0,g);for(const x of[-3.6,3.6])box(.16,7,.16,'#5a5470',x,-3.2,0,g);mv.push(T1=>{g.rotation.x=Math.sin((T1-t)*1.9)*.32})},
 side(c,mv){const s=c.move=='LEFT'?1:-1,q=PAINT[c.level%2?5:0];for(const[x,w,y]of[[.95,2.3,1.17],[3.3,2.3,1.17],[2.1,1.7,3.2]]){const b=mesh(plain,faced('grumpy',w<2?'#e0b020':q),s*x,y,c.z-1.2);b.scale.setScalar(w);mv.push(T1=>{b.position.y=y+(w<2?Math.max(0,Math.sin(T1*4+x))*.16:0)})}},
 LEFT:(c,m)=>build.side(c,m),RIGHT:(c,m)=>build.side(c,m),
 KICK({z,t},mv){const b=mesh(plain,faced('grumpy','#f08a24'),0,0,0);b.scale.setScalar(.85);const pile=[];for(let r=0;r<3;r++)for(let k=0;k<5-r;k++)pile.push([block(PAINT[(r*2+k)%7],1.5,0,0,0),(k-(4-r)/2)*1.55,.76+r*1.52]);mv.push(T1=>{const d=T1-t;b.visible=d<1.1;b.position.set(0,.45+(d>0?7*d-7*d*d:0),d<0?z-2.2+d*5:z-2.2-24*d);b.rotation.set(d*9,0,d*3);const e=Math.max(0,d-.85);pile.forEach(([m,x,y],i)=>{m.position.set(x+x*2.6*e,Math.max(-9,y+(5+i%4*1.4)*e-9*e*e),z-24-(5+i%3*3)*e);m.rotation.set(e*3,e*(i%2?4:-4),0);m.visible=e<2})})},
 // Safety: the wall is darker than the rest and bursts away and shrinks, or it flashes as it rushes past
 PUNCH({z,t},mv){for(let r=0;r<4;r++)for(let k=0;k<7;k++){const m=M(PAINT[(k+r*2)%7],{roughness:.6});m.color.multiplyScalar(.68);const x0=(k-3)*1.12,y0=.57+r*1.12,b=block(m,1.1,x0,y0,z-3),vx=(k-3)*2.1+(r%2?.6:-.6),vy=2.5+r*1.3,vz=-15-((k*7+r*3)%5);mv.push(T1=>{const d=Math.max(0,T1-t),sh=Math.max(0,1-d/.5);b.visible=Math.abs(T1-t)<14&&sh>0;b.scale.setScalar(1.1*sh+.001);b.position.set(x0+vx*d,y0+vy*d,z-3+vz*d);b.rotation.set(d*5,d*4*(k%2?1:-1),d*2)})}},
 FREEZE({z,t,hold},mv){for(const s of[-1,1]){const b=mesh(plain,faced('grumpy','#8a55d6'),0,2.1,z-7);b.scale.setScalar(4.2);mv.push(T1=>{const u=T1-t,o=u<-.4?1:u>hold-.3?Math.min(1,(u-hold+.3)/.4):Math.max(0,1-(u+.4)/.5)+(u>.1?.32*Math.abs(Math.sin((u-.1)*2.2)):0);b.position.x=s*(2.15+5.2*o)})}},
 BALANCE({z}){for(const x of[-1.25,1.25]){box(.16,1.5,.16,'#f4efe2',x,.75,z+1.6);block('#e8483f',.42,x,1.6,z+1.6)}},
 // the boss: rises up, takes three punches (beats 0, 2, 4), and falls apart. A little friend was inside all along
 BOSS({z,t,hold},mv){const g=new T.Group();g.position.z=z-12.5;S.add(g);const parts=[],hits=[t,t+hold/2,t+hold],add=(m,w,x,y,q,h,geo=cube)=>{const b=mesh(geo,m,x,y,q,g);b.scale.setScalar(w);parts.push([b,x,y,q,h,parts.length])},cs=['#6a3fb0','#7a4cc4','#5a339a'];
  for(let r=0;r<5;r++)for(let k=0;k<5;k++)add(M(cs[(r*3+k*2)%3],{roughness:.6}),1.3,(k-2)*1.3,.7+r*1.3,0,r==4&&k%4==0?1:2);
  for(const s of[-1,1]){for(let i=0;i<3;i++)add(M(cs[i],{roughness:.6}),1.25-i*.05,s*(4+i*1.05),3.6-i*.55,.3+i*.55,s<0?0:1);add(M('#e8483f'),1.9,s*6.9,1.9,2.2,s<0?0:1);add(M('#f4efe2'),1.35,s*1.3,3.55,.75,2);add(M('#1a1630'),.62,s*1.15,3.4,1.25,2);add(M('#2e1a58'),.55,s*1.75,4.5,.95,2);add(M('#2e1a58'),.55,s*1.2,4.3,.95,2);add(M('#f0b428'),.9,s*2.4,7.5,0,1)}for(let i=0;i<4;i++)add(M(i%2?'#f4efe2':'#fff'),.6,(i-1.5)*.68,1.6,.75,2);
  const pal=mesh(plain,faced('happy','#e0559a'),0,.6,0,g);pal.scale.setScalar(1.15);
  mv.push(T1=>{const u=T1-t,up=T.MathUtils.smoothstep(u,-5.2,-3.4);let k=0;for(const h of hits)if(T1>h)k+=Math.exp(-(T1-h)*5);g.position.y=-11*(1-up)+Math.sin(T1*3)*.08*up;g.position.z=z-12.5-1.3*k;g.rotation.x=-.16*k;const e2=T1-hits[2];
   for(const[b,x,y,q,h,i]of parts){const d=Math.max(0,T1-hits[h]),sh=Math.max(0,1-d/1.5);b.visible=sh>0;const w=b.userData.w??=b.scale.x;b.scale.setScalar(w*sh+.001);const sway=h<2?Math.sin(T1*3+x)*.12:0;b.position.set(x+(x*1.7+(i%3-1)*2)*d,y+sway+(4+i%4*1.6)*d-7*d*d,q-(9+i%5*2)*d);b.rotation.set(d*4,d*(i%2?3:-3),d*2)}
   pal.visible=e2>0;const a=Math.min(1,Math.max(0,e2)/.8);pal.position.set(4.1*a,.6+Math.sin(a*PI)*2.2+(a==1?Math.abs(Math.sin(e2*6))*.5:0),2*a)})}};
const MOOD={sky:['#3d9be0','#c9ecff',.006,1],vanish:['#7a6fd0','#ffd3c2',.007,1],lava:['#3b1c38','#a8482e',.010,.72],belt:['#31528a','#a9c4de',.010,.9],collapse:['#2c2458','#c07a86',.009,.75],summit:['#4a90d8','#ffe6b0',.006,1.05]};
const update=(t,z,B,l={})=>{const m=l.mood??'sky',[a,b,den,li]=MOOD[m];sky.top.value.set(a);sky.low.value.set(b);S.fog.color.set(b);S.fog.density=den;hemi.intensity=1.15*li;key.intensity=2.1*li;far.position.z=z;
 green.visible=m!='lava'&&m!='belt';lava.visible=m=='lava';belt.visible=m=='belt';storm.visible=fall.visible=m=='collapse';clouds.visible=m!='lava';cloudM.color.set(m=='collapse'?'#8f86b4':m=='vanish'?'#ffe9e2':'#ffffff');
 tower.position.set(0,-6,-(m=='summit'?230:215-(l.index??0)*22));gold.rotation.y=t*.4;G.position.z=-Math.floor(-z/160)*160;key.position.set(9,26,z+6);key.target.position.set(0,0,z-14);lay(z,m);
 for(const[g,s]of gears)g.rotation.z=t*s;lt.offset.y=t*.012;
 pals.forEach(([g,b,x,c0,i])=>{const c=c0-160*Math.floor((c0-z+156)/160);g.visible=c<z-1&&m!='belt';g.position.set(x+Math.sign(x)*.4,0,c);b.position.y=.62+Math.max(0,Math.sin(t/B*PI+i))*.35;g.rotation.y=-Math.sign(x)*.45});
 if(fall.visible){fd.forEach(([x,y,c,v,w,p],i)=>{D.position.set(x,30-((y+t*v)%46),z-8-(((c-z)%110+110)%110));D.rotation.set(t*.8+p,t*.6+p,0);D.scale.setScalar(w);D.updateMatrix();fall.setMatrixAt(i,D.matrix)});fall.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0);D.scale.setScalar(1)}
};
return{update,hide:[],dry:true,build};
}
