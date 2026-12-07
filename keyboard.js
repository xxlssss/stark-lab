import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

window.dispatchEvent(new CustomEvent('keyboard:progress', { detail: 48 }));
const root=document.querySelector('#scene');
// CSS tokens also drive the 3D material palette.
const brandStyles=getComputedStyle(document.documentElement);
const brand={brown:brandStyles.getPropertyValue('--brand-brown').trim(),cream:brandStyles.getPropertyValue('--brand-cream').trim(),blue:brandStyles.getPropertyValue('--brand-blue').trim(),secondary:brandStyles.getPropertyValue('--brand-blue-secondary').trim(),glass:brandStyles.getPropertyValue('--brand-blue-glass').trim(),highlight:brandStyles.getPropertyValue('--brand-blue-highlight').trim(),surface:brandStyles.getPropertyValue('--brand-surface').trim(),line:brandStyles.getPropertyValue('--brand-line').trim()};
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(32,1,.1,100);
camera.position.set(6.8,8.8,10.4);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
root.prepend(renderer.domElement);

// A photographic studio environment supplies broad, coherent moving reflections.
const studio=new THREE.Scene();studio.background=new THREE.Color('#9498a2');
function softbox(w,h,x,y,z,power,color){const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(power),side:THREE.DoubleSide}));panel.position.set(x,y,z);panel.lookAt(0,0,0);studio.add(panel);}
softbox(8,6,0,2,9,1.4,'#d8dce5');softbox(8,5,-4,8,3,5,'#fff4df');softbox(3,7,6,4,1,3,brand.highlight);softbox(7,1,0,4,-6,5,'#ffffff');softbox(1.5,5,-7,1,-2,2,'#ffbd7a');
const pmrem=new THREE.PMREMGenerator(renderer);const environment=pmrem.fromScene(studio,.035);scene.environment=environment.texture;pmrem.dispose();
scene.add(new THREE.HemisphereLight(0xfff5eb,0x3d4353,.85));
const light=new THREE.DirectionalLight(0xfff3e2,2.3);light.position.set(-3,8,5);light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:20});light.shadow.bias=-.0002;light.shadow.normalBias=.025;light.shadow.radius=3;scene.add(light);
const fill=new THREE.DirectionalLight(brand.highlight,1.25);fill.position.set(5,3,-3);scene.add(fill);
const board=new THREE.Group();scene.add(board);
const metal=new THREE.MeshPhysicalMaterial({color:'#c3b5a7',metalness:.87,roughness:.26,clearcoat:.45,envMapIntensity:1.15});
const edge=new THREE.MeshPhysicalMaterial({color:'#d1d3d7',metalness:1,roughness:.16,clearcoat:.5});
const inset=new THREE.MeshPhysicalMaterial({color:brand.line,roughness:.3,metalness:.55,clearcoat:.35});
function box(w,h,d,r,mat,x=0,y=0,z=0,parent=board){const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,5,r),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
// Plan-view corner radius is independent of plate thickness.
function housing(w,h,d,r,mat,y){
 const x=-w/2,z=-d/2,shape=new THREE.Shape();
 shape.moveTo(x+r,z);shape.lineTo(x+w-r,z);shape.quadraticCurveTo(x+w,z,x+w,z+r);
 shape.lineTo(x+w,z+d-r);shape.quadraticCurveTo(x+w,z+d,x+w-r,z+d);
 shape.lineTo(x+r,z+d);shape.quadraticCurveTo(x,z+d,x,z+d-r);
 shape.lineTo(x,z+r);shape.quadraticCurveTo(x,z,x+r,z);
 const bevel=Math.min(.075,h*.24);
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:h-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5,curveSegments:20,steps:1});
 geometry.center();geometry.rotateX(-Math.PI/2);
 const mesh=new THREE.Mesh(geometry,mat);mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;board.add(mesh);return mesh;
}
housing(4.12,.54,4.12,.52,metal,-.38);
housing(4.10,.085,4.10,.51,edge,-.095);
housing(3.94,.065,3.94,.45,inset,-.025);
// Light silicone feet; no black trim or switch inserts.
for(const x of [-1.4,1.4])for(const z of [-1.4,1.4])box(.46,.08,.46,.1,inset,x,-.68,z);
box(.19,.025,.012,.005,new THREE.MeshBasicMaterial({color:brand.blue}),-1.3,-.37,2.064);
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=256;
const sc=shadowCanvas.getContext('2d'),gradient=sc.createRadialGradient(128,128,20,128,128,128);gradient.addColorStop(0,'rgba(36,19,13,.36)');gradient.addColorStop(.5,'rgba(36,19,13,.18)');gradient.addColorStop(1,'rgba(36,19,13,0)');sc.fillStyle=gradient;sc.fillRect(0,0,256,256);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(6.9,6.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));ground.rotation.x=-Math.PI/2;ground.position.y=-.73;scene.add(ground);

// Lofted keycaps: rounded skirt, tapered walls, rolled shoulders and a shallow dish.
function capGeometry(width,depth){
 const rings=[{w:width-.08,d:depth-.08,r:.16,y:0},{w:width,d:depth,r:.19,y:.07},{w:width-.035,d:depth-.035,r:.19,y:.16},{w:width-.24,d:depth-.24,r:.19,y:.54},{w:width-.31,d:depth-.31,r:.18,y:.63},{w:width-.40,d:depth-.40,r:.16,y:.666},{w:width-.52,d:depth-.52,r:.14,y:.657},{w:(width-.52)*.65,d:(depth-.52)*.65,r:.095,y:.636},{w:.035,d:.035,r:.012,y:.627}];
 const verts=[],indices=[],uv=[];const segments=12,N=4*(segments+1);
 rings.forEach(r=>{for(let corner=0;corner<4;corner++){const angle=corner*Math.PI/2;const cx=(corner===0||corner===3?1:-1)*(r.w/2-r.r),cz=(corner<2?1:-1)*(r.d/2-r.r);for(let j=0;j<=segments;j++){const a=angle+j/segments*Math.PI/2;const x=cx+Math.cos(a)*r.r,z=cz+Math.sin(a)*r.r;verts.push(x,r.y,z);uv.push(x/width+.5,z/depth+.5);}}});
 for(let row=0;row<rings.length-1;row++)for(let j=0;j<N;j++){const a=row*N+j,b=row*N+(j+1)%N,c=(row+1)*N+j,d=(row+1)*N+(j+1)%N;indices.push(a,c,b,b,c,d);}
 const center=verts.length/3;verts.push(0,.627,0);uv.push(.5,.5);for(let j=0;j<N;j++)indices.push((rings.length-1)*N+j,center,(rings.length-1)*N+(j+1)%N);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
const ivory=new THREE.MeshPhysicalMaterial({color:brand.cream,metalness:0,roughness:.25,clearcoat:.48,clearcoatRoughness:.17,envMapIntensity:.85});
const black=new THREE.MeshPhysicalMaterial({color:brand.brown,metalness:.12,roughness:.22,clearcoat:.85,clearcoatRoughness:.12});
// Neutral panoramic reflection rig for solid polished chrome.
const chromeCanvas=document.createElement('canvas');chromeCanvas.width=2048;chromeCanvas.height=1024;
const cc=chromeCanvas.getContext('2d');
const cg=cc.createLinearGradient(0,0,0,1024);
for(const [p,c] of [[0,'#f9fbff'],[.16,'#b5bac2'],[.30,'#f7f9fc'],[.39,'#ffffff'],[.43,'#303640'],[.47,'#10141b'],[.485,'#f8fbff'],[.51,'#ffffff'],[.535,'#454c57'],[.58,'#8c949f'],[.69,'#e7ebf0'],[.78,'#ffffff'],[1,'#777f89']])cg.addColorStop(p,c);
cc.fillStyle=cg;cc.fillRect(0,0,2048,1024);
// Long studio light cards and narrow dark flags are reflected around the rolled edges.
for(const [x,w] of [[180,130],[780,80],[1470,190]]){
 const g=cc.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.12,'rgba(255,255,255,.95)');g.addColorStop(.88,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');cc.fillStyle=g;cc.fillRect(x,80,w,820);
}
const chromePanorama=new THREE.CanvasTexture(chromeCanvas);chromePanorama.mapping=THREE.EquirectangularReflectionMapping;chromePanorama.colorSpace=THREE.SRGBColorSpace;
const chromePmrem=new THREE.PMREMGenerator(renderer);const chromeEnvironment=chromePmrem.fromEquirectangular(chromePanorama);chromePmrem.dispose();chromePanorama.dispose();
const chrome=new THREE.MeshPhysicalMaterial({color:'#ffffff',metalness:1,roughness:.035,clearcoat:0,envMap:chromeEnvironment.texture,envMapIntensity:1.05});
const orange=new THREE.MeshPhysicalMaterial({color:brand.secondary,metalness:.07,roughness:.23,clearcoat:.8,clearcoatRoughness:.13,iridescence:0,iridescenceIOR:1.25,iridescenceThicknessRange:[120,210]});
const amber=new THREE.MeshPhysicalMaterial({color:brand.glass,metalness:0,roughness:.12,transmission:.72,thickness:.5,ior:1.46,clearcoat:1,attenuationColor:new THREE.Color(brand.glass),attenuationDistance:1.2,envMapIntensity:1.2});
const serviceTop=ivory.clone();serviceTop.color.set(brand.surface);
const botCream=ivory.clone();botCream.color.set(brand.surface);
const step=1.18,unit=1.06;
const layout=[{n:1,x:-step,z:-step,w:unit,mat:black,ink:'#ffffff'},{n:2,x:step/2,z:-step,w:unit+step,mat:ivory},{n:3,x:-step/2,z:0,w:unit+step,mat:chrome},{n:5,x:step,z:0,w:unit,mat:botCream,ink:brand.brown},{n:6,x:-step/2,z:step,w:unit+step,mat:orange,ink:brand.brown},{n:7,x:step,z:step,w:unit,mat:amber}];
window.dispatchEvent(new CustomEvent('keyboard:progress', { detail: 70 }));
await document.fonts.load('600 64px Unbounded');

const keys=[];
const logoUrl = new URL('./assets/stark-lab-v6-site.png?v=v6-raster-1', import.meta.url).href;
const logoImage = new Image();
logoImage.src = logoUrl;
const logoReady = logoImage.decode().then(() => true, () => false);
const backdrop = new Image();
backdrop.alt = '';
backdrop.setAttribute('aria-hidden', 'true');
Object.assign(backdrop.style, {
  position: 'absolute', zIndex: '-1', pointerEvents: 'none',
  opacity: '0', maxWidth: 'none', height: 'auto'
});
root.prepend(backdrop);
// Accent used by the remaining binary caption artwork.
const logoInk = brand.blue;
const artwork = new Map([[1, logoUrl]]);
const buttons = [...root.querySelectorAll('[data-key]')];
let visibleKey = null;
const exploreHint = root.querySelector('.keyboard-explore-hint');
const introCurtain = document.getElementById('intro-curtain');
let explored = false;
const demoSequence = [
  { key: 3, delay: 1000 }, // AI
  { key: 7, delay: 1000 }, // Command
  { key: 2, delay: 500 }   // Processor
];
const demoHold = 180;
let demoIndex = 0;
let nextDemoAt = null;
let releaseDemoAt = 0;
let demoKey = null;

function dismissExploreHint() {
  explored = true;
  if (demoKey) demoKey.demoDown = false;
  demoKey = null;
  exploreHint?.classList.remove('is-visible');
}

function updateExploreHint(now) {
  if (explored) return;
  if (root.classList.contains('keyboard-loading') || (introCurtain && !introCurtain.hidden)) {
    if (demoKey) demoKey.demoDown = false;
    demoKey = null;
    nextDemoAt = null;
    exploreHint?.classList.remove('is-visible');
    return;
  }
  exploreHint?.classList.add('is-visible');
  if (reduced.matches) {
    if (demoKey) demoKey.demoDown = false;
    demoKey = null;
    demoIndex = demoSequence.length;
    return;
  }
  if (demoKey && now >= releaseDemoAt) {
    demoKey.demoDown = false;
    demoKey = null;
  }
  if (demoIndex >= demoSequence.length) return;
  if (nextDemoAt === null) nextDemoAt = now + demoSequence[demoIndex].delay;
  if (now < nextDemoAt) return;
  const keyNumber = demoSequence[demoIndex++].key;
  demoKey = keys.find(key => key.n === keyNumber);
  demoKey.demoDown = true;
  releaseDemoAt = now + demoHold;
  nextDemoAt = demoIndex < demoSequence.length ? now + demoSequence[demoIndex].delay : null;
}


let revealAnimation;
function activateBackdrop(id) {
  dismissExploreHint();
  visibleKey = id;
  revealAnimation?.cancel();
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.key) === visibleKey));
  }
  if (!captions.has(id)) backdrop.src = artwork.get(visibleKey);
  resize();
  backdrop.style.opacity = '0.62';
  if (!reduced.matches) {
    revealAnimation = backdrop.animate([{ opacity: 0 }, { opacity: 0.62 }],
      { duration: 280, easing: 'ease-out' });
  }
}

// Use the logo's two outlined digits as transparent cutouts.
const binaryDigits = [
  new Path2D('M 3.2,0 C 1,0 .35,1.3 .35,3.8 S 1,7.6 3.2,7.6 6.05,6.2 6.05,3.8 5.4,0 3.2,0 Z M 3.2,1.1 C 4.4,1.1 4.9,1.9 4.9,3.8 S 4.4,6.5 3.2,6.5 1.5,5.7 1.5,3.8 2,1.1 3.2,1.1 Z'),
  new Path2D('M 1.1,1.4 L 3.1,0 H 4 V 6.5 H 5.8 V 7.6 H .7 V 6.5 H 2.8 V 1.5 L 1.1,2.4 Z')
];
function cutBinaryDigits(ctx, left, right, pitch) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = 0.45;
  ctx.lineJoin = 'round';
  for (let row = 0, y = 0; y < ctx.canvas.height; row++, y += pitch) {
    for (let col = 0, x = left; x < right; col++, x += pitch * 0.77) {
      const t = (x - left) / (right - left);
      const fade = 1 - t * t * (3 - 2 * t);
      const scale = pitch / 9 * (0.45 + 0.55 * fade);
      const digit = binaryDigits[(row * 7 + col * 3 + row * col) % 5 < 2 ? 1 : 0];
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = fade;
      ctx.fill(digit, 'evenodd');
      ctx.stroke(digit);
      ctx.restore();
    }
  }
  ctx.restore();
}

// Align visible ink rather than the transparent padding around each design.
function trimTop(canvas) {
  const ctx = canvas.getContext('2d');
  const {width, height} = canvas;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  let alpha = 3;
  while (alpha < pixels.length && !pixels[alpha]) alpha += 4;
  const top = Math.floor(alpha / (4 * width));
  if (top === 0 || top >= height) return canvas.toDataURL();
  const cropped = document.createElement('canvas');
  cropped.width = width;
  cropped.height = height - top;
  cropped.getContext('2d').drawImage(canvas, 0, -top);
  return cropped.toDataURL();
}

await document.fonts.load('700 96px Unbounded', 'DEVELOP AI CORE API UPGRADE STARK LAB 2.0');
const captions = new Map([
  [2, ['DEVELOP']],
  [3, ['AI CORE']],
  [5, ['API', 'INTEGRATIONS']],
  [6, ['UPGRADE', 'YOUR BUSINESS']]
]);

// Typeset directly at the target width; never scale an existing inscription.
function typesetCaption(lines, width) {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.ceil(width * pixelRatio));
  const ctx = canvas.getContext('2d');
  ctx.font = '700 100px Unbounded';
  const widest = Math.max(...lines.map(line => ctx.measureText(line).width));
  const size = (canvas.width - 4) * 100 / widest;
  const leading = size * 1.06;
  canvas.height = Math.ceil(size * 1.24 + leading * (lines.length - 1));
  ctx.font = '700 ' + size + 'px Unbounded';
  ctx.fillStyle = logoInk;
  lines.forEach((line, i) => ctx.fillText(line, 2, size + i * leading));
  cutBinaryDigits(ctx, 2, canvas.width * 0.56, size * 0.13);
  return trimTop(canvas);
}
{
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = logoInk;
  ctx.textAlign = 'center';
  ctx.font = 'bold 620px system-ui';
  ctx.fillText('⌘', 512, 800);
  const bounds = ctx.measureText('⌘');
  const left = 512 - bounds.actualBoundingBoxLeft;
  const inkWidth = bounds.actualBoundingBoxLeft + bounds.actualBoundingBoxRight;
  cutBinaryDigits(ctx, left, left + inkWidth * 0.56, inkWidth * 0.033);
  artwork.set(7, trimTop(canvas));
}
for (const button of buttons) {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => activateBackdrop(Number(button.dataset.key)));
}
function labelTexture(n, ink) {
  const canvas = document.createElement('canvas');
  canvas.width = [2,3,6].includes(n) ? 768 : 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = ctx.strokeStyle = ink || brand.brown;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (n === 1) {
    // Mask just the SL symbol; the wordmark starts below 80% of the source.
    if (logoImage.naturalWidth && logoImage.naturalHeight) {
      const cropTop = logoImage.naturalHeight * 0.035;
      const cropHeight = logoImage.naturalHeight * 0.765;
      const drawWidth = 136;
      const drawHeight = drawWidth * cropHeight / logoImage.naturalWidth;
      ctx.drawImage(logoImage, 0, cropTop, logoImage.naturalWidth, cropHeight,
        (canvas.width - drawWidth) / 2, (canvas.height - drawHeight) / 2, drawWidth, drawHeight);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = brand.cream;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = brand.cream;
      ctx.font = '600 78px Unbounded';
      ctx.fillText('SL', 128, 128, 136);
    }
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = brand.brown;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (n === 7) {
    ctx.font = '184px system-ui';
    ctx.fillText('⌘', canvas.width / 2, 134);
  } else if (n === 3) {
    ctx.font = '600 148px Unbounded';
    ctx.fillText('AI', canvas.width / 2, 134);
  } else if ([2, 5, 6].includes(n)) {
    // Vector keycap icons, drawn in a common monochrome 24-unit coordinate system.
    ctx.save();
    const scale = n === 5 ? 6.8 : 9.2;
    ctx.translate(canvas.width / 2 - 12 * scale, canvas.height / 2 - 12 * scale);
    ctx.scale(scale, scale);
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (n === 2) {
      // Processor: package, silicon die and twelve pins.
      ctx.stroke(new Path2D('M8 3v3M12 3v3M16 3v3M8 18v3M12 18v3M16 18v3M3 8h3M3 12h3M3 16h3M18 8h3M18 12h3M18 16h3'));
      ctx.beginPath(); ctx.roundRect(6,6,12,12,2); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(9,9,6,6,1); ctx.stroke();
    } else if (n === 5) {
      // Rocket: outlined hull, fins, porthole and exhaust.
      ctx.stroke(new Path2D('M12 15l-3-3a22 22 0 0 1 2-4c3-4 7-5 10-5 0 3-1 7-5 10a22 22 0 0 1-4 2ZM9 12H4l-2 5 7-2M12 15v5l-5 2 2-7M6 17l-3 3'));
      ctx.beginPath(); ctx.arc(16,8,2,0,Math.PI*2); ctx.stroke();
    } else {
      // Double chevron: upgrade.
      ctx.stroke(new Path2D('M5 11l7-7 7 7M5 20l7-7 7 7'));
    }
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}
window.dispatchEvent(new CustomEvent('keyboard:progress', { detail: 85 }));
if (await logoReady) {
  const canvas = document.createElement('canvas');
  canvas.width = logoImage.naturalWidth;
  canvas.height = logoImage.naturalHeight;
  canvas.getContext('2d').drawImage(logoImage, 0, 0);
  artwork.set(1, trimTop(canvas));
}
for(const config of layout){
 box(config.w+.055,.055,unit+.055,.14,inset,config.x,.058,config.z);
 const stemMat=new THREE.MeshPhysicalMaterial({color:config.n===7?brand.glass:brand.line,roughness:.32,metalness:.15});
 box(.38,.25,.38,.04,stemMat,config.x,.19,config.z);
 const group=new THREE.Group();group.position.set(config.x,.16,config.z);board.add(group);
 const capGeo=capGeometry(config.w,unit);
 let capMaterials = config.mat;
 if (config.n === 1 || config.n === 3) {
   // The fifth ring is the lip. Only the faces inside it carry the top finish.
   const lipIndexCount = 5 * 4 * 13 * 6;
   capGeo.addGroup(0, lipIndexCount, 0);
   capGeo.addGroup(lipIndexCount, capGeo.index.count - lipIndexCount, 1);
   if (config.n === 1) {
     const printedTop = config.mat.clone();
     printedTop.color.set(0xffffff);
     printedTop.map = labelTexture(1);
     printedTop.map.flipY = false;
     capMaterials = [config.mat, printedTop];
   } else {
     capMaterials = [chrome, serviceTop];
   }
 }
 const cap=new THREE.Mesh(capGeo,capMaterials);cap.castShadow=true;cap.receiveShadow=true;group.add(cap);
 if (config.n !== 1) {
  const label=new THREE.Mesh(new THREE.PlaneGeometry((config.n===6||config.n===3||config.n===2)?1.75:config.n===5?.76:.62,(config.n===6||config.n===3||config.n===2)?.58:config.n===5?.76:.62),new THREE.MeshBasicMaterial({map:labelTexture(config.n,config.ink),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false}));label.rotation.x=-Math.PI/2;label.position.y=.662;group.add(label);
 }
 const key={...config,group,cap,down:false,position:0,velocity:0};cap.userData.key=key;keys.push(key);
}
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let active=null,tiltX=0,tiltY=0,audio;
let recoil=0,recoilV=0,rockX=0,rockXV=0,rockZ=0,rockZV=0;
function sound(up=false){try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(up?480:220,now);osc.frequency.exponentialRampToValueAtTime(up?180:70,now+.035);gain.gain.setValueAtTime(up?.018:.035,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.045);osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+.05);const buffer=audio.createBuffer(1,audio.sampleRate*.018,audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(audio.sampleRate*.003));const noise=audio.createBufferSource(),ng=audio.createGain(),filter=audio.createBiquadFilter();noise.buffer=buffer;filter.type='lowpass';filter.frequency.value=up?2300:1400;ng.gain.value=up?.026:.05;noise.connect(filter).connect(ng).connect(audio.destination);noise.start();}catch{}}
function setDown(key,down){if(!key||key.down===down)return;key.down=down;if (down) activateBackdrop(key.n);sound(!down);if(!reduced.matches){recoilV=THREE.MathUtils.clamp(recoilV+(down?3.6:.45),-4,4);if(down){rockXV+=key.z*1.75;rockZV-=key.x*1.75;}}}
function release(){if(active)setDown(active,false);active=null;}
function hit(event){const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(keys.map(k=>k.cap),false)[0]?.object.userData.key;}
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button!==0)return;release();active=hit(e);if(active){setDown(active,true);renderer.domElement.setPointerCapture(e.pointerId);}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(event,release);
renderer.domElement.addEventListener('pointermove',e=>{renderer.domElement.style.cursor=hit(e)?'pointer':'default';const r=root.getBoundingClientRect();tiltY=((e.clientX-r.left)/r.width-.5)*.09;tiltX=((e.clientY-r.top)/r.height-.5)*.045;});
renderer.domElement.addEventListener('pointerleave',()=>{tiltX=tiltY=0;});
function releaseAll(){release();keys.forEach(k=>k.down=false);tiltX=tiltY=0;}
window.addEventListener('blur',releaseAll);
window.addEventListener('keydown', event => {
  if (!animating || event.defaultPrevented || event.isComposing || event.repeat ||
      event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target instanceof Element &&
      (target.closest('form, input, textarea, select') || target.isContentEditable)) return;

  const key = keys.find(key => String(key.n) === event.key);
  if (!key) return;
  event.preventDefault();
  setDown(key, true);
});
window.addEventListener('keyup',e=>setDown(keys.find(k=>String(k.n)===e.key),false));
for(const button of document.querySelectorAll('[data-key]')){const key=keys.find(k=>k.n===Number(button.dataset.key));button.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();setDown(key,true);}});button.addEventListener('keyup',()=>setDown(key,false));button.addEventListener('blur',()=>setDown(key,false));}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let last=0;
function animate(t){const dt=Math.min((t-last)/1000||.016,.032);last=t;updateExploreHint(t);for(const key of keys){const target=(key.down||key.demoDown)?-.22:0;const sub=dt/4;for(let i=0;i<4;i++){key.velocity+=((target-key.position)*(key.down?1850:1000)-key.velocity*(key.down?64:37))*sub;key.position+=key.velocity*sub;}key.group.position.y=.16+key.position;key.group.rotation.x=reduced.matches?0:key.position*key.z*.045;key.group.rotation.z=reduced.matches?0:-key.position*key.x*.045;}const ease=1-Math.exp(-dt*7);board.rotation.y+=((reduced.matches?0:tiltY)-board.rotation.y)*ease;for(let i=0;i<4;i++){const h=dt/4;recoilV+=(-recoil*180-recoilV*12)*h;recoil+=recoilV*h;rockXV+=(-rockX*150-rockXV*16)*h;rockX+=rockXV*h;rockZV+=(-rockZ*150-rockZV*16)*h;rockZ+=rockZV*h;}board.position.y=reduced.matches?0:recoil;board.rotation.x=reduced.matches?0:THREE.MathUtils.clamp(tiltX+rockX,-.24,.24);board.rotation.z=reduced.matches?0:THREE.MathUtils.clamp(rockZ,-.24,.24);renderer.render(scene,camera);
 if (firstFrame) {
   firstFrame = false;
   window.dispatchEvent(new Event('keyboard:first-frame'));
 }
}
let firstFrame = true;
let sceneVisible = false;
let animating = false;
function syncAnimation() {
  const shouldAnimate = sceneVisible && !document.hidden;
  if (animating === shouldAnimate) return;
  animating = shouldAnimate;
  last = 0;
  if (!animating) {
    releaseAll();
    if (demoKey) demoKey.demoDown = false;
    demoKey = null;
    nextDemoAt = null;
  }
  renderer.setAnimationLoop(animating ? animate : null);
}
const visibilityObserver = new IntersectionObserver(([entry]) => {
  sceneVisible = entry.isIntersecting;
  syncAnimation();
});
visibilityObserver.observe(root);
document.addEventListener('visibilitychange', syncAnimation);
// Fit the mobile view to the case, excluding the wider shadow plane.
const caseBounds = new THREE.Box3().setFromObject(board);
function resize() {
  const {width, height} = root.getBoundingClientRect();
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.zoom = 1;
  camera.clearViewOffset();
  const distance = Math.max(10.5, 9.7 / camera.aspect);
  camera.position.set(6.8, 8.8, 10.4).normalize().multiplyScalar(distance);
  camera.lookAt(0, -.1, 0);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();

  if (matchMedia('(max-width: 700px)').matches) {
    const frame = new THREE.Box2();
    for (const x of [caseBounds.min.x, caseBounds.max.x]) {
      for (const y of [caseBounds.min.y, caseBounds.max.y]) {
        for (const z of [caseBounds.min.z, caseBounds.max.z]) {
          const point = new THREE.Vector3(x, y, z).project(camera);
          frame.expandByPoint(new THREE.Vector2(point.x, point.y));
        }
      }
    }
    const size = frame.getSize(new THREE.Vector2());
    const center = frame.getCenter(new THREE.Vector2());
    camera.zoom = 1.94 / Math.max(size.x, size.y);
    camera.setViewOffset(width, height, center.x * camera.zoom * width / 2,
      -center.y * camera.zoom * height / 2, width, height);
  }
  renderer.setSize(width, height);
  // Keep the lower right of the printed logo underneath the rear logo key.
  const logoKey = keys.find(key => key.n === 1);
  const anchor = new THREE.Vector3(logoKey.x, 0.64, logoKey.z).project(camera);
  const right = (anchor.x + 1) * width / 2 + width * 0.035;
  const bottom = (1 - anchor.y) * height / 2 + height * 0.045;
  const side = Math.min(width * 0.73, height * 0.8, right / 0.77, bottom / 0.63);
  backdrop.style.top = Math.max(0, bottom - side * 0.52) + 'px';
  if (captions.has(visibleKey)) {
    const textWidth = Math.round(Math.min(width * 0.88, height * 1.24));
    backdrop.src = typesetCaption(captions.get(visibleKey), textWidth);
    backdrop.style.width = textWidth + 'px';
    backdrop.style.left = (width * 0.035) + 'px';
    return;
  }
  backdrop.style.width = side + 'px';
  backdrop.style.left = (right - side * 0.87) + 'px';
}
window.dispatchEvent(new CustomEvent('keyboard:progress', { detail: 96 }));
new ResizeObserver(resize).observe(root);resize();
