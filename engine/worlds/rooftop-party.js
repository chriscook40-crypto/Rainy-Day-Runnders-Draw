// World: a rooftop party in a glowing city. The tower clock tells the real time if you press play at 11:50pm.
export function create(stage, R) {
const{T,S,cv,tex,M,glow,mesh,box,rnd,U}=stage,D=new T.Object3D(),C=c=>new T.Color(c),PI=Math.PI,TAU=PI*2,mid=R.midnight;
S.fog=new T.FogExp2('#141034',.0042);
const sky=mesh(new T.PlaneGeometry(700,260),new T.MeshBasicMaterial({fog:false,map:tex(cv(16,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#05061c');q.addColorStop(.45,'#150f3d');q.addColorStop(.7,'#4a1f63');q.addColorStop(.82,'#8a3566');g.fillStyle=q;g.fillRect(0,0,w,h)}),1,1,1)}),0,70,-260,S,0);
S.add(new T.HemisphereLight('#8f9cff','#3a1d4a',1.1));
const key=new T.DirectionalLight('#fff0dc',2.5);key.position.set(3.5,8,3);key.target.position.set(0,.8,-6);S.add(key,key.target);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:22});key.shadow.bias=-.0006;key.shadow.radius=5;
const rims=[['#ff2e88',-5],['#21d4ff',5]].map(([c,x])=>{const l=new T.PointLight(c,60,16);l.position.set(x,3.2,-9.5);S.add(l);return l});
// dance floor
const tileM=new T.MeshStandardMaterial({color:'#fff',roughness:.25});tileM.onBeforeCompile=s=>{Object.assign(s.uniforms,{refl:U.refl,rvp:U.rvp});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D refl;uniform mat4 rvp;').replace('#include <opaque_fragment>','vec4 rp=rvp*vec4(vW.x,0.,vW.z,1.);vec2 ru=rp.xy/rp.w*.5+.5;vec3 rc=vec3(0.);for(int i=-2;i<=2;i++)rc+=texture2D(refl,ru+vec2(0.,float(i)*.004)).rgb*.2;outgoingLight=outgoingLight*.35+diffuseColor.rgb*.5+min(rc,vec3(1.5))*.34;\n#include <opaque_fragment>')};
const NX=16,NZ=13,tiles=new T.InstancedMesh(new T.BoxGeometry(.95,.1,.95),tileM,NX*NZ);tiles.receiveShadow=true;tiles.frustumCulled=false;S.add(tiles);
for(let i=0;i<NX*NZ;i++){D.position.set(i%NX-NX/2+.5,-.05,1-Math.floor(i/NX));D.updateMatrix();tiles.setMatrixAt(i,D.matrix);tiles.setColorAt(i,C('#222'))}
const base=box(40,.3,40,'#0b0b18',0,-.27,-10);
// railing, lamps, string lights
for(let x=-9;x<=9;x+=1.5)box(.06,1,.06,'#2b2c4a',x,.5,-11.8);box(19,.07,.09,glow('#ff2e88',1.5),0,1.02,-11.8);box(19,.05,.06,glow('#21d4ff',1.2),0,.12,-11.8);
const bulbs=[];for(const[x0,z0,x1,z1]of[[-7,-10,0,-11.5],[7,-10,0,-11.5],[-7,-10,-6,-3],[7,-10,6,-3]])for(let i=0;i<=13;i++){const k=i/13;bulbs.push([x0+(x1-x0)*k,3.9-1.1*Math.sin(k*PI),z0+(z1-z0)*k])}
const bulb=new T.InstancedMesh(new T.SphereGeometry(.055,12,10),glow('#ffd9a0',1.7),bulbs.length);bulbs.forEach((b,i)=>{D.position.set(...b);D.updateMatrix();bulb.setMatrixAt(i,D.matrix)});bulb.frustumCulled=false;S.add(bulb);for(const x of[-7,7])box(.1,4,.1,'#2b2c4a',x,2,-10);
// disco balls
const discos=[-2.75,2.75].map(x=>{const g=new T.Group();g.position.set(x,2.95,-7.4);S.add(g);const n=[];const b=new T.InstancedMesh(new T.BoxGeometry(.085,.085,.02),new T.MeshStandardMaterial({roughness:.12,metalness:.35,color:'#fff'}),420);let k=0;for(let r=1;r<13;r++){const a=r/13*PI,m=Math.round(Math.sin(a)*36);for(let q=0;q<m&&k<420;q++){const f=q/m*TAU;D.position.set(Math.sin(a)*Math.cos(f)*.4,Math.cos(a)*.4,Math.sin(a)*Math.sin(f)*.4);D.lookAt(D.position.clone().multiplyScalar(2));D.updateMatrix();b.setMatrixAt(k,D.matrix);b.setColorAt(k,C('#fff').multiplyScalar(.45+rnd()*1.1));k++}}b.count=k;D.rotation.set(0,0,0);g.add(b);mesh(new T.SphereGeometry(.385,24,18),M('#444c66'),0,0,0,g);box(.02,2,.02,'#333',x,4.35,-7.4);return g});
// moving light beams
const beamM=c=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,uniforms:{c:{value:C(c)}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform vec3 c;void main(){float e=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*e*e*u.y*u.y*.36,1.);}'});
const beams=['#ff2e88','#21d4ff','#ffd23c','#a45cff','#21d4ff','#ff2e88'].map((c,i)=>{const b=new T.Mesh(new T.CylinderGeometry(.05,1.5,16,32,1,true).translate(0,-8,0),beamM(c));b.position.set((i-2.5)*2.7,.2,-11.4);S.add(b);return b});
// city
const win=cv(256,512,(g,w,h)=>{g.fillStyle='#0c0e24';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=16)for(let x=6;x<w;x+=16){const r=rnd();if(r<.5){g.fillStyle=r<.3?`rgba(255,${190+rnd()*50|0},120,${.35+rnd()*.65})`:r<.42?`rgba(120,200,255,${.3+rnd()*.5})`:'rgba(255,90,170,.7)';g.fillRect(x,y,8,9)}}});
const wt=tex(win,1,1,1),bm=new T.MeshBasicMaterial({map:wt,color:'#c8c8e8'});for(let i=0;i<84;i++){const far=i<46,x=(rnd()-.5)*(far?190:130),w=6+rnd()*8;if(Math.abs(x)<9+w/2&&!far)continue;const h=(far?14:8)+rnd()*(far?22:13)-(Math.abs(x)<14?10:0);const b=mesh(new T.BoxGeometry(w,Math.max(6,h),w),bm,x,h/2-12,far?-120-rnd()*40:-62-rnd()*30,S,0);const uv=b.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*w/16,uv.getY(k)*h/32)}
// clock tower
const tw=new T.Group();tw.position.set(0,-12,-58);S.add(tw);box(7,24,7,'#3a3560',0,12,0,tw);box(8.4,8.4,7.6,'#4a4378',0,24.2,0,tw);const roof=mesh(new T.ConeGeometry(6.2,6,4),M('#2b2750'),0,31.4,0,tw);roof.rotation.y=PI/4;for(let y=3;y<19;y+=2.6)for(const x of[-1.9,0,1.9])box(.8,1.5,.1,glow('#ffca7a',.9),x,y,3.53,tw);
const cc=cv(512,512,()=>{}),ct=new T.CanvasTexture(cc);ct.colorSpace=T.SRGBColorSpace;mesh(new T.CircleGeometry(3.6,64),new T.MeshBasicMaterial({map:ct,fog:false}),0,24.2,3.86,tw,0);const ringM=glow('#ffd23c',1.4),rg=mesh(new T.TorusGeometry(3.7,.17,12,64),ringM,0,24.2,3.9,tw,0);
const clock=t=>{const g=cc.getContext('2d'),s=t-mid;g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff6dc';g.fillRect(0,0,512,512);g.translate(256,256);g.fillStyle=g.strokeStyle='#1a1638';for(let i=0;i<60;i++){g.save();g.rotate(i*PI/30);const b=i%5==0;g.fillRect(b?-7:-2,-240,b?14:4,b?44:18);g.restore()}const hand=(a,l,w,c)=>{g.save();g.rotate(a);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(0,24);g.lineTo(0,-l);g.stroke();g.restore()};hand(s/43200*TAU,118,24,'#1a1638');hand(s/3600*TAU,190,15,'#1a1638');hand(Math.floor(s+.02)/60*TAU,205,6,'#e02a5a');g.beginPath();g.arc(0,0,17,0,7);g.fill();ct.needsUpdate=true};
// fireworks: a few early, none in the last minute, then everything at midnight
const FC=['#ff3d7f','#ffd23c','#35e0ff','#8dff6a','#c77bff','#ff8a3c'],shots=[];for(let t=20;t<mid-70;t+=9+rnd()*8)shots.push(t);for(let i=0;i<7;i++)shots.push(mid+.05+i*.16);for(let t=mid+1.6;t<R.duration;t+=.42+rnd()*.3)shots.push(t);
const FS=shots.map((t,i)=>({t,x:(rnd()<.5?-1:1)*(9+rnd()*27),y:15+rnd()*9,z:-75-rnd()*18,c:C(FC[i%6]).multiplyScalar(2.1),r:7+rnd()*5}));
const PN=80,dirs=Array.from({length:PN},(_,i)=>{const y=1-2*(i+.5)/PN,a=i*2.39996,r=Math.sqrt(1-y*y);return[r*Math.cos(a),y,r*Math.sin(a)]}),FW=16,fw=new T.InstancedMesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({fog:false}),PN*3*FW);fw.setColorAt(0,C('#fff'));fw.frustumCulled=false;S.add(fw);const cT=C('#fff');
const fire=t=>{let n=0;for(const s of FS){const d=t-s.t;if(d<0||d>2.3||n>=PN*3*(FW-1))continue;const fade=Math.max(0,1-(d/2.3)**2);for(let k=0;k<3;k++){const e=Math.max(0,d-k*.07),R0=s.r*(1-Math.exp(-2.6*e));for(const q of dirs){D.position.set(s.x+q[0]*R0,s.y+q[1]*R0-1.1*e*e,s.z+q[2]*R0);D.scale.setScalar(fade*(1.25-k*.36));D.updateMatrix();fw.setMatrixAt(n,D.matrix);fw.setColorAt(n,cT.copy(s.c).multiplyScalar(.35+.65*fade));n++}}}D.scale.setScalar(1);fw.count=n;fw.visible=n>0;fw.instanceMatrix.needsUpdate=true;fw.instanceColor.needsUpdate=true};
// confetti
const CN=650,conf=new T.InstancedMesh(new T.PlaneGeometry(.07,.045),new T.MeshStandardMaterial({side:2,roughness:.4,emissive:'#fff',emissiveIntensity:.05}),CN),cd=Array.from({length:CN},(_,i)=>{conf.setColorAt(i,C(FC[i%6]));return[rnd()*11-5.5,rnd()*5,-2.6-rnd()*8,.5+rnd()*.7,rnd()*6]});conf.frustumCulled=false;S.add(conf);
const col=C('#fff');
const update=(t,b,o)=>{ // o: {hush: 0-1 lights down for a freeze, energy: 0-1}
 const pulse=.5+.5*Math.cos((b%1)*TAU),party=t>=mid,e=party?1:o.energy;
 for(let i=0;i<NX*NZ;i++){const x=i%NX,z=Math.floor(i/NX),r=Math.hypot(x-7.5,z-6),w=.5+.5*Math.sin(r*.8-b*PI/4),chk=(x+z+Math.floor(b/2))%2;col.setHSL((.8+.1*Math.sin(b*PI/32+x*.13)+(chk?.0:-.24)+(party?.12*Math.sin(z*.5+b*.2):0)+1)%1,.85,(.10+.17*w*e+.05*pulse*chk)*(1-.65*o.hush));tiles.setColorAt(i,col)}tiles.instanceColor.needsUpdate=true;
 rims.forEach((l,i)=>l.intensity=(38+22*pulse)*(1-.6*o.hush)*(i?1:1));key.intensity=2.5*(1-.35*o.hush);
 discos.forEach((d,i)=>d.rotation.y=(i?-1:1)*t*.6);beams.forEach((q,i)=>{q.visible=o.hush<.5;q.rotation.set(-.42+.12*Math.sin(t*.7+i),0,PI+.55*Math.sin(b*PI/16+i*1.05))});
 clock(t);fire(t);conf.visible=party;if(party)cd.forEach(([x,y,z,v,p],i)=>{const d=t-mid,yy=5.2+y-d*v-(i%2?0:-0);const Y=d*v<5+y?yy:((yy%5.2)+5.2)%5.2;D.position.set(x+Math.sin(t*1.6+p)*.22,Y,z);D.rotation.set(t*3+p,t*2.2+p,p);D.updateMatrix();conf.setMatrixAt(i,D.matrix)}),conf.instanceMatrix.needsUpdate=true;D.rotation.set(0,0,0);
};
return{update,hide:[tiles,base]};
}
