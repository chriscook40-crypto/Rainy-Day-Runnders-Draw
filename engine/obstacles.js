// Builds the object for each move at the exact spot the runner reaches on that beat.
import { P } from './figures.js';
export function createObstacles(stage, tl, build = {}) { // a world can replace any object through `build`
const{T,S,cv,tex,M,glow,mesh,box}=stage,moving=[];
const goal=(z)=>{const g=new T.Group(),w=glow('#ffffff',1.7);for(const x of[-4,4])box(.24,4,.24,w,x,2,0,g);box(8.24,.24,.24,w,0,4,0,g);const n=M('#cfd9ff',{roughness:.9});for(let i=0;i<25;i++)box(.035,4,.035,n,-4+i/3,2,-1.6,g);for(let i=0;i<13;i++)box(8,.035,.035,n,0,i/3,-1.6,g);g.position.z=z;S.add(g)};
let bm;const ballM=()=>{if(bm)return bm;const pr=[];const f1=(1+Math.sqrt(5))/2;for(const a of[-1,1])for(const b of[-f1,f1])pr.push([0,a,b],[a,b,0],[b,0,a]);const vs=pr.map(p=>new T.Vector3(...p).normalize());
  const c=cv(1024,512,(g,w,h)=>{const d=g.createImageData(w,h),v=new T.Vector3();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const th=y/h*Math.PI,ph=x/w*2*Math.PI;v.set(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));let m=0,m2=0;for(const q of vs){const k=v.dot(q);if(k>m){m2=m;m=k}else if(k>m2)m2=k}const s=m>.935?24:(m-m2<.012||Math.abs(m-.935)<.004)?150:245;const i=(y*w+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=s;d.data[i+3]=255}g.putImageData(d,0,0)});
  return bm=new T.MeshStandardMaterial({map:tex(c,1,1,1),roughness:.28})};
if(build.END)for(const l of tl.levels)build.END(l);else for(const l of tl.levels)goal(l.z1-34);
for(const c of tl.cues){const{move:n,t,z}=c,first=S.children.length;
 if(build[n])build[n](c,moving);else{
 if(n=='JUMP')for(let i=-2;i<=2;i++){box(1.7,.17,.17,glow('#ffd400',1.9),i*1.9,.75,z);box(1.7,.17,.17,'#f4f4f4',i*1.9,.45,z);for(const x of[-.8,.8])box(.12,.8,.12,M('#ff5a5f'),i*1.9+x,.4,z)}
 if(n=='DUCK'){for(const x of[-4.6,4.6])mesh(new T.CylinderGeometry(.72,.78,3.5,32),M('#ff4550',{roughness:.3}),x,1.75,z);for(let i=0;i<9;i++){const c=mesh(new T.CylinderGeometry(.6,.6,1.03,32),i%2?M('#fff',{roughness:.3}):M('#ff4550',{roughness:.3}),-4.1+i*1.03,2.15,z);c.rotation.z=Math.PI/2}box(8.6,.09,.09,glow('#ff8a3c',1.4),0,1.5,z+.35)}
 if(n=='LEFT'||n=='RIGHT'){const s=n=='LEFT'?1:-1;for(let i=0;i<4;i++){const x=s*(-.3+i*1.35),m=M('#ffc400',{roughness:.35});mesh(new T.CapsuleGeometry(.42,1.1,8,24),m,x,1.25,z);mesh(new T.SphereGeometry(.3,24,18),m,x,2.42,z);const b=mesh(new T.TorusGeometry(.43,.05,10,32),glow('#b36bff',3),x,1.35,z);b.rotation.x=Math.PI/2;box(.1,.7,.1,'#333',x,.3,z);box(.9,.08,.6,'#333',x,.04,z)}}
 if(n=='KICK'){goal(z-22);const b=mesh(new T.SphereGeometry(.42,40,28),ballM(),0,0,0);moving.push(T1=>{const d=T1-t;b.visible=Math.abs(d)<9;if(d<0)b.position.set(0,.42,z-2.2+d*5);else{const f=Math.min(1,d/.75);b.position.set(2.2*f,.42+4.2*f-1.8*f*f,z-2.2-20.5*f)}b.rotation.x=d*9})}
 if(n=='PUNCH'){for(let r=0;r<4;r++)for(let k=0;k<7;k++){const x0=(k-3)*1.22+(r%2?.3:-.3),y0=.4+r*.8,b=box(1.16,.74,.6,M(['#ff7a1a','#ffb01a'][(k+r)%2],{roughness:.5}),x0,y0,z-3);const vx=(k-3)*1.9+(r%2?.6:-.6),vy=4+r*1.5,vz=-9-((k*7+r*3)%5);moving.push(T1=>{const d=Math.max(0,T1-t);b.visible=Math.abs(T1-t)<14&&d<1.6;b.position.set(x0+vx*d,Math.max(.4,y0+vy*d-9*d*d),z-3+vz*d);b.rotation.set(d*5*(k%2?1:-1),d*4,d*(r-1.5)*3)})}}
 if(n=='POSE'){const c0=c;{const c=cv(1000,600,g=>{g.fillStyle='#ffc400';g.fillRect(0,0,1000,600);g.fillStyle='#ffa200';for(let y=0;y<6;y++)for(let x=y%2;x<10;x+=2)g.fillRect(x*100,y*100,100,100);g.translate(210,14);g.scale(5.8,5.8);g.lineCap=g.lineJoin='round';const dr=w=>{g.lineWidth=w;g.beginPath();g.arc(P[c0.fig][0][0],P[c0.fig][0][1],w/2+4.5,0,7);g.fill();for(const l of P[c0.fig][1]){g.beginPath();for(let i=0;i<l.length;i+=2)g[i?'lineTo':'moveTo'](l[i],l[i+1]);g.stroke()}};g.fillStyle=g.strokeStyle='#fff';dr(18);g.globalCompositeOperation='destination-out';dr(15)});
  const w=mesh(new T.PlaneGeometry(9.6,5.76),new T.MeshStandardMaterial({map:tex(c,1,1,1),emissiveMap:tex(c,1,1,1),emissive:'#fff',emissiveIntensity:.55,alphaTest:.5,side:2,roughness:.4}),0,2.88,z)}}
 if(n=='SAVE'){const s=c.side=='LEFT'?-1:1,b=mesh(new T.SphereGeometry(.42,40,28),ballM(),0,0,0);moving.push(T1=>{const d=T1-t;b.visible=d>-3&&d<1.1;const f=Math.min(1,Math.max(0,(d+1.5)/1.5));if(d<0)b.position.set(s*2.1*f*f,.42+Math.sin(f*2.1)*2.2,z-30+27*f);else b.position.set(s*(2.1+d*5),2.3+d*3-6*d*d,z-3-d*16);b.rotation.set(d*8,d*3,0)})}
 if(n=='FREEZE'){for(const x of[-5,5])box(.5,2.2,.5,'#f4f4f4',x,1.1,z-3.5);const arm=new T.Group();arm.position.set(-5,1.9,z-3.5);S.add(arm);for(let i=0;i<10;i++)box(1,.32,.2,i%2?'#f4f4f4':'#e02a3a',.5+i,0,0,arm);moving.push(T1=>{arm.rotation.z=1.45*Math.min(1,Math.max(0,(T1-t-c.hold+.5)/.6))})}
 }
 const g=new T.Group();for(const o of S.children.slice(first))g.add(o);S.add(g);moving.push(T1=>{g.visible=T1>t-16&&T1<t+c.hold+3});
}
return t=>moving.forEach(f=>f(t));
}
