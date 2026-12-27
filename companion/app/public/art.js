// The artwork is static. Render it once off the UI thread, then animate only
// the CSS transforms of the finished canvases. This module is also the worker.
const inWorker=typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope;
if(inWorker){
 self.onmessage=({data:job})=>{
   const surface=new OffscreenCanvas(job.width,job.height);
   // Some implementations expose OffscreenCanvas but only support WebGL.
   if(!surface.getContext('2d',{willReadFrequently:true}))throw Error('No offscreen 2D context');
   const work=draw(job,surface);
   while(!work.next().done){/* No frame budget on the worker. */}
   const bitmap=surface.transferToImageBitmap();
   self.postMessage({id:job.id,kind:job.kind,bitmap},[bitmap]);
 }
}

function draw(job,surface){
 return job.kind==='knot'?knot(surface,job.light):silk(surface,job);
}

const jobs=new Map();
let worker,serial=0,watchdog,resizeTimer,lastSilk,knotCanvas,knotImage;
const limited=typeof navigator!=='undefined'&&
 ((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4);

function reveal(canvas){
 if(!canvas?.isConnected||!canvas.animate||document.documentElement.classList.contains('still')||
    matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(canvas.id==='silk'&&document.body.matches('.arriving,.opening'))return;
 canvas.animate([{opacity:0},{}],{duration:200,easing:'ease-out'})
}
function stamp(canvas,image){
 if(!canvas?.isConnected)return;
 canvas.getContext('2d')?.drawImage(image,0,0,canvas.width,canvas.height)
}
function present({kind,id,bitmap}){
 // A resize or another visit may have superseded this render.
 if(jobs.get(kind)?.id!==id){bitmap.close?.();return}
 jobs.delete(kind);
 if(!jobs.size)clearTimeout(watchdog);
 if(kind==='knot'){
   knotImage=bitmap;
   stamp(knotCanvas,bitmap);
   reveal(knotCanvas);
   knotCanvas=null;
   return
 }
 const canvas=document.getElementById('silk');
 if(canvas){
   const initial=!canvas.dataset.ready;
   canvas.width=bitmap.width;canvas.height=bitmap.height;
   stamp(canvas,bitmap);canvas.dataset.ready='1';
   if(initial)reveal(canvas)
 }
 bitmap.close?.()
}

// If module workers or offscreen 2D are unavailable, draw in short slices
// on a detached canvas. Never clear the previous background until its replacement is ready.
function sliced(job){
 const surface=document.createElement('canvas');
 surface.width=job.width;surface.height=job.height;
 const work=draw({...job,light:true},surface);
 function step(){
   if(jobs.get(job.kind)!==job)return;
   const end=performance.now()+3;
   do{
     if(work.next().done){
       present({...job,bitmap:surface});
       return
     }
   }while(performance.now()<end);
   requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
function fallback(){
 if(worker===null)return;
 clearTimeout(watchdog);worker?.terminate();worker=null;
 for(const job of jobs.values())sliced(job)
}
function schedule(params){
 const job={...params,id:++serial,light:limited};
 jobs.set(job.kind,job);
 if(worker===null)return sliced(job);
 try{
   if(!worker){
     if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return fallback();
     worker=new Worker(import.meta.url,{type:'module',name:'Forma artwork'});
     worker.onmessage=e=>present(e.data);
     worker.onerror=e=>{e.preventDefault();fallback()};
     worker.onmessageerror=fallback
   }
   worker.postMessage(job);
   clearTimeout(watchdog);watchdog=setTimeout(fallback,5000)
 }catch{fallback()}
}
function backdrop(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 const maxPixels=limited?1450000:3200000;
 const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(maxPixels/(w*h)),2880/w,2880/h);
 const job={kind:'silk',width:Math.round(w*scale)||1,height:Math.round(h*scale)||1,compact:w<600,shift:w<660};
 // The backdrop is a normalized weave. Small viewport changes (such as a
 // mobile toolbar) can scale the existing image without a new render.
 if(lastSilk&&lastSilk.compact===job.compact&&lastSilk.shift===job.shift&&
    Math.abs(job.width/lastSilk.width-1)<.2&&Math.abs(job.height/lastSilk.height-1)<.2)return;
 lastSilk=job;schedule(job)
}
export function sculpture(canvas){
 if(knotImage)return stamp(canvas,knotImage);
 knotCanvas=canvas;
 if(jobs.has('knot'))return;
 const size=limited?Math.min(canvas.width,320):canvas.width;
 schedule({kind:'knot',width:size,height:size});
 backdrop();
 addEventListener('resize',()=>{
   clearTimeout(resizeTimer);resizeTimer=setTimeout(backdrop,180)
 })
}

// A flowing weave of cubic curves with a different phase on each thread.
function* silk(canvas,{compact,shift,light}) {
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)return;
 ctx.scale(canvas.width/1440,canvas.height/900);
 const colors=[['#47ccc6','#78dce4','#90e6f0','#718def','#8a76ef'],['#44bdbd','#7bdedd','#62ceff','#7494fa','#b895f2'],['#8bd6ec','#42d2cf','#92dcfe','#98adfc','#aaa6ff']];
 function* weave(idx) {
   const g=ctx.createLinearGradient(0,0,1440,0);
   colors[idx].forEach((c,i)=>g.addColorStop(i/4,c));
   ctx.strokeStyle=g;ctx.lineWidth=compact?1.35:.75;
   const count=compact?140:245,n=light?Math.round(count*.65):count;
   for(let i=0;i<n;i++){
     let t=i/(n-1),s=Math.sin(t*Math.PI),k=(compact?1.4:1)*count/n;
     ctx.globalAlpha=(idx===0?.28:idx===1?.23:.15)*(.12+.88*Math.pow(s,.6))*k;
     let y=(shift?80:0);
     ctx.beginPath();
     if(idx===0){
       ctx.moveTo(-10,415+330*t+y);
       ctx.bezierCurveTo(235,410+530*t+y,285,888-214*t,680,769+86*t);
       ctx.bezierCurveTo(1040,670+250*t,1190,403+600*t+y*.5,1450,500+166*t+y);
     }else if(idx===1){
       ctx.moveTo(-10,480+166*t+y);
       ctx.bezierCurveTo(246,840-115*t+y,458,523+270*t,828,795+55*t);
       ctx.bezierCurveTo(1120,1000-90*t,1298,606-90*t+y,1450,431+395*t+y);
     }else{
       ctx.moveTo(-10,825-235*t+y);
       ctx.bezierCurveTo(315,470+310*t+y,567,920-25*t,815,852-120*t);
       ctx.bezierCurveTo(1115,777-92*t,1280,801-150*t,1450,586+190*t+y);
     }
     ctx.stroke();
     if(i%4===3)yield
   }
 }
 for(const idx of [2,1,0])yield* weave(idx);
}

// Software z-buffer of a twisted three-lobed tube. Positions, normals and
// colors use contiguous buffers rather than allocating objects per vertex.
function* knot(canvas,light){
 const size=canvas.width,ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)return;
 const im=ctx.createImageData(size,size);
 const zbuf=new Float32Array(size*size);zbuf.fill(-1e5);
 const tau=2*Math.PI,C=Math.cos,S=Math.sin,cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function center(t){
   const a=t*2-.65;
   return [1.17*S(a)+.53*S(-t-.65),-1.17*C(a)-.53*C(-t-.65),.75*S(3*t+.45)];
 }
 function ring(t) {
   let o=center(t),v=unit(sub(center(t+.001),center(t-.001))),x=unit(cr(v,[0,0,1])),y=cr(x,v);
   const angle=.7*S(3*t+.65)+.3;
   let a=x.map((k,i)=>k*C(angle)+y[i]*S(angle)),b=y.map((k,i)=>k*C(angle)-x[i]*S(angle));
   return {o,a,b}
 }
 const N=light?272:480,M=light?144:184;
 const points=new Float64Array(N*M*3),vertices=new Float64Array(N*M*6);
 const cos=new Float64Array(M),sin=new Float64Array(M),rib=new Float64Array(M);
 for(let j=0;j<M;j++){
   cos[j]=.487*C(j*tau/M);
   sin[j]=.29*S(j*tau/M);
   rib[j]=.5+.5*C(j*tau/M*35)
 }
 let xmin=5,xmax=-5,ymin=5,ymax=-5;
 for(let i=0;i<N;i++){
   const {o,a,b}=ring(i*tau/N);
   for(let j=0;j<M;j++){
     const k=3*(i*M+j);
     for(let d=0;d<3;d++)points[k+d]=o[d]+cos[j]*a[d]+sin[j]*b[d];
     xmin=Math.min(xmin,points[k]);xmax=Math.max(xmax,points[k]);
     ymin=Math.min(ymin,points[k+1]);ymax=Math.max(ymax,points[k+1])
   }
   if(i%8===7)yield
 }
 const sc=(size-9)/Math.max(xmax-xmin,ymax-ymin);
 for(let i=0;i<N;i++){
   const prev=(i+N-1)%N,next=(i+1)%N;
   for(let j=0;j<M;j++){
     const k=(i*M+j)*3,l=k*2;
     const u=(next*M+j)*3,v=(prev*M+j)*3,a=(i*M+(j+1)%M)*3,b=(i*M+(j+M-1)%M)*3;
     const ux=points[u]-points[v],uy=points[u+1]-points[v+1],uz=points[u+2]-points[v+2];
     const vx=points[a]-points[b],vy=points[a+1]-points[b+1],vz=points[a+2]-points[b+2];
     const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
     const scale=(nz<0?-1:1)/Math.sqrt(nx*nx+ny*ny+nz*nz);
     const x=nx*scale,y=ny*scale,z=nz*scale;
     const wave=rib[j],fres=(1-z)**2,shine=Math.pow(Math.max(0,-.42*x-.45*y+.78*z),11);
     const shade=Math.min(1,Math.max(.2,.72-.17*x-.2*y+.21*points[k+2]+.1*z+.07*wave));
     const blend=Math.min(1,Math.max(0,.47+.245*points[k]+.14*points[k+1]+.19*x-.11*y));
     const white=Math.min(1,.05+.82*fres+.69*shine+.12*wave+.42*Math.pow(Math.max(0,(x*.85+y*.15+z*.5)),28));
     const base=(1-white)*shade,gloss=255*white;
     vertices[l]=size/2+(points[k]-(xmin+xmax)/2)*sc;
     vertices[l+1]=size/2+(points[k+1]-(ymin+ymax)/2)*sc;
     vertices[l+2]=points[k+2];
     vertices[l+3]=(blend<.5?26+blend*95:72+162*(blend-.5))*base+gloss;
     vertices[l+4]=(blend<.5?224-138*blend:155-89*(blend-.5))*base+gloss;
     vertices[l+5]=(blend<.5?184+145*blend:255)*base+gloss
   }
   if(i%4===3)yield
 }
 function tri(a,b,c){
   const p=vertices,x0=p[a],y0=p[a+1];
   const ux=p[b]-x0,uy=p[b+1]-y0,vx=p[c]-x0,vy=p[c+1]-y0,det=ux*vy-uy*vx;
   if(!det)return;
   const L=Math.ceil(Math.min(x0,p[b],p[c])),R=Math.floor(Math.max(x0,p[b],p[c])),
         T=Math.ceil(Math.min(y0,p[b+1],p[c+1])),B=Math.floor(Math.max(y0,p[b+1],p[c+1]));
   for(let y=T;y<=B;y++)for(let x=L;x<=R;x++){
     const m=((x-x0)*vy-(y-y0)*vx)/det,n=(ux*(y-y0)-uy*(x-x0))/det,l=1-m-n;
     if(m<-.0001||n<-.0001||l<-.0001)continue;
     const e=y*size+x,z=l*p[a+2]+m*p[b+2]+n*p[c+2];
     if(z<=zbuf[e])continue;
     zbuf[e]=z;
     for(let u=0;u<3;u++)im.data[e*4+u]=l*p[a+3+u]+m*p[b+3+u]+n*p[c+3+u];
     im.data[e*4+3]=255
   }
 }
 for(let i=0;i<N;i++){
   const a=i*M,b=((i+1)%N)*M;
   for(let j=0;j<M;j++){
     const k=(j+1)%M;
     tri(6*(a+j),6*(a+k),6*(b+j));tri(6*(b+j),6*(a+k),6*(b+k))
   }
   if(i%4===3)yield
 }
 ctx.putImageData(im,0,0)
}
