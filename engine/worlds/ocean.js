// World: running along the sea floor with a megashark behind you. Moods: reef (bright), wreck, trench (dark and glowing).
export function create(stage, ep) {
const{T,S,cv,tex,M,glow,mesh,box,rnd}=stage,G=new T.Group(),D=new T.Object3D(),C=c=>new T.Color(c),PI=Math.PI;S.add(G);
S.background=C('#1593b8');S.fog=new T.FogExp2('#1593b8',.022);
const hemi=new T.HemisphereLight('#c8f6ff','#2b5a6a',1.5),key=new T.DirectionalLight('#e9fbff',2.6);S.add(hemi,key,key.target);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-16,right:16,top:22,bottom:-30,near:1,far:90});key.shadow.bias=-.0006;
const uni={time:{value:0},light:{value:1}};
// sand with moving light ripples
const sand=cv(512,512,(g,w,h)=>{g.fillStyle='#cdb98c';g.fillRect(0,0,w,h);for(let i=0;i<30000;i++){const l=120+rnd()*130;g.fillStyle=`rgba(${l},${l*.88},${l*.66},.35)`;g.fillRect(rnd()*w,rnd()*h,2,2)}for(let y=0;y<h;y+=32){g.strokeStyle='rgba(120,95,60,.28)';g.lineWidth=7;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/w*PI*4+y)*6);g.stroke()}});
const wave=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvW=(modelMatrix*wp).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vW;uniform float time,light;float cau(vec2 p){float a=0.;for(int i=0;i<3;i++){float f=float(i);p+=vec2(sin(p.y*1.3+time*.7+f*1.7),cos(p.x*1.2-time*.6+f*2.1))*.6;a+=abs(sin(p.x)+cos(p.y));}return pow(1.-clamp(a/4.2,0.,1.),3.);}`)
 .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*cau(vW.xz*.5+vW.y*.4)*.8*light;\n#include <opaque_fragment>')};return m};
const fg=new T.PlaneGeometry(60,360,60,180).rotateX(-PI/2),fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i),z=fp.getZ(i),e=Math.max(0,Math.abs(x)-6);fp.setY(i,e*.22+Math.sin(x*.7+z*PI/20)*.12*Math.min(1,e))}fg.computeVertexNormals();
const floor=mesh(fg,wave(new T.MeshStandardMaterial({map:tex(sand,15,90,1),color:'#b9a98c',roughness:.95})),0,0,-150,G);floor.castShadow=false;
// instanced scenery, repeats every 160 m
const inst=(geo,mat,n,put,parent=G)=>{const m=new T.InstancedMesh(geo,mat,n*2);for(let i=0;i<n;i++){D.rotation.set(0,0,0);D.scale.set(1,1,1);const c=put(i,D);const z=D.position.z;for(const k of[0,1]){D.position.z=z-160*k;D.updateMatrix();m.setMatrixAt(i+n*k,D.matrix);if(c)m.setColorAt(i+n*k,C(c))}}m.frustumCulled=false;m.castShadow=m.receiveShadow=true;parent.add(m);return m};
const side=()=>rnd()<.5?-1:1,pick=a=>a[Math.floor(rnd()*a.length)];
const rockG=new T.IcosahedronGeometry(1,2),rp=rockG.attributes.position,seen={};for(let i=0;i<rp.count;i++){const k=[0,1,2].map(j=>rp.getComponent(i,j).toFixed(2)).join();const f=seen[k]??=.8+rnd()*.38;rp.setXYZ(i,rp.getX(i)*f,rp.getY(i)*f,rp.getZ(i)*f)}rockG.computeVertexNormals();
const rockC=wave(M('#5b7f8c',{roughness:.9})),rockM=wave(M('#fff',{roughness:.9}));
inst(rockG,rockM,150,(i,d)=>{const s=side(),far=i<70;d.position.set(s*(far?17+rnd()*9:8+rnd()*7),far?2:.4,10-rnd()*160);const k=far?4+rnd()*5:.6+rnd()*1.7;d.scale.set(k,k*(far?1.5:.9),k);d.rotation.set(rnd()*3,rnd()*6,0);return pick(['#5b7f8c','#6f8a86','#7d7f95','#4f6f80'])});
const reef=new T.Group(),wreck=new T.Group(),trench=new T.Group();G.add(reef,wreck,trench);
const tube=new T.CylinderGeometry(.16,.24,1,10).translate(0,.5,0),bright=['#ff5d8f','#ff8a3c','#ffd23c','#b45cff','#ff4a4a','#35e0c0'];
let cx=0,cz=0,cc='',cs=1;inst(tube,wave(M('#fff',{roughness:.6})),620,(i,d)=>{if(i%8==0){cs=side();cx=cs*(6.6+rnd()*6);cz=10-rnd()*160;cc=pick(bright)}const a=rnd()*6.3;d.position.set(cx+Math.cos(a)*.5,(Math.abs(cx)-6)*.2,cz+Math.sin(a)*.5);d.scale.set(1+rnd(),.7+rnd()*2.2,1+rnd());d.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);return cc},reef);
inst(new T.SphereGeometry(.7,20,12,0,6.3,0,PI/2),wave(M('#fff',{roughness:.7})),90,(i,d)=>{const s=side(),x=6.5+rnd()*7;d.position.set(s*x,(x-6)*.2,10-rnd()*160);const k=.6+rnd()*1.2;d.scale.set(k,k*.8,k);return pick(bright)},reef);
const kelpM=wave(M('#fff',{side:2,roughness:.7})),old=kelpM.onBeforeCompile;kelpM.onBeforeCompile=s=>{old(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float time;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sw=position.y*position.y*.9;transformed.x+=sin(time*1.1+instanceMatrix[3].z*.6+position.y*3.)*sw;')};
inst(new T.PlaneGeometry(.34,1,1,10).translate(0,.5,0),kelpM,360,(i,d)=>{const x=7.2+rnd()*8;d.position.set(side()*x,(x-6)*.2,10-rnd()*160);d.scale.set(1+rnd()*.8,3+rnd()*5,1);d.rotation.y=rnd()*3;return pick(['#2f8f4a','#49a83c','#1f7a55','#7fae35'])});
// shipwreck: ribs, planks, barrels
const wood=wave(M('#8a5a36',{roughness:.85}));for(const k of[0,1])for(let i=0;i<16;i++){const z=-i*10-k*160,a=new T.Mesh(new T.TorusGeometry(8.6,.34,8,30,PI*(i%3?.42:.36)),wood);a.position.set(0,-.6,z);a.castShadow=true;wreck.add(a);const b=a.clone();b.rotation.y=PI;wreck.add(b);if(i%2)for(const s of[-1,1]){const p=mesh(new T.BoxGeometry(.25,.5,9.6),wood,s*(8.3-(i%4)*.3),1.6+(i%3)*1.4,z-4,wreck);p.rotation.x=.04*(i%3-1)}}
inst(new T.CylinderGeometry(.5,.5,1.2,18),wave(M('#fff',{roughness:.8})),60,(i,d)=>{d.position.set(side()*(6.4+rnd()*3),.5,10-rnd()*160);d.rotation.set(rnd()<.5?PI/2:0,rnd()*3,0);return pick(['#9a6a3c','#7c4f2c'])},wreck);
// trench: glowing crystals
for(const[c,n]of[['#19f0d0',60],['#c85cff',60],['#ffd23c',34]])inst(new T.ConeGeometry(.22,1,6).translate(0,.5,0),glow(c,2),n,(i,d)=>{const x=6.4+rnd()*6;d.position.set(side()*x,(x-6)*.2,10-rnd()*160);d.scale.set(1+rnd(),.6+rnd()*2,1+rnd());d.rotation.set(rnd()-.5,0,rnd()-.5)},trench);
// light shafts from the surface
const rayM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,uniforms:uni,vertexShader:'varying vec2 u;varying float k;uniform float time;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);k=.55+.45*sin(time*.5+w.z);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec2 u;varying float k;uniform float light;void main(){float e=sin(u.x*3.14159);gl_FragColor=vec4(vec3(.7,1.,.95)*e*e*u.y*.17*k*light,1.);}'});
for(let i=0;i<34;i++){const r=new T.Mesh(new T.PlaneGeometry(2+rnd()*3,24),rayM);r.position.set(rnd()*30-15,10,-i*9.4);r.rotation.z=.3;G.add(r)}
// bubbles and fish follow the camera
const BN=420,bub=new T.InstancedMesh(new T.SphereGeometry(.06,10,8),new T.MeshStandardMaterial({color:'#dffaff',roughness:.1,transparent:true,opacity:.55}),BN),bd=Array.from({length:BN},()=>[rnd()*26-13,rnd()*12,rnd()*44,.6+rnd()*1.4,.4+rnd()*1.7]);
const fishG=new T.SphereGeometry(.3,14,10).scale(1.5,.8,.4);{const q=fishG.attributes.position;for(let i=0;i<q.count;i++)if(q.getX(i)<-.28){const e=(-.28-q.getX(i))/.17;q.setY(i,q.getY(i)*(1+e*2.2))}fishG.computeVertexNormals()}
const FN=150,fish=new T.InstancedMesh(fishG,M('#fff',{roughness:.35}),FN),fd=Array.from({length:FN},(_,i)=>{const g=i/15|0;return[g,rnd()*3-1.5,rnd()*1.6-.8,rnd()*3-1.5,rnd()*6]});fd.forEach((f,i)=>fish.setColorAt(i,C(['#ffb01a','#ff5d8f','#ffe14a','#4ad6ff','#ff7a3c'][f[0]%5])));
for(const m of[bub,fish]){m.frustumCulled=false;S.add(m)}
// the megashark: cartoon, big grin
const makeShark=()=>{const g=new T.Group(),skin=wave(M('#fff',{roughness:.45,vertexColors:true})),dark=M('#4a6478',{roughness:.45,side:2});
 const pr=[[0,-5],[.28,-4.3],[.62,-3],[1.1,-1.2],[1.38,.6],[1.36,2],[1.12,3.2],[.72,4.2],[.3,4.75],[0,4.9]].map(p=>new T.Vector2(...p)),b=new T.LatheGeometry(new T.SplineCurve(pr).getPoints(46).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),40).rotateX(PI/2),q=b.attributes.position,col=[];
 for(let i=0;i<q.count;i++){const y=q.getY(i),m=T.MathUtils.smoothstep(y,-.55,-.2),a=C('#e9f1f4').lerp(C('#54738a'),m);col.push(a.r,a.g,a.b)}b.setAttribute('color',new T.Float32BufferAttribute(col,3));mesh(b,skin,0,0,0,g);
 const fin=(pts,x,y,z,rx,ry,rz)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),f=mesh(new T.ExtrudeGeometry(s,{depth:.12,bevelSize:.05,bevelThickness:.05,bevelSegments:2}),dark,x,y,z,g);f.rotation.set(rx,ry,rz);return f};
 fin([[-1,0],[1.1,0],[-.7,1.9]],.06,1.2,.6,0,-PI/2,0);for(const s of[-1,1]){fin([[-.7,0],[.9,0],[-1.1,2.6]],s*1.05,-.5,1.7,0,-PI/2,s*-1.9);mesh(new T.SphereGeometry(.24,16,12),M('#fff',{roughness:.2}),s*.86,.42,3.35,g);mesh(new T.SphereGeometry(.13,14,10),M('#0b1118',{roughness:.1}),s*1.03,.44,3.47,g);const br=box(.5,.1,.12,'#33495a',s*.86,.74,3.45,g);br.rotation.z=s*-.5}
 const tail=new T.Group();tail.position.z=-4.6;g.add(tail);const tf=mesh(new T.ExtrudeGeometry(new T.Shape([[0,0],[-1.5,2.5],[-.75,.1],[-1.2,-1.5]].map(p=>new T.Vector2(...p))),{depth:.12,bevelSize:.05,bevelThickness:.05}),dark,.06,0,0,tail);tf.rotation.y=-PI/2;
 for(let i=0;i<13;i++){const a=(i/12-.5)*2.5,c=mesh(new T.ConeGeometry(.1,.3,8),M('#fff',{roughness:.2}),Math.sin(a)*.98,-.42,3.05+Math.cos(a)*1.02,g);c.rotation.x=PI}
 const mo=mesh(new T.TorusGeometry(1,.1,8,30,2.6),M('#7a1f38'),0,-.34,3.05,g);mo.rotation.set(PI/2,0,(PI-2.6)/2);
 S.add(g);g.tick=t=>{tail.rotation.y=Math.sin(t*5)*.45};g.visible=false;return g};
const over=makeShark();over.scale.setScalar(1.25);
// moves
const std=(g,m,x,y,z)=>mesh(g,m,x,y,z),build={
 END(l){const z=l.z1-32;for(const s of[-1,1]){const r=mesh(rockG,rockC,s*5.6,1.5,z);r.scale.set(2,5,2)}const a=std(new T.TorusGeometry(5.4,.7,14,40,PI),M('#ffb01a',{roughness:.5}),0,2.2,z)},
 JUMP({z}){for(let i=-2;i<=2;i++){box(1.5,.5,.7,'#8a4f24',i*1.9,.25,z);const lid=std(new T.CylinderGeometry(.35,.35,1.5,18,1,false,0,PI),M('#a8622e',{roughness:.6}),i*1.9,.5,z);lid.rotation.set(0,0,PI/2);for(const x of[-.5,.5])box(.12,.56,.76,M('#ffd23c',{metalness:.5,roughness:.3}),i*1.9+x,.27,z);box(1.3,.06,.5,glow('#ffd23c',1.6),i*1.9,.53,z+.06)}},
 DUCK({z}){const m=std(new T.CylinderGeometry(.42,.55,13,20),wave(M('#8a5a36',{roughness:.8})),0,2.25,z);m.rotation.z=PI/2+.05;for(const x of[-5.2,5.2]){const r=std(rockG,rockC,x,1,z);r.scale.set(1.3,2.2,1.3)}for(let i=0;i<9;i++){const k=std(new T.PlaneGeometry(.22,.7),M('#3fa04a',{side:2}),-4+i,1.75,z+.4);k.rotation.y=i}box(8,.07,.07,glow('#35e0c0',1.4),0,1.62,z+.45)},
 side(c,mv){const s=c.move=='LEFT'?1:-1;for(let i=0;i<4;i++){const x=s*(-.3+i*1.4),g=new T.Group(),col=['#ff7ac0','#b57cff'][i%2];g.position.set(x,1.7,c.z);S.add(g);mesh(new T.SphereGeometry(.62,28,18,0,6.3,0,PI*.56),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.45,roughness:.25,side:2}),0,0,0,g);for(const e of[-.2,.2]){mesh(new T.SphereGeometry(.11,12,10),M('#fff'),e,.12,.57,g);mesh(new T.SphereGeometry(.06,10,8),M('#111'),e,.12,.66,g)}for(let k=0;k<7;k++){const a=k*.9;mesh(new T.CylinderGeometry(.05,.02,1.3,6),M(col),Math.cos(a)*.38,-.7,Math.sin(a)*.38,g)}mv.push(t=>{g.position.y=1.75+Math.sin(t*2+i)*.12;g.scale.y=1+Math.sin(t*4+i)*.05})}},
 LEFT:(c,m)=>build.side(c,m),RIGHT:(c,m)=>build.side(c,m),
 // Safety: the rings must not glow, sit under 9 m apart, or fill the screen at full strength, or they flash more than 3 times a second
 SWIM({z},mv){for(let i=0;i<3;i++){const zz=z-i*9,m=M(['#ff8a3c','#35a8e0','#ff8a3c'][i],{roughness:.6,transparent:true}),r=std(new T.TorusGeometry(2.5,.13,12,44),m,0,2.1,zz);mv.push(T1=>{const d=stage.cam.position.z-zz;m.opacity=Math.min(1,Math.max(0,(d-2.2)/3.5));r.visible=m.opacity>0;r.rotation.z=T1+i})}},
 PUNCH({z,t},mv){for(let r=0;r<4;r++)for(let k=0;k<7;k++){const g=new T.Group(),x0=(k-3)*1.05,y0=.5+r*.98;S.add(g);box(.96,.92,.9,M(['#a8713c','#8f5c2e'][(k+r)%2],{roughness:.8}),0,0,0,g);for(const y of[-.38,.38])box(1,.12,.94,'#6d4320',0,y,0,g);const vx=(k-3)*1.9+(r%2?.6:-.6),vy=3+r*1.1,vz=-8-((k*7+r*3)%5);mv.push(T1=>{const d=Math.max(0,T1-t);g.visible=Math.abs(T1-t)<14&&d<1.8;g.position.set(x0+vx*d,Math.max(.4,y0+vy*d-4*d*d),z-3+vz*d);g.rotation.set(d*3*(k%2?1:-1),d*2,d*(r-1.5)*2)})}},
 FREEZE({z,t,hold},mv){const k=makeShark();k.scale.setScalar(1.3);mv.push(T1=>{const u=(T1-t+.3)/(hold+.3);k.visible=u>-.1&&u<1.1;k.position.set(-24+48*u,3.1+Math.sin(T1*1.5)*.3,z-10.5-2*Math.sin(u*PI));k.rotation.set(0,PI/2-.25*Math.cos(u*PI),Math.sin(T1*2)*.05);k.tick(T1)})}};
const MOOD={reef:['#1287b0','#1590b8',.02,1],wreck:['#0f6b86','#0f6b86',.026,.7],trench:['#0a2a55','#0d356a',.024,.3],surface:['#1fa6cc','#2bb0d2',.018,1.1]};
const update=(t,z,B,l={})=>{const name=l.mood??'reef',[sky,fog,den,li]=MOOD[name];S.background.set(sky);S.fog.color.set(fog);S.fog.density=den;uni.time.value=t;uni.light.value=li;hemi.intensity=.65+li*.35;key.intensity=.7+li*.9;
 reef.visible=name!='wreck';wreck.visible=name=='wreck';trench.visible=name=='trench';
 G.position.z=-Math.floor(-z/160)*160;key.position.set(7,26,z+4);key.target.position.set(0,0,z-14);
 bd.forEach(([a,b,c,v,s],i)=>{D.rotation.set(0,0,0);D.position.set(a+Math.sin(t*2+i)*.15,(b+t*v)%12,z-3-(((c-z)%44+44)%44));D.scale.setScalar(s);D.updateMatrix();bub.setMatrixAt(i,D.matrix)});bub.instanceMatrix.needsUpdate=true;
 fd.forEach(([g,a,b,c,p],i)=>{const s=g%2?1:-1,u=((t*(1.6+g*.12)+g*7)%36)-18,wz=z-13-g*5;D.position.set(s*u+a,3.6+(g%4)*1.1+b+Math.sin(t*3+p)*.1,wz+c);D.rotation.set(0,(s>0?0:PI)+Math.sin(t*9+p)*.2,0);D.scale.setScalar(1);D.updateMatrix();fish.setMatrixAt(i,D.matrix)});fish.instanceMatrix.needsUpdate=true;
 over.visible=false;for(const b of l.shark??[]){const u=(t-(l.runStart+b*B))/4.5;if(u>0&&u<1){over.visible=true;over.position.set(Math.sin(u*3)*2.5,6.2-u*.6,z+9-52*u);over.rotation.set(0,PI,Math.sin(t*1.5)*.12);over.tick(t)}}
};
return{update,hide:[],dry:true,build};
}
