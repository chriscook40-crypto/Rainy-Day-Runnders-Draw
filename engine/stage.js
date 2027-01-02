// Renderer, materials, wet-floor reflections, bloom and colour grade. Shared by every world.
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
export function createStage() {
const px=devicePixelRatio, up=window.short, [w0,h0]=up?[1080,1920]:[1920,1080], W=Math.round(w0*px), H=Math.round(h0*px);
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(px);R.setSize(w0,h0);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(R.domElement);
const S=new T.Scene();
const cam=new T.PerspectiveCamera(up?.fov??68,w0/h0,.1,400),mir=cam.clone();
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1,srgb=0)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const rough=cv(256,256,(g,w,h)=>{g.fillStyle='#999';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const l=90+rnd()*130|0;g.fillStyle=`rgba(${l},${l},${l},.35)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*7,1+rnd()*2)}});
const roughT=tex(rough,2,2);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.05,roughnessMap:roughT,...o});
const glow=(c,k=2.5)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),toneMapped:true});
const mesh=(g,m,x,y,z,p=S,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=!!sh;p.add(o);return o};
const box=(w,h,d,c,x,y,z,p=S)=>mesh(new T.BoxGeometry(w,h,d),c.isMaterial?c:M(c),x,y,z,p);
const RT=new T.WebGLRenderTarget(960,540,{type:T.HalfFloatType,minFilter:T.LinearFilter});
const U={refl:{value:RT.texture},rvp:{value:new T.Matrix4()},time:{value:0}};
// ---- post: bloom, 6 colour grade
const comp=new EffectComposer(R,new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.42,.55,1.0));comp.addPass(new OutputPass());
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t;void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.16);c+=mix(vec3(-.004,.012,.045),vec3(.035,.012,-.03),smoothstep(.1,.8,l));c=mix(c,c*c*(3.-2.*c),.32);float d=distance(u,vec2(.5,.52));c*=1.-.38*smoothstep(.38,.85,d);c+=(fract(sin(dot(u*vec2(1920.,1080.)+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);
const fx=new ShaderPass(FXAAShader);fx.uniforms.resolution.value.set(1/W,1/H);comp.addPass(fx);
const clip=[new T.Plane(new T.Vector3(0,1,0),-.01)];
const view={x:0,y:1.75,z:0};
// hide: objects that must not appear in the reflection (floor, rain)
// dry: skip the reflection pass when the floor is not wet (faster)
const render=(t,hide=[],dry=false)=>{const{x,y,z}=view;U.time.value=t;grade.uniforms.t.value=t%7;
 cam.position.set(x,y,z);cam.lookAt(x*.6,y-.15,z-20);
 mir.position.set(x,-y,z);mir.lookAt(x*.6,-(y-.15),z-20);mir.updateMatrixWorld();U.rvp.value.multiplyMatrices(mir.projectionMatrix,mir.matrixWorldInverse);
 if(dry)return comp.render();
 for(const o of hide)o.visible=false;R.clippingPlanes=clip;R.setRenderTarget(RT);R.clear();R.render(S,mir);R.setRenderTarget(null);R.clippingPlanes=[];for(const o of hide)o.visible=true;comp.render()};
return{T,S,cam,mir,view,render,U,cv,tex,M,glow,mesh,box,rnd};
}
