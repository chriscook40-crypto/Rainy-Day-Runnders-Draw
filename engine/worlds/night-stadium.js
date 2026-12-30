// World: a rainy stadium at night. A world exports create(stage, episode, helpers) and returns update(t, z, beat).
export function create(stage, ep) {
const{T,S,U,cv,tex,M,glow,mesh,box,rnd}=stage;
S.background=new T.Color('#0a1030');S.fog=new T.FogExp2('#2b2f5c',.0125);
const G=new T.Group();S.add(G);           // fixed scenery: jumps forward in 160 m steps, so the track never ends
const grassC=cv(512,512,(g,w,h)=>{g.fillStyle='#8f9f8a';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const l=70+rnd()*150;g.strokeStyle=`rgba(${l*.8},${l},${l*.62},.5)`;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*6-3,y-5-rnd()*9);g.stroke()}});
const bumpC=cv(512,512,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);for(let i=0;i<30000;i++){const l=rnd()*255|0;g.strokeStyle=`rgba(${l},${l},${l},.5)`;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*5-2.5,y-6-rnd()*7);g.stroke()}});
S.add(new T.HemisphereLight('#8fa6ff','#1d3a24',.85));
const key=new T.DirectionalLight('#fff1d6',2.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-14,right:14,top:22,bottom:-30,near:1,far:90});key.shadow.bias=-.0006;S.add(key,key.target);
const rim=new T.DirectionalLight('#5fa8ff',1.1);rim.position.set(-20,14,-30);S.add(rim);
const wetC=cv(512,1024,(g,w,h)=>{g.fillStyle='#4a4a4a';g.fillRect(0,0,w,h);g.filter='blur(16px)';for(let i=0;i<70;i++){const l=rnd()<.55?235:20;g.fillStyle=`rgba(${l},${l},${l},.6)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*70,10+rnd()*36,0,0,7);g.fill()}});
const uni={...U,wet:{value:tex(wetC)}};
const gm=new T.MeshStandardMaterial({map:tex(grassC,14,90,1),bumpMap:tex(bumpC,14,90),bumpScale:2.2,roughness:.75,color:'#fff'});
gm.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D refl,wet;uniform mat4 rvp;uniform float time;')
 .replace('#include <map_fragment>',`#include <map_fragment>
 float st=smoothstep(-.03,.03,sin(vW.z*3.14159/8.));vec3 gr=mix(vec3(.05,.30,.09),vec3(.09,.42,.13),st);
 float trk=step(7.9,abs(vW.x));gr=mix(gr,vec3(.42,.10,.07),trk);diffuseColor.rgb*=gr*1.7;
 float ln=smoothstep(.13,.09,abs(abs(vW.x)-5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92),ln*.9);
 float W=smoothstep(.25,.8,texture2D(wet,vW.xz*vec2(.055,.028)).r);diffuseColor.rgb*=mix(1.,.62,W);`)
 .replace('#include <opaque_fragment>',`vec3 vd=normalize(cameraPosition-vW);float fr=pow(1.-max(vd.y,0.),4.);
 vec4 rc=rvp*vec4(vW,1.);vec2 ru=rc.xy/rc.w*.5+.5;vec2 jt=normal.xy*.012+vec2(sin(vW.z*9.+time*5.)*.0012,0.);vec3 ac=vec3(0.);float tw=0.;
 for(int i=-6;i<=6;i++){float f=float(i);float k=exp(-f*f*.06);ac+=min(texture2D(refl,ru+jt+vec2(sin(f*2.3)*.0022,f*.0085)).rgb,vec3(4.))*k;tw+=k;}
 outgoingLight+=ac/tw*(.10+.95*fr)*mix(.30,1.25,W);
 #include <opaque_fragment>`)};
const ground=mesh(new T.PlaneGeometry(32,360).rotateX(-Math.PI/2),gm,0,0,-150,G);ground.castShadow=false;
const boards=ep.boards??[['RAINY DAY RUNNERS','#ffd400'],['KEEP MOVING','#18e0c8']],BN=[0,1,2,3].map(i=>boards[i%boards.length]);
const ledM=BN.map(([t,c])=>{const k=cv(1024,150,(g,w,h)=>{g.fillStyle='#05060f';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);g.font=`900 ${t.length>15?78:96}px Inter`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+4)});return new T.MeshBasicMaterial({map:tex(k,1,1,1),color:new T.Color(2.4,2.4,2.4)})});
for(const s of[-1,1]){for(let i=0;i<40;i++){box(.3,1.25,8,'#11131f',s*8.6,.62,-i*8+8,G);const p=mesh(new T.PlaneGeometry(7.9,1.15),ledM[i%4],s*8.42,.64,-i*8+8,G,0);p.rotation.y=-s*Math.PI/2}
 for(let k=0;k<11;k++)box(1.6,1+k*1.05,340,M(k%2?'#1b2348':'#141a38',{roughness:.8}),s*(11+k*1.6),(1+k*1.05)/2,-150,G).castShadow=false;
 box(9,.4,340,M('#20264a',{metalness:.5}),s*27,17.5,-150,G).castShadow=false;const e=mesh(new T.BoxGeometry(.18,.22,340),glow(s<0?'#18e0c8':'#ff3d7f',2.6),s*22.5,17.3,-150,G,0)}
const N=7600,cr=new T.InstancedMesh(new T.CapsuleGeometry(.27,.5,3,8),M('#fff',{roughness:.8}),N),hd=new T.InstancedMesh(new T.SphereGeometry(.21,10,8),M('#fff',{roughness:.7}),N),ar=new T.InstancedMesh(new T.CapsuleGeometry(.075,.55,2,5),M('#fff',{roughness:.8}),N),ph=new T.InstancedMesh(new T.BoxGeometry(.09,.13,.05),glow('#dfeaff',4),420),D=new T.Object3D(),crowd=[];
const kit=ep.crowdColours??['#ffd400','#ff5a5f','#f4f4f4','#19c3b2','#3d7bff','#ff9a3c'],skin=['#f2c9a5','#c68a5e','#8a5a3a','#5b3a27'];
for(let i=0;i<N;i++){const s=i%2?1:-1,k=Math.floor(rnd()*11);crowd.push([s*(11+k*1.6),1+k*1.05+.5,10-rnd()*300,rnd()*6.28]);const c=new T.Color(kit[Math.floor(rnd()*kit.length)]);crowd[i].push(c,new T.Color(skin[Math.floor(rnd()*4)]));for(const m of[cr,ar,hd])m.setColorAt(i,c)}
for(const m of[cr,hd,ar,ph]){m.frustumCulled=false;S.add(m)}
const beamM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color('#ffe9bf')}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform vec3 c;void main(){float e=pow(abs(dot(normalize(n),v)),2.2);gl_FragColor=vec4(c*e*pow(u.y,1.7)*.42,1.);}'});
for(let i=0;i<9;i++)for(const s of[-1,1]){const z=-i*40-22;const g=new T.Group();g.position.set(s*22,16.6,z);box(6,2.2,.4,'#222a4a',0,0,0,g);for(let a=0;a<5;a++)for(let b=0;b<2;b++)mesh(new T.CircleGeometry(.44,18),glow('#fff3d2',5),-2.3+a*1.15,-.5+b,.25,g,0);G.add(g);
 const h=26,c=new T.Mesh(new T.CylinderGeometry(.9,6.5,h,32,1,true),beamM);c.position.set(s*13.5,8.5,z+4);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(s*.62,.7,-.2).normalize());G.add(c)}
const RN=2600,rain=new T.InstancedMesh(new T.BoxGeometry(.012,.75,.012),new T.MeshBasicMaterial({color:'#b9cdfa',transparent:true,opacity:.34,depthWrite:false}),RN),rd=[];rain.frustumCulled=false;for(let i=0;i<RN;i++)rd.push([rnd()*26-13,rnd()*14,-rnd()*44+1,20+rnd()*7]);S.add(rain);
const MOOD={dusk:['#c25a4a','#6a4a78',0],night:['#0a1030','#2b2f5c',0],rain:['#0a1030','#2b2f5c',1],storm:['#171a24','#3a4256',1],gold:['#2a1540','#6a4a5c',.5]};
const update=(t,z,B,l={})=>{
 const[sk0,fg,wet]=MOOD[l.mood??'rain'];S.background.set(sk0);S.fog.color.set(fg);rain.count=Math.round(RN*wet);
 G.position.z=-Math.floor(-z/160)*160;key.position.set(9,26,z+6);key.target.position.set(0,0,z-14);
 let q=0,pq=0;crowd.forEach(([a,b,c0,p,col,sk],i)=>{let c=c0-300*Math.floor((c0-z+290)/300);if(c>z-3||c<z-105)return;const j=Math.max(0,Math.sin(t/B*Math.PI+p))*.28;
  D.position.set(a,b+j,c);D.updateMatrix();cr.setMatrixAt(q,D.matrix);cr.setColorAt(q,col);ar.setColorAt(q,col);hd.setColorAt(q,sk);D.position.y+=.62;D.updateMatrix();hd.setMatrixAt(q,D.matrix);
  D.position.set(a+(i%4<2?.3:-.3),b+j+(p>4?.62:.05),c);D.updateMatrix();ar.setMatrixAt(q,D.matrix);if(i%18==0&&pq<420){D.position.set(a+.3,b+j+1.1,c);D.updateMatrix();ph.setMatrixAt(pq++,D.matrix)}q++});
 cr.count=hd.count=ar.count=q;ph.count=pq;for(const m of[cr,hd,ar])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;ph.instanceMatrix.needsUpdate=true;
 for(let i=0;i<RN;i++){const r=rd[i],yy=((r[1]-t*r[3])%14+14)%14,zz=-(((-r[2]+z)%44+44)%44)-4;D.position.set(r[0],yy,z+zz);D.rotation.set(.16,0,.05);D.updateMatrix();rain.setMatrixAt(i,D.matrix)}rain.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0)};
return{update,hide:[ground,rain]};
}
