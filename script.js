const v=document.getElementById('v'),sheet=document.getElementById('sheet');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));v.appendChild(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,.1,50),G=new THREE.Group();S.add(G);
const tex=new THREE.TextureLoader().load('assets/earth.jpg');tex.anisotropy=R.capabilities.getMaxAnisotropy();tex.wrapS=THREE.RepeatWrapping;
const vs='varying vec2 u;varying vec3 n,e;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=-m.xyz;gl_Position=projectionMatrix*m;}';
G.add(new THREE.Mesh(new THREE.SphereGeometry(1,96,96),new THREE.ShaderMaterial({uniforms:{map:{value:tex}},vertexShader:vs,
fragmentShader:'uniform sampler2D map;varying vec2 u;varying vec3 n,e;float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}void main(){vec3 N=normalize(n),V=normalize(e),L=normalize(vec3(-.4,.5,.75));vec2 px=vec2(1./2048.,1./1024.);vec3 c=texture2D(map,u).rgb;vec3 a=texture2D(map,u+px).rgb,b=texture2D(map,u-px).rgb;float sea=smoothstep(.02,.16,c.b-max(c.r,c.g*.82));c+=(c-(a+b)*.5)*.6;c+=(lum(b)-lum(a))*.7*(1.-sea);c=mix(vec3(lum(c)),c,1.18);c=(c-.45)*1.12+.43;float d=max(dot(N,L),0.);c*=.62+.44*d;float h=max(dot(N,normalize(L+V)),0.);c+=sea*(vec3(.75,.88,1.)*pow(h,60.)*.45+vec3(.25,.5,.9)*pow(h,8.)*.18);float r=pow(1.-max(dot(N,V),0.),2.8);c=mix(c,vec3(.45,.72,1.),r*.9);gl_FragColor=vec4(clamp(c,0.,1.),1.);}'})));
const ct=new THREE.TextureLoader().load('assets/clouds.jpg');ct.anisotropy=tex.anisotropy;
const clouds=new THREE.Mesh(new THREE.SphereGeometry(1.008,96,96),new THREE.ShaderMaterial({uniforms:{map:{value:ct}},vertexShader:vs,transparent:true,depthWrite:false,
fragmentShader:'uniform sampler2D map;varying vec2 u;varying vec3 n,e;void main(){vec3 N=normalize(n);float d=max(dot(N,normalize(vec3(-.4,.5,.75))),0.);gl_FragColor=vec4(vec3(.8+.2*d),texture2D(map,u).r);}'}));G.add(clouds);
const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(-2,3,4);S.add(sun,new THREE.AmbientLight(0xffffff,.45));
const pins=[["Hyderabad",17.4,78.5],["Arlington, Texas",32.7,-97.1]].map(([name,a,o])=>{
a*=Math.PI/180;o*=Math.PI/180;const m=new THREE.Group(),up=new THREE.Vector3(Math.cos(a)*Math.cos(o),Math.sin(a),-Math.cos(a)*Math.sin(o));
const stem=new THREE.Mesh(new THREE.CylinderGeometry(.004,.002,.07,12),new THREE.MeshStandardMaterial({color:0xd8dde2,metalness:.6,roughness:.3}));stem.position.y=.035;
const head=new THREE.Mesh(new THREE.SphereGeometry(.028,32,32),new THREE.MeshPhongMaterial({color:0xd8342a,specular:0xffffff,shininess:90}));head.position.y=.08;
m.add(stem,head);m.position.copy(up).multiplyScalar(1.008);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),up);
m.userData={name,a,o};G.add(m);return m});
let rx=17*Math.PI/180,ry=-168*Math.PI/180,tx=null,ty,last,moved,idle=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function open(d){idle=false;tx=d.a;ty=-(d.o+Math.PI/2);ty+=Math.round((ry-ty)/(2*Math.PI))*2*Math.PI;document.getElementById('t').textContent=d.name;sheet.querySelectorAll('[data-place]').forEach(x=>x.hidden=x.dataset.place!==d.name);show(sheet)}
function show(el){el.hidden=false;setTimeout(()=>el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}),350)}
v.onpointerdown=e=>{last=[e.clientX,e.clientY];moved=0;idle=false;tx=null;v.setPointerCapture(e.pointerId)};
v.onpointermove=e=>{if(!last)return;const dx=e.clientX-last[0],dy=e.clientY-last[1];moved+=Math.abs(dx)+Math.abs(dy);ry+=dx*.006;rx=Math.max(-1.2,Math.min(1.2,rx+dy*.006));last=[e.clientX,e.clientY]};
v.onpointercancel=()=>last=null;
v.onpointerup=e=>{last=null;if(moved>8)return;const b=v.getBoundingClientRect();let best,bd=30;const w=new THREE.Vector3();
pins.forEach(p=>{p.getWorldPosition(w);if(w.z<.3)return;w.project(C);const d=Math.hypot((w.x+1)/2*b.width-(e.clientX-b.left),(1-w.y)/2*b.height-(e.clientY-b.top));if(d<bd){bd=d;best=p}});if(best)open(best.userData)};
document.getElementById('back').onclick=()=>{sheet.hidden=true;scrollTo(0,0)};
document.getElementById('go').onclick=()=>show(document.getElementById('connect'));
new ResizeObserver(()=>{const w=v.clientWidth,h=v.clientHeight;R.setSize(w,h);C.aspect=w/h;C.position.z=4.3/Math.min(1,w/h);C.updateProjectionMatrix()}).observe(v);
R.setAnimationLoop(()=>{if(idle)ry+=.0015;if(tx!==null){rx+=(tx-rx)*.08;ry+=(ty-ry)*.08}G.rotation.set(rx,ry,0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)clouds.rotation.y+=.00025;R.render(S,C)});
