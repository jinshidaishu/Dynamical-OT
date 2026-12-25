(()=>{
'use strict';
const {abs,exp,log,sqrt,sin,cos,atan2,min,max,PI,round}=Math;
const teal='#087f75', rust='#b6502e', blue='#2857ab', ink='#1e3b3a',gray='#657979',grid='#d8e2e2',pale='#edf5f3',lilac='#b7c4ee';
const range=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((a,b)=>a+b,0);
const fmt=(n,k=3)=>Number.isFinite(n)?n.toFixed(k):'∞';
const interpolate=(a,b,t)=>a+(b-a)*t;
const mean=(a,b)=>abs(a-b)<1e-8?(a+b)/2:(!a||!b?0:(a-b)/(log(a)-log(b)));
const gaussian=(x,m,s)=>exp(-.5*((x-m)/s)**2)/s;
const quadraticCost=(x,y)=>(x-y)**2/2;
const rnd=i=>{const z=sin(i*23.17+12.83)*14523;return z-Math.floor(z)};
const normal=i=>sqrt(-2*log(.001+.999*rnd(i)))*cos(2*PI*rnd(i+311));
const t=['Time',0,1,.01,.42],step=(n,v=5)=>['Iteration',0,n,1,v],eps=['ε',.02,1,.01,.25];
const plots={
 push:['Preimage and push-forward',['b',0,1,.01,.36]],
 split:['Splitting one atom',['Left share',0,1,.01,.35]],
 jacobian:['A change of volume',['Stretch',.4,2,.01,1.4]],
 plan:['Couplings with equal marginals',['Crossed mass',0,1,.01,.4]],
 dual:['A certificate for a 2 × 2 plan',['Dual slack',0,1,.01,.32]],
 triangle:['Three Dirac measures',['Middle point',-1,3,.01,1]],
 entropy:['The cost of spreading mass',eps,['Unit cost',.1,2,.05,.75]],
 sink:['Sinkhorn iteration',step(32,4),eps],
 log:['Shifted and unshifted exponentials',['ε',.0005,.01,.0001,.001]],
 relax:['A single transported mass',['Penalty τ',0,5,.01,.8],['Cost',0,3,.01,1]],
 dykstra:['Alternating projections and Dykstra',step(10,3)],
 general:['KL-penalized scaling',step(32),['Penalty τ',.1,4,.05,1]],
 partial:['How much should move?',['Mass',0,2,.01,1.3]],
 blocked:['Maximum feasible mass',['First capacity',0,1,.01,.4]],
 supervised:['Capacity-constrained scaling',step(50),['Penalty γ',.1,2,.01,.6]],
 bary:['Displacement and mixture',t],
 density:['Displacement interpolation',t,['Final width',1,1.40,.01,1.24]],
 ode:['One-dimensional flow and Euler steps',['Steps',1,30,1,5],['Rate',-2,1,.05,-1.4]],
 gap:['Energy across an empty interval',['Gap density',0,.2,.001,.04]],
 power:['A singular resistance',['Exponent',.1,2,.01,.8],['Cutoff',.001,.2,.001,.03]],
 taylor:['Taylor expansion of a trajectory',['Displacement',-.8,1,.01,.6]],
 prox:['Soft thresholding',['Threshold',0,2,.01,.65]],
 discrete:['An entropic JKO step',step(15,4),['τ',.01,1.8,.01,.65]],
 fr:['Growth from zero mass',t,['Final mass',.2,2,.01,1]],
 bounds:['Two bounds and the optimal action',['Scale δ',.08,.41,.01,.38]],
 certificate:['A dual certificate for pure growth',['Parameter a',-.2,3,.01,.65]],
 compat:['Compatibility of two observations',['Primary p',0,1,.01,.7],['Observed',0,1,.01,.42]],
 metric:['Same location, different mass',['Time',0,3,.01,.8],['Scale δ',.25,2,.01,.6]],
 slope:['Speed, slope and energy loss',['Time',0,2,.01,.5],['Rate c',.1,2,.01,.75]],
 reaction:['Transport or removal and creation?',t,['L / δ',0,5,.01,2.2]],
 perspective:['Proximal update of the action',['λ',.1,2,.01,.6],['Input r',-2,2,.01,-.2]],
 graph:['Three-vertex heat flow',['Time',0,4,.01,.7],['Initial middle mass',0,1,.01,.12]],
 edge:['The price of one edge',['Flux',-.5,.5,.01,.2],['Mass p',.01,.99,.01,.32]],
 mean:['Arithmetic and logarithmic means',['Mass p',.01,.99,.01,.2]],
 geodesic:['Heat flow and constant speed',t],
 cycle:['Flow through two parallel paths',['Upper mobility',.1,3,.01,.7],['Flow split',0,1,.01,.6]],
 sync:['A map between two spaces',t,['Curvature',0,2,.01,1.2]],
 lift:['Two velocities, one divergence',['Anisotropy',1,9,.1,4]],
 kernel:['Conditional averaging',['Mixing',0,.5,.01,.22]],
 trace:['A random trace estimate',['Probes',1,100,1,12]],
 rotation:['Identical marginals, different actions',t,['Angle',0,3.14,.01,2]],
 flow:['Regression and characteristics',t,['Correlation',0,1,.01,0]],
 batch:['Matching within batches',['Batch size',1,24,1,4]],
 attract:['Confinement and pairwise attraction',['Time',0,4,.01,1]],
 ou:['Drift and diffusion',['Time',0,3,.01,.6],['Drift κ',.2,2,.01,1]],
 convex:['Energy along two interpolations',t],
 jko:['Implicit entropy step',['Step',0,12,1,5],['τ',.02,.3,.01,.18]],
 newton:['Descent with two metrics',step(15,3)],
 counts:['A synthetic count matrix',['Cell',1,6,1,2]],
 sampling:['Population and sample',['Capture ratio',.1,4,.01,.5],['True fraction',0,1,.01,.5]],
 qc:['Filtering synthetic observations',['Minimum UMIs',0,800,10,180],['Max. mt %',5,60,1,25]],
 normalize:['Raw counts and normalized counts',['Depth factor',1,15,1,10]],
 pca:['One cloud in two bases',['Rotation',0,180,1,55]],
 fate:['A conditional fate distribution',['P₁₁',0,.3,.001,.3]],
 growth:['Growth changes the reference masses',['Rate A',-1,1,.01,.35],['Time',0,3,.01,1]],
 memory:['Loss of lineage information',['Mixing',0,.5,.01,.3]],
 cells:['Two samples and an interpolant',t,['Cross-pairing',0,1,.01,.12]],
 align:['Rotated tissue coordinates',['Rotation',0,180,1,125]],
 cloud:['Two projections of a synthetic population',['Spread',0,1,.01,.65],['Feature 3',0,1,.01,.7]],
 holdout:['An intermediate sample',['Predicted shift',-1.5,1.5,.01,.6],['Bandwidth',.1,2,.01,.6]],
 pg:['Proximal gradient descent',step(16,3),['Step τ',.05,1.9,.05,.65]],
 pd:['Primal-dual updates',step(30,6),['Step τ = σ',.1,.95,.05,.6]]
};
function chart(canvas){
 const c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
 const d=min(2,devicePixelRatio||1);
 if(canvas.width!==round(w*d)||canvas.height!==round(h*d)){canvas.width=round(w*d);canvas.height=round(h*d)}
 c.setTransform(d,0,0,d,0,0);
 c.clearRect(0,0,w,h);
 const small=w<510,px=x=>w*x,py=y=>h*y;
 function line(points,color=gray,width=1,dash=false){
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.setLineDash(dash?[5,5]:[]);
  points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](px(x),py(y)));c.stroke();c.setLineDash([]);
 }
 function dot(x,y,r,col=teal,ring=false){
  c.beginPath();c.arc(px(x),py(y),max(.1,r),0,PI*2);c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1.5;ring?c.stroke():c.fill();
 }
 function label(str,x,y,col=ink,anchor='center',size=14){
  c.fillStyle=col;c.textBaseline='middle';c.textAlign=anchor;
  c.font='500 '+(small?max(11,size-2):size)+'px -apple-system,BlinkMacSystemFont,Arial,sans-serif';
  c.fillText(str,px(x),py(y),w*(anchor==='center'?2*min(x,1-x):anchor==='left'?1-x:x)-3);
 }
 function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(px(x),py(y),px(a),py(b))}
 function bars(values,names,colors=[teal,rust,blue],scale=1){
  const n=values.length;
  line([[.045,.83],[.955,.83]],gray);
  values.forEach((v,i)=>{const x=.07+.86*(i+.5)/n,r=.25/n,y=.83-.59*v/scale;
    rect(x-r,y,2*r,.83-y,colors[i%colors.length]);label(fmt(v,2),x,y-.065,ink);label(names[i],x,.92,gray);
  });
 }
 function path(f,col=teal,width=2.4,dash=false,start=0,end=1){
  const a=range(151).map(i=>{let x=interpolate(start,end,i/150);return [x,f(x)]});
  line(a,col,width,dash);
 }
 function curves(series,lo,hi,left,right,x,precision=2){
  const X=u=>.105+.83*(u-left)/(right-left),Y=v=>.825-.61*(v-lo)/(hi-lo);
  for(let i=0;i<=3;i++){const y=.825-i*.61/3;line([[.1,y],[.945,y]],grid);label(fmt(lo+(hi-lo)*i/3,precision),.088,y,gray,'right',12)}
  for(let i=0;i<=4;i++){let u=left+(right-left)*i/4;label(fmt(u,Number.isInteger(u)?0:2),X(u),.914,gray,'center',12)}
  if(x!=null)line([[X(x),.18],[X(x),.83]],gray,1,true);
  const cols=[teal,rust,blue];
  series.forEach(([title,f],i)=>{
   const col=cols[i],tx=(i+.5)/series.length;
   label(title,tx,.073,col,'center',small?12:14);
   path(e=>Y(f(left+(e-.105)/.83*(right-left))),col,2.35,i===2,.105,.935);
   if(x!=null)dot(X(x),Y(f(x)),4.5,col);
  });
  return {X,Y};
 }
 function matrix(P,cols=['B₁','B₂'],rows=['A₁','A₂']){
  const m=P.length,n=P[0].length,roof=max(.001,...P.flat());
  P.forEach((row,i)=>row.forEach((v,j)=>{
   let x=.2+.68*j/n,y=.18+.75*i/m;
   rect(x,y,.68/n-.003,.75/m-.013,'rgba(8,119,113,'+(.05+.94*v/roof)+')');
   label(fmt(v,3),x+.34/n,y+.37/m,v/roof>.59?'white':ink);
   if(!j)label(rows[i],.175,y+.37/m,ink,'right',13);
   if(!i)label(cols[j],x+.34/n,.099,ink,'center',13);
  }));
 }
 function link(P,animate=0){
  const ys=i=>.27+.48*i;
  label('Source',.18,.07,gray);label('Target',.82,.07,gray);
  P.forEach((r,i)=>r.forEach((v,j)=>{
    if(v<=1e-7)return;
    const col=i===j?teal:rust;
    c.globalAlpha=.72;line([[.22,ys(i)],[.78,ys(j)]],col,1+v*(small?27:44));c.globalAlpha=1;
    if(animate)dot(.22+.56*animate,interpolate(ys(i),ys(j),animate),3.3,ink);
  }));
  for(let i=0;i<2;i++){
   const a=sum(P[i]),b=P[0][i]+P[1][i];
   dot(.22,ys(i),sqrt(a)*20,blue);dot(.78,ys(i),sqrt(b)*20,teal);
   label(fmt(a,2),.145,ys(i),ink,'right');label(fmt(b,2),.855,ys(i),ink,'left');
  }
 }
 return {c,w,h,small,line,dot,label,rect,path,bars,curves,matrix,link};
}
function scaling(name,n,param){
 const a=[.36,.19,.45],b=[.24,.54,.22],e=name==='sink'?param:.14;
 const K=range(3).map(i=>range(3).map(j=>name==='supervised'&&i===2&&j!==2?0:exp(-quadraticCost(i,j)/e)));
 let u=[1,1,1],v=[1,1,1];
 const update=(p,q)=>name==='general'?(p/q)**(param/(param+e)):name==='supervised'?min(p/q,exp(param/e)):p/q;
 for(let k=0;k<n;k++){
  u=a.map((p,i)=>update(p,sum(v.map((z,j)=>K[i][j]*z))));
  v=b.map((p,j)=>update(p,sum(u.map((z,i)=>K[i][j]*z))));
 }
 const P=K.map((row,i)=>row.map((z,j)=>z*u[i]*v[j]));
 return {P,error:sum(a.map((p,i)=>abs(p-sum(P[i]))))+sum(b.map((p,j)=>abs(p-sum(P.map(r=>r[j]))))),mass:sum(P.flat())};
}
function cloud(chart,a,b,spin){
 const {w,h,line}=chart,T=window.THREE;
 const cam=new T.OrthographicCamera(-3.15,3.15,3.15*h/w,-3.15*h/w,.1,40);
 const el=spin.el,theta=spin.yaw;
 cam.position.set(9*sin(theta)*cos(el),9*sin(el),9*cos(theta)*cos(el));
 cam.lookAt(0,.43,0);cam.updateMatrixWorld();
 const proj=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const scale=min(1.28,1.26*h/w);
 function project(x,y,z){
  const p=new T.Vector3(x*scale,(y-.43)*scale+.43,z*scale).applyMatrix4(proj);
  return [.5+p.x/2,.5-p.y/2,p.z];
 }
 const pos=range(160).map(i=>{
  const q=(i%2?1:-1),x=2*rnd(i)-1;
  return [...project(x*1.75, .4+q*x*a+.13*normal(i+131), q*b*x+.18*normal(200+i)),q];
 });
 for(const x of [-1,0,1])line([project(-2,-.6,x),project(2,-.6,x)],grid);
 for(const [x,y,z,q] of pos.sort((p,q)=>q[2]-p[2]))chart.dot(x,y,w>520?4:2.8,q>0?teal:rust);
}
// For diagonal Gaussian covariances, displacement interpolation is affine
// in the mean and standard deviations, not in the heights of the surfaces.
function density(chart,t,width,spin){
 const {w,h,c,small}=chart,T=window.THREE;
 const colors=['#2562c9','#d23840','#098849'];
 const gaussianAt=(u,finalWidth=width)=>{
  const sx=interpolate(.34,.46*finalWidth,u),sy=interpolate(.47,.30*finalWidth,u);
  return {x:interpolate(-1.12,1.12,u),sx,sy,peak:1/(2*PI*sx*sy)};
 };
 const initial=gaussianAt(0),final=gaussianAt(1),moving=gaussianAt(t);
 const sweep=.15,yaw=spin.yaw+sweep*(1-cos(spin.turn)),el=spin.el;
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,40);
 cam.position.set(9*sin(yaw)*cos(el),9*sin(el),9*cos(yaw)*cos(el));
 cam.lookAt(0,0,0);cam.updateMatrixWorld();
 const view=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const unit=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(view);
 const X=unit(1,0,0),Y=unit(0,1,0),Z=unit(0,0,1);
 // Frame the entire width range and camera sweep, not the current frame.
 const [,lo,hi]=plots.density[2],radius=2.6,D=1.4,top=small?38:43,pad=small?8:14;
 const L=final.x+radius*gaussianAt(1,hi).sx,side=Math.hypot(L,D);
 const maxSin=min(1,abs(sin(spin.yaw+sweep))+sweep);
 const front=min(side,D+L*maxSin)*sin(el);
 const vertical=Y.y*max(1.12,3.2*(h-top-pad)/w);
 const peak=max(initial.peak,gaussianAt(1,lo).peak);
 const roof=max(front,final.x*maxSin*sin(el)+peak*vertical+.07);
 const scale=min((w-2*pad)/(2*side),(h-top-pad)/(front+roof));
 const baseline=top+(h-top-pad+(roof-front)*scale)/2;
 function project(x,y,z){
  return [w/2+scale*(x*X.x+z*Z.x),baseline-scale*(x*X.y+y*vertical+z*Z.y)];
 }
 c.save();
 c.lineJoin='round';
 c.beginPath();
 for(const [x,z] of [[-L,-D],[L,-D],[L,D],[-L,D]])c.lineTo(...project(x,0,z));
 c.closePath();c.fillStyle='#f8fafb';c.fill();
 c.strokeStyle='#c3d0d8';c.lineWidth=1;c.stroke();
 c.save();c.clip();
 c.beginPath();
 for(let i=-Math.floor(L*5);i<=L*5;i++){c.moveTo(...project(i/5,0,-D));c.lineTo(...project(i/5,0,D))}
 for(let j=-6;j<=6;j++){c.moveTo(...project(-L,0,j/5));c.lineTo(...project(L,0,j/5))}
 c.strokeStyle='#d7e1e6';c.lineWidth=small?.55:.75;c.stroke();
 c.restore();
 // Render each Gaussian on its own layer. Apply opacity only once, so
 // overlapping slices do not make the two reference surfaces opaque.
 const layer=spin.layer||(spin.layer=document.createElement('canvas'));
 const dpr=c.getTransform().a;
 if(layer.width!==c.canvas.width||layer.height!==c.canvas.height){
  layer.width=c.canvas.width;layer.height=c.canvas.height;
 }
 const ctx=layer.getContext('2d');
 function bump({x,sx,sy,peak},color,opacity){
  const [cx,cy]=project(x,0,0),rise=scale*peak*vertical;
  const ax=X.x*sx*scale,az=Z.x*sy*scale,bx=-X.y*sx*scale,bz=-Z.y*sy*scale;
  const rx=Math.hypot(ax,az),tilt=(ax*bx+az*bz)/rx,ry=abs(ax*bz-az*bx)/rx;
  const rgb=parseInt(color.slice(1),16),values=[16,8,0].map(n=>(rgb>>n)&255);
  const shade=strength=>'rgb('+values.map(v=>round(max(0,255+strength*(v-255)))).join(',')+')';
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const steps=max(110,Math.ceil(rise*dpr*1.5));
  for(let j=steps;j>0;j--){
   const r=radius*j/steps,y=cy-rise*exp(-.5*r*r);
   ctx.beginPath();ctx.save();ctx.transform(rx,tilt,0,ry,cx,y);ctx.arc(0,0,r,0,2*PI);ctx.restore();
   const span=rx*max(.55,r),fill=ctx.createLinearGradient(cx-span,0,cx+span,0);
   const light=.64+.5*sin(PI*r/radius)-.18*r/radius;
   fill.addColorStop(0,shade(light*.86));fill.addColorStop(.31,shade(light*.59));
   fill.addColorStop(.74,shade(light));fill.addColorStop(1,shade(light*1.14));
   ctx.globalAlpha=min(1,90*(radius-r)**3/steps);
   ctx.fillStyle=fill;ctx.fill();
  }
  c.globalAlpha=opacity;c.drawImage(layer,0,0,w,h);
 }
 bump(initial,colors[0],.5);
 bump(final,colors[1],.5);
 bump(moving,colors[2],1);
 const size=small?20:23,gap=small?55:65;
 c.textAlign='left';c.textBaseline='middle';
 colors.forEach((color,i)=>{
  const x=w-(2-i)*gap-(small?43:51),y=small?15:18;
  c.fillStyle=color;c.beginPath();c.arc(x,y,small?4:5,0,2*PI);c.fill();
  c.font='italic '+size+'px Georgia,serif';c.fillText('ρ',x+11,y-2);
  c.font=(i===2?'italic ':'')+round(size*.68)+'px Georgia,serif';c.fillText(['0','1','t'][i],x+12+size*.51,y+5);
 });
 c.restore();
 return ['Mean x = '+fmt(moving.x),'σₓ = '+fmt(moving.sx),'σᵧ = '+fmt(moving.sy)].join(w<340?'  ·  ':'     ·     ');
}
function draw(fig,canvas,a,b,spin){
 const g=chart(canvas),{c,w,h,line,dot,rect,label,bars,curves,matrix,link,path,small}=g;
 const key=fig.dataset.plot, out=n=>fmt(n,3);
 const graph=(name,fn,l,r,u,v)=>curves([[name,fn]],l,r,u,v,a);
 const xs=x=>.1+.8*x;
 switch(key){
 case 'density':return density(g,a,b,spin);
 case 'cloud':{
  cloud(g,a,b,spin);
  return 'Synthetic samples · third coordinate coefficient: '+out(b);
 }
 case 'push':{
  const r=sqrt(a);
  rect(.5-.4*r,.225,.8*r,.1,'#ccdfef');rect(.1,.72,.8*a,.1,'#c0eae1');
  line([[.1,.275],[.9,.275]],gray);line([[.1,.77],[.9,.77]],gray);
  label('x ∈ [−√b, √b]',.5,.085,blue);label('T(x) = x²',.5,.945,teal);
  for(let i=-16;i<=16;i++){
   const x=i/16,p=.5+.4*x,q=xs(x*x),col=abs(x)<=r;
   line([[p,.275],[q,.77]],col?'#75b9b2':grid,1.1);
   dot(p,.275,3.2,col?blue:gray);dot(q,.77,3.2,col?teal:gray);
  }
  return 'Mass of [0, b] = √b = '+out(r)+'     ·     b = '+out(a);
 }
 case 'split':{
  for(const [z,y,col] of [[a,.22,teal],[1-a,.78,rust]]){
    if(z>0)line([[.18,.5],[.78,y]],col,z*24);
    dot(.78,y,23*sqrt(z),col);label(out(z),.875,y,ink,'center',13);
  }
  dot(.18,.5,23,blue);label('1',.18,.5,'white');
  return a>0&&a<1?'Two destinations · a coupling is needed.':'One destination · a map suffices.';
 }
 case 'jacobian':{
  curves([['Before',x=>gaussian(x,0,1)],['After',x=>gaussian(x,0,a)]],0,2.5,-5,5,0);
  return 'Jacobian = '+out(a)+'     ·     relative peak = '+out(1/a)+'     ·     total mass = 1';
 }
 case 'plan':case 'dual':{
  const p=key==='plan'?a:0;
  link([[(1-p)/2,p/2],[p/2,(1-p)/2]]);
  if(key==='dual'){label('f = −'+out(a),.5,.46,blue);label('g = 0',.5,.57,blue)}
  const cost=quadraticCost(0,1);
  return 'Diagonal cost 0 · off-diagonal cost '+cost+(key==='dual'?' · duality gap = '+out(a):' · total cost = '+out(cost*p));
 }
 case 'triangle':{
  line([[.07,.72],[.93,.72]],gray);
  const x=v=>.07+.86*(v+1)/4;
  line([[x(0),.66],[x(0),.45],[x(a),.45],[x(a),.2],[x(2),.2],[x(2),.66]],teal,2);
  for(const [u,y,name] of [[0,.72,'0'],[2,.72,'2'],[a,.45,fmt(a,2)]]){dot(x(u),y,6,y===.45?rust:teal);label(name,x(u),y+.11)}
  return 'Direct distance 2     ≤     distance through the middle point '+out(abs(a)+abs(2-a));
 }
 case 'entropy':{
  const s=.5/(1+exp(b/a));link([[.5-s,s],[s,.5-s]]);
  return 'P₁₂ = P₂₁ = '+fmt(s,5)+'     ·     transport cost = '+fmt(2*b*s,5);
 }
 case 'sink':case 'general':case 'supervised':{
  const {P,error,mass}=scaling(key,a,b);
  matrix(P,['0.24','0.54','0.22'],['0.36','0.19','0.45']);
  return 'Mass '+out(mass)+'     ·     marginal error (L¹) '+(error<.001?error.toExponential(1):out(error))+(key==='supervised'?'     ·     two forbidden links':'');
 }
 case 'log':{
  const z=[2,2.01,2.001],r=z.map(v=>exp(-v/a)),s=z.map(v=>exp((2-v)/a));
  bars(s,['2.000','2.010','2.001']);
  return 'Unshifted sum '+sum(r).toExponential(2)+'     ·     shifted sum '+out(sum(s))+'     ·     soft minimum '+fmt(2-a*log(sum(s)),6);
 }
 case 'relax':{
  const p=t=>exp((t*log(2)-b)/(.15+2*t));
  graph('Transported mass',p,0,1.5,0,5);
  return 'a = 1, b = 2, ε = 0.15     ·     fitted mass '+out(p(a));
 }
 case 'dykstra':{
  let x=[2,1],p=[0,0],q=[0,0],pts=[x];
  for(let i=0;i<a;i++){
   const z=x.map((v,j)=>v+p[j]),y=[min(0,z[0]),z[1]];
   p=z.map((v,j)=>v-y[j]);const r=y.map((v,j)=>v+q[j]);const d=max(0,sum(r)/2);
   x=r.map(v=>v-d);q=[d,d];pts.push(y,x);
  }
  const pt=([x,y])=>[.34+.25*x,.62-.4*y];
  line([pt([-1,0]),pt([2.4,0])],grid);line([pt([0,1.3]),pt([0,-.85])],gray);
  line([pt([-1.2,1.2]),pt([.8,-.8])],gray);line(pts.map(pt),teal,2.5);
  for(const [z,col]of [[[2,1],ink],[[-.5,.5],rust],[[0,0],blue],[x,teal]])dot(...pt(z),5,col);
  label('Alternating',.16,.30,rust);label('Projection',.34,.79,blue);
  return 'Dykstra: ('+out(x[0])+', '+out(x[1])+')     ·     error '+out(Math.hypot(...x));
 }
 case 'partial':{
  const f=m=>quadraticCost(0,1)*min(1,m)+quadraticCost(4,1)*max(m-1,0);
  graph('Cost as a function of mass',f,0,f(2),0,2);
  return 'First source '+out(min(a,1))+'     ·     second source '+out(max(0,a-1))+'     ·     cost '+out(f(a));
 }
 case 'blocked':{
  const p=min(a,.7),q=max(0,a-.7);
  link([[p,0],[q,.3-q]]);
  return 'Maximum feasible mass = '+out(p+.3)+'     ·     unfilled demand = '+out(.7-p);
 }
 case 'bary':{
  for(const [y,l] of [[.3,'Displacement'],[.75,'Mixture']]){
   label(l,.5,y-.17);line([[.15,y],[.85,y]],gray);
   for(const x of [.15,.85])dot(x,y,3,gray);
  }
  dot(.15+.7*a,.3,17,teal);dot(.15,.75,17*sqrt(1-a),rust);dot(.85,.75,17*sqrt(a),rust);
  return 'Common mean '+out(2*a-1)+'     ·     variances 0 and '+out(4*a*(1-a));
 }
 case 'ode':{
  const v=x=>{const i=Math.floor(x*a);return (1+b/a)**i*(1+b*(x-i/a))};
  curves([['Exact',x=>exp(b*x)],['Euler',v]],min(-.1,v(1)),max(1.1,exp(b)),0,1);
  return 'X₀ = 1     ·     X₁ = '+out(exp(b))+'     ·     Euler error '+out(abs(v(1)-exp(b)));
 }
 case 'gap':{
  const d=.5-a;
  curves([['Density',x=>abs(x)<1?a:d],['Flux magnitude',x=>min(1,2-abs(x))]],0,1.1,-2,2);
  return 'Unit flux across [−1, 1]     ·     gap energy '+out(1/a)+'     ·     total energy '+out(1/a+1/(3*d));
 }
 case 'power':{
  const F=x=>abs(1-a)<1e-8?-log(x):(1-x**(1-a))/(1-a);
  const f=x=>F(x)-2*(1-x**(3-a))/(3-a)+(1-x**(5-a))/(5-a);
  curves([['Density',x=>(a+1)*abs(x)**a/2],['Momentum',x=>(1-x*x)/2]],0,1.6,-1,1,b);
  return 'Truncated energy '+out(f(b)/(2*(a+1)))+'     ·     full energy '+(a>=1?'∞':out(f(0)/(2*(a+1))));
 }
 case 'taylor':{
  curves([['Flow',exp],['Linear',x=>1+x],['Quadratic',x=>1+x+x*x/2]],0,2.8,-.8,1,a);
  return 'eˢ = '+out(exp(a))+'     ·     linear error '+out(exp(a)-1-a)+'     ·     quadratic error '+out(abs(exp(a)-1-a-a*a/2));
 }
 case 'discrete':{
  const cost=quadraticCost(0,1),p=1/(1+exp(-(cost+b)/.15)),q=1/(1+exp((cost-b)/.15));
  let v=.2;for(let n=0;n<a;n++)v=p*v+q*(1-v);
  bars([v,1-v],['Site 1','Site 2']);
  return 'ε = 0.15 · initial masses 0.2 and 0.8 · potential energy '+out(1-v);
 }
 case 'prox':{
  const f=x=>Math.sign(x)*max(0,abs(x)-a);
  curves([['Identity',x=>x],['Prox of λ|x|',f]],-3,3,-3,3,1.5);
  return 'At x = 1.5, the proximal point is '+out(f(1.5));
 }
 case 'fr':{
  curves([['Mass',x=>b*x*x],['√Mass',x=>sqrt(b)*x]],0,2,0,1,a);
  return 'ρ = '+out(b*a*a)+'     ·     relative rate '+out(2/a)+'     ·     action = '+out(2*b);
 }
 case 'bounds':{
  const reaction=d=>4*d*d,cost=d=>reaction(d)*(1-cos(min(PI/2,1/(2*d))));
  curves([['Minimum',cost],['Balanced',()=>.5],['Reaction',reaction]],0,.7,.08,.41,a);
  return 'δ = '+out(a)+' · minimum '+out(cost(a))+' · balanced 0.5 · reaction '+out(reaction(a));
 }
 case 'certificate':{
  const f=x=>8*x/(1+x)-2*x;
  curves([['Dual bound',f],['Action',()=>2]],-2,2.5,-.2,3,a);
  return 'Dual value '+out(f(a))+' · gap '+out(2-f(a));
 }
 case 'compat':{
  const m=.2+.6*a;
  bars([a,m,b],['Primary','Induced','Observed'],[blue,teal,rust]);
  return 'Predicted fraction '+out(m)+' · absolute discrepancy '+out(abs(b-m));
 }
 case 'metric':{
  const f=x=>exp(-(1-exp(-2*x))/(4*b*b));
  curves([['Balanced mass',()=>1],['Unbalanced mass',f]],0,1.12,0,3,a);
  return 'Position '+out(exp(-a))+' · weights 1 and '+out(f(a));
 }
 case 'slope':{
  const x=exp(-2*b*a),s=.5*(b*b+1)*x,v=b*x;
  bars([v,s,s-v],['Energy loss','Half sum','Gap'],[teal,blue,rust],max(.05,s));
  return 'Speed '+out(b*sqrt(x))+' · slope '+out(sqrt(x))+' · dissipation gap '+out(s-v);
 }
 case 'reaction':{
  const angle=min(b,PI)/2,x=1-a+a*cos(angle),y=a*sin(angle),mass=x*x+y*y,L=.14,R=.14+.72*b/5;
  line([[.095,.65],[.91,.65]],grid,2);
  for(const pos of [L,R])dot(pos,.65,24,gray,true);
  label('0',L,.84,ink);if(b>.66)label('L',R,.84,ink);
  if(b<=PI)dot(interpolate(L,R,b?atan2(y,x)/angle:0),.65,24*sqrt(mass),teal);
  else{dot(L,.65,24*(1-a),teal);dot(R,.65,24*a,rust)}
  label(b>PI?'Separate removal and creation':'Transport with changing mass',.5,.115,ink);
  line([[.14,.31],[.86,.31]],grid,3);
  dot(.14+.72*b/5,.31,5,blue);line([[.14+.72*PI/5,.25],[.14+.72*PI/5,.37]],rust,2);label('πδ',.14+.72*PI/5,.43,rust);
  return 'a = b = 1     ·     mass '+out(mass)+'     ·     D² / (2δ²) = '+out(4*(1-cos(angle)));
 }
 case 'perspective':{
  const f=x=>x-b-a/(2*(x+a)**2);
  let l=0,r=4;
  for(let i=0;i<50;i++){const m=(l+r)/2;if(f(m)<0)l=m;else r=m}
  const z=l/(l+a),v=x=>.5*((x-b)**2+a/(x+a));
  curves([['Reduced objective',v]],0,max(v(0),v(3)),0,3,l);
  return 'Input flux 1     ·     density '+out(l)+'     ·     updated flux '+out(z);
 }
 case 'graph':{
  const p=.5+(b-.5)*exp(-2*a),v=[(1-p)/2,p,(1-p)/2],rho=[2*(1-p),2*p,2*(1-p)];
  line([[.17,.5],[.83,.5]],grid,5);
  for(let i=0;i<3;i++){
   const x=.17+i*.33;
   dot(x,.5,34*sqrt(v[i]),i===1?rust:teal);
   label('p = '+out(v[i]),x,.21,ink);label('ρ = '+out(rho[i]),x,.80,gray);
  }
  for(const [x,s]of [[.335,1],[.665,-1]]){
    const z=s*Math.sign(.5-p);
    if(abs(.5-p)>.0001){
      let m=x+z*.046;line([[x-z*.048,.5],[m,.5]],teal,1+abs(.5-p)*8);
      line([[m-z*.017,.475],[m,.5],[m-z*.017,.525]],teal,2);
    }
  }
  return 'Relative entropy '+fmt(sum(v.map((p,i)=>p?p*log(rho[i]):0)),5)+'     ·     mass '+out(sum(v));
 }
 case 'edge':{
  const f=p=>a*a/(2*mean(p,1-p));
  curves([['Edge action',f]],0,max(.01,f(.01)),.01,.99,b);
  return 'Mobility '+out(mean(b,1-b))+'     ·     action '+out(f(b));
 }
 case 'mean':{
  curves([['Logarithmic',x=>mean(x,1-x)],['Arithmetic',()=>.5]],0,.58,0,1,a);
  return 'Log. mean × log difference = '+out(mean(a,1-a)*log(a/(1-a)))+'     ·     a − b = '+out(2*a-1);
 }
 case 'geodesic':{
  const heat=x=>.5-.46*exp(-2*x),p=range(401).map(i=>interpolate(.04,heat(1),i/400)),S=[0];
  for(let i=1;i<p.length;i++){const r=(p[i-1]+p[i])/2;S[i]=S[i-1]+(p[i]-p[i-1])/sqrt(mean(r,1-r))}
  const geo=t=>{let lo=0,hi=400;while(hi-lo>1){let m=(lo+hi)>>1;if(S[m]<t*S[400])lo=m;else hi=m}
   return interpolate(p[lo],p[hi],(t*S[400]-S[lo])/(S[hi]-S[lo]))};
  curves([['Heat',heat],['Geodesic',geo]],0,.5,0,1,a);
  return 'p heat = '+out(heat(a))+'     ·     p geodesic = '+out(geo(a))+'     ·     distance '+out(S[400]);
 }
 case 'cycle':{
  const opt=a/(1+a);
  for(const [y,v,k] of [[.2,b,a],[.8,1-b,1]]){
   line([[.11,.5],[.5,y],[.89,.5]],grid,2);if(v)line([[.11,.5],[.5,y],[.89,.5]],y<.5?teal:rust,14*v);
   dot(.5,y,7,ink);label('J = '+out(v)+'   D = '+fmt(k,2),.5,y<.5?.064:.938);
  }
  dot(.11,.5,10,blue);dot(.89,.5,10,blue);
  return 'Unit transfer · optimum upper split '+out(opt)+'     ·     excess action '+out(b*b/a+(1-b)**2-1/(1+a));
 }
case 'sync':{
  const r=sqrt(2)*b,S=x=>r?.5*(x*sqrt(1+(r*x)**2)+Math.asinh(r*x)/r):x;
  let l=-1,h=1;
  for(let i=0;i<32;i++){const x=(l+h)/2;if(S(x)<(2*a-1)*S(1))l=x;else h=x}
  const x=.5+.36*l,y=.87-.215*b*l*l;
  label('X   ·   primary coordinate',.5,.064,blue);line([[.14,.2],[.86,.2]],grid,2);
  label('Y   ·   T(x) = (x, κx²)',.5,.37,teal);
  path(s=>.87-.215*b*((s-.5)/.36)**2,teal,2.5,false,.14,.86);
  line([[x,.2],[x,y]],gray,1.3,true);
  for(const [q,col]of [[.2,blue],[y,teal]])dot(x,q,8,col);
  return 'c₂ = 0.5     ·     x = '+out(l)+'     ·     metric A(x) = '+out(1+2*b*b*l*l);
 }
 case 'lift':{
  const arr=(x,y,col)=>{let X=.18+.61*x,Y=.84-.70*y;line([[.18,.84],[X,Y]],col,3);dot(X,Y,6,col)};
  line([[.18,.12],[.18,.84],[.87,.84]],grid);arr(.5,.5,blue);arr(1/(1+a),a/(1+a),teal);
  label('Primary',.7,.48,blue);label('Secondary',.62,.095,teal);
  return 'Cost of prescribed lift '+out((a+1)/8)+'     ·     minimum '+out(a/(2*(1+a)));
 }
 case 'kernel':{
  const v=1-2*a;link([[(1-a)/2,a/2],[a/2,(1-a)/2]]);
  return 'Growth rates ±1 become ±'+out(v)+'     ·     loss of squared norm '+out(1-v*v);
 }
 case 'trace':{
  const v=range(100).map(i=>rnd(i+4)>.5?5:-1);
  let p=0;const means=v.map((x,i)=>(p+=x)/(i+1));
  curves([['Running estimate',x=>means[round(x)-1]],['Trace',()=>2]],-1,5,1,100,a);
  return 'A = [[1, 2], [1, 1]]     ·     estimated trace '+out(means[a-1])+'     ·     exact 2';
 }
 case 'rotation':{
  const s=min(w,h)*.39;
  for(let j=0;j<8;j++){
   const R=s*(j+1)/8;
   for(let i=0;i<16;i++){
    const q=i*PI/8+j*.19+a*b;
    dot(.5+R*cos(q)/w,.5-R*sin(q)/h,3,i===0?rust:teal);
   }
  }
  return 'Isotropic Gaussian · velocity ω(−y, x) · action '+out(b*b)+'     ·     minimum 0';
 }
 case 'flow':{
  const d=t=>(1-t)**2+t*t+2*t*(1-t)*b,sd=t=>sqrt(d(t)),X=v=>.11+.78*v,Y=v=>.5-.168*v;
  label('t = 0',.11,.07);label('t = 1',.89,.07);
  for(let i=0;i<29;i++){
   const u=normal(i+10),v=b*u+sqrt(1-b*b)*normal(i+135);
   if(max(abs(u),abs(v))>2.3)continue;
   line([[X(0),Y(u)],[X(1),Y(v)]],'#c5cdd9',1);
  }
  for(let i=-4;i<=4;i++){
   const f=t=>Y(i*.5*sd(t));
   line(range(81).map(j=>[X(j/80),f(j/80)]),teal,1.55);
   dot(X(a),f(a),3.6,rust);
  }
  return 'Gray: paired segments · teal: ODE paths · σ = '+out(sd(a))+'     ·     v(t,1) = '+out((2*a-1)*(1-b)/d(a));
 }
 case 'batch':{
  const left=range(24).map(i=>rnd(i+6)),right=range(24).map(i=>rnd(i+97));
  let loss=0;
  for(let k=0;k<24;k+=a){
   const u=left.slice(k,k+a).sort((x,y)=>x-y),v=right.slice(k,k+a).sort((x,y)=>x-y);
   u.forEach((x,i)=>{const y=v[i];line([[xs(x),.19],[xs(y),.81]],'#7bbab3',1.5);dot(xs(x),.19,4,teal);dot(xs(y),.81,4,rust);loss+=quadraticCost(x,y)});
  }
  return '24 pairs · mean transport cost '+fmt(loss/24,5)+'     ·     batches '+Math.ceil(24/a);
 }
 case 'attract':{
  for(const [y,m,col,text] of [[.27,0,teal,'Confinement'],[.75,.67,rust,'Interaction']]){
   const anchor=m||.2;line([[.08,y],[.92,y]],grid,2);label(text,.5,y-.15,col);
   for(let i=0;i<11;i++)dot(anchor+(.47+i*.04-anchor)*exp(-a),y,5,col);
   line([[anchor,y-.06],[anchor,y+.065]],ink);
  }
  return 'Confinement: the center moves · pair interaction: the center is fixed.';
 }
 case 'ou':{
  const s=sqrt(.25*exp(-2*b*a)+(1-exp(-2*b*a))/b),m=2*exp(-b*a);
  curves([['Evolving density',x=>gaussian(x,m,s)/sqrt(2*PI)],['Equilibrium',x=>gaussian(x,0,1/sqrt(b))/sqrt(2*PI)]],0,.83,-5,5);
  return 'Mean '+out(m)+'     ·     variance '+out(s*s)+'     ·     equilibrium variance '+out(1/b);
 }
 case 'convex':{
  curves([['Displacement',u=>(2*u-1)**2/2],['Mixture',()=>.5]],0,.6,0,1,a);
  return 'V(x) = x²/2 · endpoints −1 and 1 · difference in potential energy '+out(2*a*(1-a));
 }
 case 'jko':{
  const v=[.4];for(let i=0;i<12;i++){const s=v[i];v.push((s+sqrt(s*s+4*b))/2)}
  const v2=x=>{const j=min(11,Math.floor(x));return interpolate(v[j]**2,v[j+1]**2,x-j)};
  const exact=x=>.16+2*b*x;
  const {X,Y}=curves([['Exact variance',exact],['JKO variance',v2]],0,exact(12)*1.06,0,12,a);
  for(let i=0;i<=12;i++)dot(X(i),Y(v2(i)),3,rust);
  return 'Time '+out(a*b)+'     ·     variance '+out(v[a]**2)+'     ·     error '+out(exact(a)-v[a]**2);
 }
 case 'newton':{
  const f=x=>x*x/2+x**4/4;
  let x=1.25,y=x,arr=[x],arr2=[y];
  for(let i=0;i<15;i++){x-=.2*(x+x**3);y-=(y+y**3)/(1+3*y*y);arr.push(x);arr2.push(y)}
  curves([['Gradient',q=>f(arr[round(q)])],['Newton',q=>f(arr2[round(q)])]],0,1.5,0,15,a);
  return 'Scalar example F = x²/2 + x⁴/4 · gradient step 0.2 · Newton step 1 · F = '+fmt(f(arr2[a]),6);
 }
 case 'counts':{
  const C=[[9,1,0,0],[3,3,2,2],[1,2,5,2],[0,0,3,0],[2,0,0,4],[8,1,1,0]];
  C.forEach((row,i)=>row.forEach((v,j)=>{
   const x=.225+j*.183,y=.15+i*.132;
   if(!j){if(i===a-1)rect(.025,y,.181,.115,pale);label('Cell '+(i+1),.11,y+.06,i===a-1?teal:gray)}
   if(!i)label('Gene '+(j+1),x+.085,.065);
   rect(x,y,.178,.116,'rgba(12,111,113,'+(.04+.96*v/9)+')');label(v,x+.09,y+.058,v>5?'white':ink);
   if(i===a-1)rect(x,y+.11,.18,.011,rust);
  }));
  return 'Cell '+a+'     ·     library size '+sum(C[a-1])+'     ·     detected genes '+C[a-1].filter(Boolean).length;
 }
 case 'sampling':case 'growth':{
  const p=key==='sampling'?b:.5,r=key==='sampling'?a:exp(a*b),q=p*r/(p*r+1-p);
  for(const [y,v,t] of [[.28,p,key==='sampling'?'Population':'Initial'],[.73,q,key==='sampling'?'Observed':'Growth adjusted']]){
    label(t,.5,y-.14);rect(.08,y-.05,.84*v,.14,teal);rect(.08+.84*v,y-.05,.84*(1-v),.14,rust);
  }
  return 'Teal: group A · rust: group B · A fraction '+out(p)+' → '+out(q);
 }
 case 'qc':{
  line([[.085,.1],[.085,.84],[.94,.84]],gray);
  let keep=0;for(let i=0;i<150;i++){
   const v=1000*rnd(i+1),z=60*rnd(i+94)**2,ok=v>=a&&z<=b;keep+=ok?1:0;
   dot(.085+.855*v/1000,.84-.74*z/60,3,ok?teal:'#d2c3b8');
  }
  line([[.085+.855*a/1000,.84],[.085+.855*a/1000,.84-.74*b/60],[.94,.84-.74*b/60]],rust,2);
  label('Mitochondrial fraction',.09,.053,gray,'left',13);label('UMI count',.5,.94,gray);
  return 'Retained '+keep+' of 150 synthetic observations · excluded '+(150-keep);
 }
 case 'normalize':{
  const p=log(1+10000*4/6),q=log(1+10000*2/6);
  bars([4,2,4*a,2*a,p,q],['A₁','A₂','B₁','B₂','Log₁','Log₂'],[teal,teal,rust,rust,blue,blue],max(10,4*a));
  return 'Raw distance '+out(sqrt(20)*(a-1))+'     ·     after library scaling and log transform: 0';
 }
 case 'pca':case 'align':{
  const th=a*PI/180,scale=.34*min(w,h);
  let error=0;
  for(let i=0;i<55;i++){
   const x=rnd(i+7)*2-1,y=.15*normal(i+33)+.18*x*x;
   const X=x*cos(th)-y*sin(th),Y=x*sin(th)+y*cos(th);
   error+=quadraticCost(X,x)+quadraticCost(Y,y);
   dot(.5+scale*x/w,.5+scale*y/h,3.4,teal);
   dot(.5+scale*X/w,.5+scale*Y/h,3.4,rust,true);
  }
  return 'Same samples in two bases · mean paired cost '+out(error/55)+'     ·     distance distortion 0';
 }
 case 'fate':{
  const p=a/.6,q=(.3-a)/.4;
  matrix([[p,1-p],[q,1-q]],['Fate 1','Fate 2'],['Early 1','Early 2']);
  const cost=quadraticCost(0,1)*(.4+a)+quadraticCost(0,3)*(.6-a);
  return 'Cost '+out(cost)+' · P(fate 2 | early 1) = '+out(1-p)+' · P(early 1 | fate 2) = '+out((.6-a)/.7);
 }
 case 'memory':{
  const q=2*a*(1-a);
  for(const x of [.18,.5])for(const i of [0,1])for(const j of [0,1]){
   const v=i===j?1-a:a;
   if(v>0)line([[x,.26+i*.48],[x+.32,.26+j*.48]],i===j?teal:rust,v*15);
  }
  for(const [i,x] of [.18,.5,.82].entries()){
   label('t'+i,x,.095);dot(x,.26,12,blue);dot(x,.74,12,teal);
  }
  return 'Two equal mixing steps · probability of switching groups after both = '+out(q);
 }
 case 'cells':{
  label('Early sample',.165,.08,blue);label('Late sample',.835,.08,teal);
  for(let i=0;i<84;i++){
    const j=i%2?1:-1,k=rnd(Math.floor(i/2)+53)<b?i^1:i;
    const x=.145+.032*normal(i+8),y=.53+j*.09+.056*normal(i+9),X=.855+.032*normal(k+191);
    const Y=.53+(k%2?1:-1)*.215+.055*normal(k+230);
    if(i%5===0)line([[x,y],[X,Y]],grid,1);
    dot(x,y,2.75,blue,true);dot(X,Y,2.75,teal,true);
    dot(interpolate(x,X,a),interpolate(y,Y,a),small?3:3.9,rust);
  }
  return 'Synthetic observations: blue and teal · predicted states at t = '+fmt(a,2)+': rust';
 }
 case 'holdout':{
  const u=range(42).map(i=>.45*normal(i)),v=u.map(x=>x+a);
  const kernel=x=>exp(-.5*(x/b)**2);
  const dis=sum(u.map((x,i)=>sum(u.map((y,j)=>kernel(x-y)+kernel(v[i]-v[j])-2*kernel(x-v[j])))))/u.length**2;
  for(const [row,values,col,txt] of [[.31,u,teal,'Held-out sample'],[.77,v,rust,'Prediction']]){
    label(txt,.5,row-.19,col);
    values.forEach((x,i)=>dot(.5+.145*x,row+.045*normal(i+36),3.8,col));
  }
  return 'Squared MMD = '+fmt(max(0,dis),5)+'     ·     same samples shifted by '+fmt(a,2);
 }
 case 'pg':case 'pd':{
  let x=0,y=0,z=0;const D=[0],steps=key==='pg'?16:30;
  for(let i=0;i<steps;i++){
   if(key==='pg'){const q=x-b*(x-2);x=Math.sign(q)*max(0,abs(q)-.5*b)}
   else{y=min(.5,max(-.5,y+b*z));const v=(x-b*y+2*b)/(1+b);z=2*v-x;x=v}
   D.push(x);
  }
  curves([['Iterate',n=>D[round(n)]],['Minimum',()=>1.5]],0,3,0,steps,a);
  return 'F(x) = (x−2)²/2 + |x|/2     ·     x = '+out(D[a])+'     ·     error '+out(abs(1.5-D[a]));
 }
 default:throw Error('Missing plot '+key);
 }
}
const narrative={
 push:['Take a target interval [0, b].','Find both branches of its preimage under x ↦ x².','Add the two contributions to obtain the transported mass.'],
 plan:['Start with the diagonal assignment.','Transfer equal amounts to the two crossed pairs.','The row and column sums stay fixed, but the cost increases.'],
 sink:['Start from the Gibbs kernel.','Scale the rows and then the columns.','Read the remaining error in the two marginals.'],
 relax:['With small penalties, the cost suppresses transport.','Increase both marginal penalties together.','The two totals differ. Even a large penalty must compromise.'],
 density:['The initial density ρ₀ is shown in blue and the target density ρ₁ in red.','The green density ρₜ moves from ρ₀ to ρ₁ as each particle travels at constant velocity.','As t increases to 1, the green density ρₜ converges to the red density ρ₁.'],
 reaction:['Start with a unit mass on the left.','Change the mass while transporting it.','Recover unit mass at the target. The cost depends on the separation.'],
 separated:['Start with a unit mass.','Remove and recreate mass at separate locations.','At large separation, no mass needs to traverse the gap.'],
 graph:['Mass and density differ by the reversible weights.','Edge fluxes reduce differences in density.','The densities approach one while the masses remain unequal.'],
 sync:['The primary particle starts on the line.','The secondary particle stays on its image curve.','Both motions enter the cost of the primary path.'],
 flow:['Gray segments join sample pairs.','The teal characteristics follow the conditional mean velocity.','The endpoint law is recovered without following each paired segment.'],
 jko:['Begin with a narrow Gaussian.','Each minimization increases its variance.','Compare the accumulated error with the continuous heat flow.'],
 cells:['Observe different cells at two times.','Choose a pairing and interpolate the cell states.','The late sample is fixed, even when the proposed histories differ.']
};
function init(fig){
 const key=fig.dataset.plot,[title,...params]=plots[key],opening=fig.classList.contains('opening');
 const canvas=fig.querySelector('canvas'),controls=fig.querySelector('.inputs'),play=fig.querySelector('.play'),orbit=fig.querySelector('.orbit');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const isDensity=key==='density';
 const start={el:isDensity ? .36 : .52,yaw:isDensity ? -.22 : .23,turn:0};
 const spin={...start,enabled:Boolean(orbit)&&!reduced};
 if(!opening)fig.querySelector('figcaption strong').textContent=title;
 const notes=fig.querySelector('figcaption span');
 canvas.setAttribute('aria-label',isDensity?'Gaussian displacement interpolation: the green density moves from the blue initial density to the red final density.':title);
 const values=params.map(p=>p[4]);
 let frame=0,visible=false,running=opening&&!reduced,last=0,phase=opening&&!reduced?0:(values[0]-params[0][1])/(params[0][2]-params[0][1]),drag;
 const inputs=params.map(([name,lo,hi,delta,initial],i)=>{
   const label=document.createElement('label'),slider=document.createElement('input'),v=document.createElement('output');
   Object.assign(slider,{type:'range',min:lo,max:hi,step:delta,value:running&&i===0?lo:initial});
   slider.setAttribute('aria-label',name);
   label.append(name,slider,v);controls.append(label);
   const update=()=>{values[i]=Number(slider.value);v.textContent=fmt(values[i],String(delta).split('.')[1]?.length||0)};
   update();slider.oninput=()=>{
    update();if(!i){phase=(values[0]-lo)/(hi-lo);setRunning(false)}
    paint();
   };
   return {slider,update};
 });
 function paint(){
  if(!canvas.clientWidth)return;
  const time=isDensity&&(opening||running)?min(1,phase):values[0];
  const result=draw(fig,canvas,time,values[1],spin);
  if(opening){
   const lines=key==='reaction'&&values[1]>PI?narrative.separated:narrative[key];
   const stage=min(lines.length-1,Math.floor(phase*lines.length));
   const txt=lines[stage];
   if(notes.textContent!==txt)notes.textContent=txt;
  }
  const measure=fig.querySelector('.measure');
  if(measure.textContent!==result)measure.textContent=result;
 }
 function tick(now){
  frame=0;
  if(!visible||document.hidden)return;
  const dt=last?min(.08,(now-last)/1000):0;last=now;
  if(running){
   const [,lo,hi]=params[0];
   if(opening){
    // Four seconds per subtitle, without the extra hold on the last line.
    phase=(phase+dt/(4*narrative[key].length))%1;
   }else{
    phase+=dt/8;
    if(phase>1.14)phase=0;
   }
   inputs[0].slider.value=interpolate(lo,hi,min(1,phase));
   inputs[0].update();
  }
  if(spin.enabled&&!drag){
   if(isDensity)spin.turn+=dt*.32;
   else spin.yaw+=dt*.22;
  }
  paint();schedule();
 }
 function schedule(){if(!frame&&visible&&!document.hidden&&(running||spin.enabled))frame=requestAnimationFrame(tick)}
 function setRunning(b){
  running=b;last=0;
  play.classList.toggle('running',b);play.title=b?'Pause':'Play';play.setAttribute('aria-label',play.title);
  schedule();
 }
 const setSpin=v=>{if(orbit){spin.enabled=v;orbit.setAttribute('aria-pressed',String(v));schedule()}};
 play.onclick=()=>{if(phase>=1&&!running)phase=0;setRunning(!running);paint()};
 fig.querySelector('.reset').onclick=()=>{
  setRunning(false);Object.assign(spin,start);setSpin(!reduced);
  inputs.forEach(({slider,update},i)=>{slider.value=params[i][4];update()});
  phase=(values[0]-params[0][1])/(params[0][2]-params[0][1]);paint();
 };
 if(orbit){
  orbit.onclick=()=>setSpin(!spin.enabled);
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,spin.yaw,spin.el];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag)return;spin.yaw=drag[2]-(e.clientX-drag[0])*.012;spin.el=min(1.36,max(.14,drag[3]+(e.clientY-drag[1])*.01));paint()};
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.tabIndex=0;
  canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();spin.yaw+=(e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0);spin.el=min(1.36,max(.14,spin.el+(e.key==='ArrowUp'?.08:e.key==='ArrowDown'?-.08:0)));paint()};
 }
 setRunning(running);setSpin(spin.enabled);
 new ResizeObserver(paint).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible){paint();schedule()}}).observe(fig);
 document.addEventListener('visibilitychange',()=>{last=0;schedule()});
 paint();fig.dataset.ready='yes';
}
document.querySelectorAll('figure[data-plot]').forEach(init);
})();
