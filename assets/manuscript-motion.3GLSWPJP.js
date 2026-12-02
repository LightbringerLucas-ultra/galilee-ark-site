import{a as M,b as Te,c as lt,d as Rt,e as De,f as Ue,g as Ce,h as he,i as ut}from"./chunk.6HMZPIQY.js";import{a as Et,b as Vt,d as pt}from"./chunk.FSM4I6EZ.js";import{a as Ae,b as Ht,c as ft,d as Wt,e as jt,f as H,g as z,h as mt,i as $t,j as Xt,k as Xe,l as vt,m as oe,n as G,o as Ye,p as Z,r as Yt,s as Le,t as W,u as qe,v as Oe,x as qt}from"./chunk.RJUM2Q2U.js";var ko=`
  uniform vec2 uViewport;
  uniform float uSweep;
  uniform float uTime;
  uniform float uRatio;
  uniform float uFieldHeight;
  attribute vec4 aDrop;
  varying float vOpacity;
  varying float vStreak;

  void main() {
    float y = mix(-0.05, 1.05, aDrop.x);
    float age = fract(aDrop.y + uTime * mix(1.05, 1.65, aDrop.w));
    float front = mix(-0.30, 1.37, uSweep);
    float arc = sin(y * 8.5 - 0.35 + uTime * 1.9) * 0.056;
    // Match the advancing breaker, then spread foam on its windward side.
    float x = (front - 0.534 - arc + (y - 0.5) * 0.55) / 0.88 + 0.5;
    x += (aDrop.z - 0.52) * 0.070 + age * mix(-0.15, 0.020, aDrop.w);
    y += (aDrop.z - 0.45) * 0.034 + age * mix(-0.058, 0.026, aDrop.w);

    float depth = mix(-0.6, 1.05, aDrop.w) + age * aDrop.z * 0.42;
    float fieldHeight = uFieldHeight * (1.0 - depth / 6.0);
    vec3 world = vec3((x - 0.5) * fieldHeight * uViewport.x / uViewport.y,
                      (0.5 - y) * fieldHeight, depth);
    vec4 eye = modelViewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * eye;
    float nearDrop = smoothstep(0.62, 0.995, aDrop.w);
    float size = mix(1.35, 4.3, nearDrop * nearDrop) * mix(0.65, 1.15, aDrop.z);
    gl_PointSize = max(1.0, size * uRatio * 6.0 / -eye.z);
    vStreak = mix(0.6, 0.96, aDrop.z);
    float lifetime = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.36, 1.0, age));
    float spray = smoothstep(0.04, 0.21, uSweep) * (1.0 - smoothstep(0.82, 0.98, uSweep));
    vOpacity = (0.18 + nearDrop * 0.29) * lifetime * spray;
  }
`,bo=`
  varying float vOpacity;
  varying float vStreak;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    vec2 tilted = vec2(p.x * 0.89 - p.y * 0.46, p.x * 0.46 + p.y * 0.89);
    float edge = length(tilted * vec2(1.0, 1.0 / (1.0 - 0.59 * vStreak)));
    float alpha = (1.0 - smoothstep(0.14, 0.46, edge)) * vOpacity;
    gl_FragColor = vec4(vec3(0.735, 0.820, 0.818), alpha);
    #include <colorspace_fragment>
  }
`;function Ot(){let o=new Oe(55,1,.1,16);o.position.z=6;let n=new oe,a=900,i=new Float32Array(a*4),u=1963;for(let m=0;m<i.length;m+=1)u=Math.imul(u,1664525)+1013904223>>>0,i[m]=u/4294967296;let c=new Ye;c.setAttribute("position",new G(new Float32Array(a*3),3)),c.setAttribute("aDrop",new G(i,4));let d={uViewport:{value:new H(1,1)},uSweep:{value:0},uTime:{value:0},uRatio:{value:1},uFieldHeight:{value:12*Math.tan(o.fov*Math.PI/360)}},p=new W({uniforms:d,vertexShader:ko,fragmentShader:bo,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1}),f=new Yt(c,p);return f.frustumCulled=!1,n.add(f),{prepare(m){return m.compileAsync(n,o)},render(m,{width:h,height:v,pixelRatio:x,time:s,sweep:l}){if(l<=.04||l>=.98)return;o.aspect!==h/v&&(o.aspect=h/v,o.updateProjectionMatrix()),d.uViewport.value.set(h,v),d.uSweep.value=l,d.uTime.value=s,d.uRatio.value=x;let k=m.autoClear;m.autoClear=!1;try{m.render(n,o)}finally{m.autoClear=k}},dispose(){c.dispose(),p.dispose()}}}var Nt=`
  const vec2 shadowField = vec2(1.8, 1.2);
  vec2 pageShadowUv(vec3 position) {
    return 0.5 + (position.xy - vec2(-0.45, 0.28) * position.z) / shadowField;
  }
`,dt=`
  uniform sampler2D uLeafHeight;
  varying vec3 vBookPosition;
  ${Nt}

  float leafHeight(vec2 uv) {
    return textureLod(uLeafHeight, uv, 0.0).r - 0.10;
  }
  float shadowTap(vec2 uv, float surface) {
    float gap = leafHeight(uv) - surface;
    float density = mix(0.58, 0.26, smoothstep(0.025, 0.43, gap));
    return density * smoothstep(0.001, 0.009, gap);
  }
  float leafShadow() {
    if (uTurn <= 0.0 || uTurn >= 1.0) return 1.0;
    vec2 uv = pageShadowUv(vBookPosition);
    if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return 1.0;
    // Search across the silhouette, including its unlit outer margin, so the
    // penumbra broadens continuously on both sides of a raised paper edge.
    float lift = sin(3.14159265 * uTurn);
    vec2 search = (0.055 * lift + 0.003) / shadowField;
    float top = leafHeight(uv);
    top = max(top, leafHeight(uv + vec2(search.x, 0.0)));
    top = max(top, leafHeight(uv - vec2(search.x, 0.0)));
    top = max(top, leafHeight(uv + vec2(0.0, search.y)));
    top = max(top, leafHeight(uv - vec2(0.0, search.y)));
    float gap = top - vBookPosition.z;
    if (gap <= 0.0) return 1.0;
    vec2 radius = (0.0026 + 0.125 * gap) / shadowField;
    float shade = 2.0 * shadowTap(uv, vBookPosition.z);
    for (int i = 0; i < 12; ++i) {
      float n = float(i) + 0.5;
      float angle = n * 2.39996323;
      vec2 disc = sqrt(n / 12.0) * vec2(cos(angle), sin(angle));
      shade += shadowTap(uv + radius * disc, vBookPosition.z);
    }
    return 1.0 - smoothstep(0.015, 0.18, lift) * shade / 14.0;
  }
`;function Gt(o){let n=new Xe(512,352),a=new oe,i=new qe,u=new W({side:Ae,toneMapped:!1,vertexShader:`
      ${Nt}
      varying float vHeight;
      void main() {
        vHeight = position.z + 0.10;
        gl_Position = vec4(pageShadowUv(position) * 2.0 - 1.0, -position.z, 1.0);
      }
    `,fragmentShader:`
      varying float vHeight;
      void main() { gl_FragColor = vec4(vHeight, 0.0, 0.0, 1.0); }
    `}),c=new Z(o,u);return c.frustumCulled=!1,a.add(c),{target:n,scene:a,camera:i,dispose(){u.dispose(),n.dispose()}}}var Ie=2.15,Be=new z(.1,-.12,.988).normalize(),So=1.65,ze=4.4,Mo=1120,Fo=1580,To=`
  varying vec2 vPoint;

  void main() {
    vPoint = vec2(uv.x, 1.0 - uv.y);
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,no=`
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

`,Do=`
  ${no}
  uniform sampler2D uCover;
  uniform vec2 uSize;
  uniform vec4 uCoverFrame;

  vec3 sampleImage(sampler2D source, vec2 point) {
    return texture2D(source, vec2(point.x, 1.0 - point.y)).rgb;
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), f.x),
      f.y
    );
  }

  float edgeOf(vec2 p) {
    return min(min(p.x, p.y), min(1.0 - p.x, 1.0 - p.y));
  }

  vec2 coverPoint(vec2 p) {
    return (p * uSize - uCoverFrame.xy) / max(vec2(1.0), uCoverFrame.zw);
  }
`,Uo=`
  ${Do}
  uniform sampler2D uPaperScene;
  uniform float uSweep;
  uniform float uTime;
  varying vec2 vPoint;

  void main() {
    vec2 p = vPoint;
    if (uSweep <= 0.0) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 manuscript = texture2D(uPaperScene, vec2(p.x, 1.0 - p.y)).rgb;
    if (uSweep >= 1.0) {
      gl_FragColor = vec4(manuscript, 1.0);
    } else {
      // A diagonal breaker starts at the bottom left. Crosswind stretches
      // the foam into ragged branches along its advancing edge.
      float arc = sin(p.y * 8.5 - 0.35 + uTime * 1.9) * 0.056;
      float curl = noise(vec2(p.y * 17.0 - uTime * 1.5, uTime * 1.3)) * 0.072;
      float crossing = dot(p - 0.5, vec2(0.88, -0.55)) + 0.5 + arc + curl;
      float front = mix(-0.30, 1.37, uSweep);
      float distanceToFront = crossing - front;
      float dry = 1.0 - smoothstep(-0.062, -0.017, distanceToFront);
      float turbulence = noise(vec2(p.y * 29.0 + p.x * 7.0, distanceToFront * 72.0 - uTime * 2.0));
      float ripples = noise(vec2(p.y * 94.0 + p.x * 29.0, distanceToFront * 178.0 + turbulence * 2.0));
      float foamCell = abs(turbulence * 0.72 + ripples * 0.28 - 0.53);
      float lace = 1.0 - smoothstep(0.015, 0.117, foamCell);
      float crest = 1.0 - smoothstep(0.006, 0.043, abs(distanceToFront + (turbulence - 0.5) * 0.033));
      float mist = exp(-abs(distanceToFront + 0.015) * 20.0) * smoothstep(0.48, 0.78, turbulence);
      float tail = exp(-abs(distanceToFront + 0.044) * 25.0) * lace;
      float foam = clamp(crest * (0.29 + lace * 0.65) + tail * 0.40 + mist * 0.37, 0.0, 1.0);

      float refraction = exp(-abs(distanceToFront) * 22.0) * (0.37 + turbulence * 0.56);
      vec2 displaced = p + vec2(-0.027, 0.013) * refraction;
      vec2 cover = coverPoint(displaced);
      vec3 sea = mix(vec3(0.00335, 0.00518, 0.00605), sampleImage(uCover, cover),
        smoothstep(0.0, 0.022, edgeOf(cover)));
      vec3 wet = mix(sea * 0.54, vec3(0.17, 0.24, 0.24), mist * 0.77);
      vec3 wash = mix(wet, manuscript, dry);
      wash = mix(wash, vec3(0.84, 0.90, 0.88), foam);
      float alpha = max(dry, clamp(foam + refraction * 0.55, 0.0, 1.0));
      gl_FragColor = vec4(wash, alpha);
    }
    #include <colorspace_fragment>
  }
`,Zt=`
  varying vec2 vUv;
  varying vec2 vPhotoUv;
  varying vec3 vWorldNormal;
  varying vec3 vBookPosition;
  attribute vec2 aPhotoUv;
  uniform float uParchment;
  void main() {
    vUv = uv;
    vPhotoUv = aPhotoUv;
    vWorldNormal = normal;
    vBookPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position.z = mix(0.9999 * gl_Position.w, gl_Position.z, uParchment);
  }
`,Co=`
  float inkDensity(sampler2D source, vec2 uv) {
    return 1.0 - smoothstep(0.035, 0.89, luminance(texture2D(source, uv).rgb));
  }
`,gt=`
  ${Co}
  uniform float uParchment;
  uniform float uLight;
  uniform float uTurn;
  uniform sampler2D uBookScene;
  uniform sampler2D uBookDetail;
  uniform vec2 uDetailScale;
  varying vec3 vWorldNormal;

  vec3 bookColor(vec2 p) {
    const vec2 photoScale = vec2(${M.width/Te}, ${M.height/Te});
    vec2 uv = 0.5 + (p - 0.5) * photoScale;
    vec2 mirrored = 1.0 - abs(mod(uv, 2.0) - 1.0);
    vec4 detail = texture2D(uBookDetail, 0.5 + (mirrored - 0.5) * uDetailScale);
    return mix(texture2D(uBookScene, uv).rgb, detail.rgb, detail.a);
  }

  vec3 rakingLight(vec3 color, vec2 p) {
    if (uLight == 0.0) return color;
    vec3 n = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    vec3 l = normalize(vec3(-0.54 + 0.38 * uParchment, 0.38, 0.59));
    float shade = clamp(dot(n, l) - l.z, -0.6, 0.7);
    float shaft = exp(-7.0 * pow(p.x + p.y * 0.24 - 0.60, 2.0));
    return color * (1.0 + uLight * (0.63 * shade + shaft * 0.14));
  }

  float inkCoverage(sampler2D source, vec2 uv, vec2 feather) {
    vec2 mask = smoothstep(vec2(0.0), feather, min(uv, 1.0 - uv));
    return inkDensity(source, uv) * mask.x * mask.y;
  }
`,ro=`
  ${no}
  vec3 paperStock(vec2 photoUv) {
    if (uParchment >= 1.0) return rakingLight(bookColor(photoUv), photoUv);
    float fibre = hash(floor(photoUv * vec2(2304.0, 1536.0)));
    vec3 neutral = vec3(0.954 - 0.011 * fibre);
    if (uParchment <= 0.0) return neutral;
    return mix(neutral, rakingLight(bookColor(photoUv), photoUv), uParchment);
  }

`,ao=`
  vec3 inkOnPaper(vec3 paper, float ink) {
    vec3 pigment = mix(vec3(0.010), vec3(0.050, 0.037, 0.026), uParchment);
    return paper * mix(vec3(1.0), pigment, ink);
  }

`,io=`
  uniform sampler2D uFrontInk;

  float stormInk(vec2 printUv) {
    const vec2 origin = vec2(${he.left}, ${1-he.top-he.height});
    const vec2 extent = vec2(${he.width}, ${he.height});
    vec2 p = origin + printUv * extent;
    // For unusually tall windows use the last strip of drawn sky gradually.
    // Normal desktop and phone crops lie within these limits at native scale.
    vec2 excess = p - clamp(p, 0.015, 0.985);
    p = p - excess + excess / (1.0 + abs(excess) / 0.015);
    return 1.0 - luminance(texture2D(uFrontInk, p).rgb);
  }

  float edgeDistance(vec2 uv) {
    return min(min(uv.x, uv.y), min(1.0 - uv.x, 1.0 - uv.y));
  }
`,Ao=`
  varying vec2 vPhotoUv;
  ${gt}
  ${ro}
  ${dt}

  void main() {
    gl_FragColor = vec4(paperStock(vPhotoUv) * leafShadow(), 1.0);
  }
`,Lo=`
  uniform float uParchment;
  varying vec2 vUv;
  ${ao}
  ${io}
  void main() {
    gl_FragColor = vec4(inkOnPaper(vec3(1.0), stormInk(vUv) * (1.0 - uParchment)), 1.0);
  }
`,zo=`
  uniform sampler2D uInk;
  varying vec2 vUv;
  varying vec2 vPhotoUv;
  ${gt}
  ${dt}

  void main() {
    float ink = 0.95 * inkCoverage(uInk, vUv, vec2(0.012)) * uParchment;
    vec3 paper = rakingLight(bookColor(vPhotoUv), vPhotoUv) * leafShadow();
    gl_FragColor = vec4(paper * vec3(0.071, 0.054, 0.042), ink);
  }
`,so=`
  uniform mat4 uInkPlane;
  uniform float uParchment;
  vec3 inkPosition(vec2 uv, vec3 actual) {
    return mix((uInkPlane * vec4(uv, 0.0, 1.0)).xyz, actual, uParchment);
  }
`,Io=`
  ${so}
  attribute vec4 aLeafPhotoUv;
  attribute vec4 aLeafInkUv;
  varying vec4 vLeafPhotoUv;
  varying vec4 vLeafInkUv;
  varying vec3 vWorldNormal;
  varying vec2 vLeafUv;

  void main() {
    vLeafPhotoUv = aLeafPhotoUv;
    vLeafInkUv = aLeafInkUv;
    vWorldNormal = normal;
    vLeafUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(inkPosition(aLeafInkUv.xy, position), 1.0);
  }
`,Bo=`
  uniform sampler2D uBackInk;
  varying vec4 vLeafPhotoUv;
  varying vec4 vLeafInkUv;
  varying vec2 vLeafUv;
  ${gt}
  ${ro}
  ${ao}
  ${io}

  void main() {
    bool front = uTurn <= 0.0 || (uTurn < 1.0 && gl_FrontFacing);
    float ink;
    if (front) {
      vec2 uv = vLeafInkUv.xy;
      float edge = edgeDistance(uv);
      float printed = smoothstep(0.0, 0.017, edge);
      ink = stormInk(uv) * mix(1.0, printed, uParchment);
    } else {
      ink = 0.95 * inkCoverage(uBackInk, vLeafInkUv.zw, vec2(0.012));
    }
    vec3 paper = paperStock(front ? vLeafPhotoUv.xy : vLeafPhotoUv.zw);
    vec3 normal = normalize(vWorldNormal) * (front ? 1.0 : -1.0);
    float lift = sin(3.14159 * uTurn);
    float light = max(0.0, dot(normal, normalize(vec3(-0.45, 0.28, 1.0))));
    float crease = 1.0 - smoothstep(0.0, 0.24, vLeafUv.x);
    float warmth = 1.0 + lift * (light * 0.24 - 0.20 - 0.20 * crease);
    gl_FragColor = vec4(inkOnPaper(paper, ink) * warmth, 1.0);
  }
`;function b(o,n,a){return o+(n-o)*a}function A(o,n,a){let i=Math.min(1,Math.max(0,(a-o)/(n-o)));return i*i*(3-2*i)}function ge(o,n){let a=Math.min(1,Math.max(0,(n-143)/700)),i=720+126*a,u=202+46*a,c=1258+203*a,d=o<i,p=Math.max(0,Math.min(1,Math.abs(o-i)/(d?i-u:c-i))),f=d?144-24*p:146-91*p,m=d?831-39*p:830-131*p,h=A(58,124,o)*(1-A(1458,1510,o))*A(68,133,n)*(1-A(833,947,n)),v=A(u-17,u+23,o)*(1-A(c-25,c+13,o))*A(f-13,f+28,n)*(1-A(m-28,m+26,n)),x=.037*Math.exp(-Math.pow((o-i)/56,2)),s=.037*Math.sin(p*Math.PI*.96)+.006*Math.sin(a*Math.PI);return-.024+h*.025+v*(.039+s-x)}function K(o,n,a=ge(o,n)){let i=(1-a/Ie)/M.height;return[(o-M.width/2)*i,(M.height/2-n)*i,a]}function J(o,n,a){return[b(b(o[0][0],o[1][0],n),b(o[2][0],o[3][0],n),a),b(b(o[0][1],o[1][1],n),b(o[2][1],o[3][1],n),a)]}function _o(){let a=new Le(1,1,102,76),i=a.attributes.position,u=a.attributes.uv,c=M.height*54;function d(p,f,m){let h=Math.round(p*(f+2))-1;return h<0?-c:h>f?m+c:m*h/f}for(let p=0;p<i.count;p++){let f=d(u.getX(p),100,M.width),m=d(1-u.getY(p),74,M.height);i.setXYZ(p,...K(f,m)),u.setXY(p,f/M.width,1-m/M.height)}return a.setAttribute("aPhotoUv",u),a.computeVertexNormals(),a}function Ro(o){let n=new Le(1,1,40,47),a=n.attributes.position,i=n.attributes.uv,u=i.clone();for(let c=0;c<a.count;c++){let d=i.getX(c),p=1-i.getY(c),[f,m]=J(o,d,p);a.setXYZ(c,...K(f,m,ge(f,m)+.0058)),u.setXY(c,f/M.width,1-m/M.height)}return n.setAttribute("aPhotoUv",u),n.computeVertexNormals(),n}function Jt(o,n,a){let[[i,u],[c,d],[p,f],[m,h]]=o,v=m-p-c+i,x=h-f-d+u,s=.5,l=.5;for(let k=0;k<4;k++){let D=c-i+l*v,U=d-u+l*x,g=p-i+s*v,P=f-u+s*x,R=n-(i+s*D+l*(p-i)),C=a-(u+s*U+l*(f-u)),L=D*P-U*g;s+=(P*R-g*C)/L,l+=(D*C-U*R)/L}return[s,1-l]}var Je=.01;function Eo(){let o=new Le(1,1,34,30),n=o.attributes.uv,a=[733,151],i=[833,807],u=[a,[1237,75],i,[1408,702]],c=[[211,130],a,[243,782],i],d=new Float32Array(n.count*3),p=new Float32Array(n.count*3),f=new Float32Array(n.count),m=new G(new Float32Array(n.count*4),4),h=new G(new Float32Array(n.count*4),4);for(let v=0;v<n.count;v++){let x=n.getX(v),s=1-n.getY(v),[l,k]=J(u,x,s),[D,U]=J(c,1-x,s),[g,P]=J(u,0,s),R=Math.sin(Math.PI*x)*(b(14,6,s)+2*Math.cos(16*x)),C=k-R,L=U-R,V=(Q,q)=>K(Q,q,ge(Q,q)+Je);d.set(V(l,C),3*v),p.set(V(D,L),3*v),[f[v]]=V(g,P),m.setXYZW(v,l/M.width,1-C/M.height,D/M.width,1-L/M.height),h.setXYZW(v,...Jt(Ue,l,C),...Jt(De,D,L))}return o.setAttribute("aLeafPhotoUv",m),o.setAttribute("aLeafInkUv",h),{geometry:o,front:d,back:p,bindingX:f}}function Vo(){let o=(u,c)=>{let[d,p]=J(Ue,u,1-c);return new z(...K(d,p,ge(d,p)+Je))},n=o(.5,.5),a=o(.78,.5).sub(o(.22,.5)).divideScalar(.56),i=o(.5,.77).sub(o(.5,.23)).divideScalar(.54);return a.addScaledVector(Be,-a.dot(Be)),i.addScaledVector(Be,-i.dot(Be)),new vt().makeBasis(a,i,new z(0,0,1)).setPosition(n.addScaledVector(a,-.5).addScaledVector(i,-.5))}function Ho(o,n){let{widthSegments:a,heightSegments:i}=o.geometry.parameters,u=a+1,c=[];for(let l=0;l<a;l++)c.push(l);for(let l=0;l<i;l++)c.push(l*u+a);for(let l=a;l>0;l--)c.push(i*u+l);for(let l=i;l>0;l--)c.push(l*u);let d=[],p=[],f=[],m=o.geometry.attributes.aLeafInkUv,h=new z,v=new z,x=[1,1.12,1.3,1.52,1.78,2.1,2.5,3.5,6,13];for(let[l,k]of x.entries()){let D=1-A(1,2.5,k);for(let[U,g]of c.entries()){let P=m.getX(g)-.5,R=m.getY(g)-.5;if(h.set(.5+P,.5+R,0).applyMatrix4(n),v.fromArray(o.front,3*g).sub(h),h.set(.5+P*k,.5+R*k,0).applyMatrix4(n).addScaledVector(v,D),d.push(h.x,h.y,h.z),p.push(.5+P*k,.5+R*k),l){let C=(l-1)*c.length+U,L=(l-1)*c.length+(U+1)%c.length,V=C+c.length,Q=L+c.length;f.push(C,L,V,L,Q,V)}}}let s=new Ye;return s.setAttribute("position",new G(d,3)),s.setAttribute("uv",new G(p,2)),s.setIndex(f),s}function Kt(o,n){let{geometry:a,front:i,back:u,bindingX:c}=o,d=a.attributes.uv,p=a.attributes.position,f=Math.PI*n,m=Math.sin(f),h=(1-Math.cos(f))*.5;for(let v=0;v<p.count;v++){let x=d.getX(v),s=d.getY(v),l=v*3,k=f+m*(.47*x-.15+.27*(s-.5)),D=b(i[l]-c[v],c[v]-u[l],h);p.setXYZ(v,c[v]+D*Math.cos(k),b(i[l+1],u[l+1],h)+m*x*(.043*s-.018),b(i[l+2],u[l+2],h)+D*Math.sin(k)*.88)}p.needsUpdate=!0,a.computeVertexNormals()}var ht=[.53,.54],[Qt,eo]=J(Ue,...ht),Ne=new z(...K(Qt,eo,ge(Qt,eo)+Je)),to=[Ce.u,Ce.v].map(([o,n,a])=>o*ht[0]+n*ht[1]+a),Ge=new z(...K(669,447)),oo=Vt.uv.map(([o,n])=>{let[a,i]=J(De,o,n);return new z(...K(a,i,ge(a,i)+Je))}),[Wo,jo]=J(De,.47923,.46442),Ze=new z(...K(Wo,jo));function Ko({canvas:o,coverImage:n,leftImage:a,rightImage:i,guangdongImage:u,portfolioImage:c,bookImage:d,bookDetail:p,reducedMotion:f=!1,coverLayout:m,onMapProgress:h,onFilmProgress:v}){let x=o.getContext("webgl2",{alpha:!0,antialias:!1,depth:!0,premultipliedAlpha:!1,powerPreference:"default"});if(!x)throw new Error("WebGL 2 is unavailable.");let s=new qt({canvas:o,context:x,alpha:!0,premultipliedAlpha:!1}),l=Math.min(s.capabilities.maxTextureSize,x.getParameter(x.MAX_RENDERBUFFER_SIZE));s.setClearColor(0,0),s.debug.onShaderError=()=>{throw new Error("Manuscript transition shader could not compile.")};let k=new oe,D=new qe,U=new oe,g=new Oe(38,1,.035,72),P=g.clone(),R=s.extensions.has("EXT_color_buffer_float")||s.extensions.has("EXT_color_buffer_half_float"),C=new Xe(1,1,R?{type:Wt}:{}),L=Ot(),V=[n,d,p,a,i,u,c].map(e=>{let t=new $t(e);return t.colorSpace=jt,t.needsUpdate=!0,t}),[Q,q,Ke,yt,Qe,wt,xt]=V,co=Math.max(1,Math.min(4,s.capabilities.getMaxAnisotropy()));q.anisotropy=Ke.anisotropy=co,q.wrapS=ft,q.wrapT=ft;let ne={uCover:{value:Q},uPaperScene:{value:C.texture},uSize:{value:new H(1,1)},uCoverFrame:{value:new Xt(0,0,1,1)},uSweep:{value:0},uTime:{value:0}},_e=new Z(new Le(2,2),new W({uniforms:ne,vertexShader:To,fragmentShader:Uo,depthTest:!1,depthWrite:!1,toneMapped:!1}));_e.frustumCulled=!1,k.add(_e);let ye=Eo(),O=Gt(ye.geometry),I={uBookScene:{value:q},uBookDetail:{value:Ke},uDetailScale:{value:new H(1,1)},uLeafHeight:{value:O.target.texture},uParchment:{value:0},uLight:{value:0},uTurn:{value:0}},Re={...I,uInkPlane:{value:Vo()},uFrontInk:{value:Qe}},et=new Z(_o(),new W({uniforms:I,vertexShader:Zt,fragmentShader:Ao,toneMapped:!1}));U.add(et);function Pt(e,t){let r=new Z(Ro(e),new W({uniforms:{...I,uInk:{value:t}},vertexShader:Zt,fragmentShader:zo,transparent:!0,depthTest:!0,depthWrite:!1,toneMapped:!1}));return r.frustumCulled=!1,U.add(r),r}let tt=Pt(De,yt),ot=Pt(Ue,xt),we=new Z(ye.geometry,new W({uniforms:{...Re,uBackInk:{value:Qe}},vertexShader:Io,fragmentShader:Bo,side:Ae,toneMapped:!1}));Kt(ye,0),we.frustumCulled=!1,U.add(we);let re=new Z(Ho(ye,Re.uInkPlane.value),new W({uniforms:Re,vertexShader:`${so}
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(inkPosition(uv, position), 1.0);
      }`,fragmentShader:Lo,blending:Ht,transparent:!0,premultipliedAlpha:!0,depthTest:!1,depthWrite:!1,side:Ae,forceSinglePass:!0,toneMapped:!1}));re.renderOrder=4,re.frustumCulled=!1,U.add(re);let S=0,ae=0,B=0,ie,xe=g.clone(),lo=new z,kt={width:1,height:1},se=0,F,j=!1,$=!1,Ee=!1,bt=!1,nt=new z,ce=new H,ee=new H,rt=new H,le=new z,at=new H,Pe=new H,St=new mt,Mt=new vt,ke=!1,T=0,te=!0,ue=!1,Ve=0;function it(e){I.uTurn.value!==e&&(I.uTurn.value=e,e>0&&(we.material.uniforms.uBackInk.value=wt),Kt(ye,e))}function Ft(e,t){let r=ne.uSize.value,y=Rt(e,t,l);return(r.x!==e||r.y!==t||s.getPixelRatio()!==y)&&(s.setDrawingBufferSize(e,t,y),r.set(e,t),s.getDrawingBufferSize(rt),C.setSize(rt.x,rt.y),ke=!1),y}function He(){if(j||$||x.isContextLost())throw new Error("Manuscript renderer is unavailable.")}function uo(){let e=o.parentElement;Ft(Math.max(1,e.clientWidth),Math.max(1,e.clientHeight));let t=s.getRenderTarget();try{s.setRenderTarget(null);let r=s.compileAsync(k,D),y=L.prepare(s);s.setRenderTarget(C);let w=s.compileAsync(U,g);return s.setRenderTarget(O.target),Promise.all([r,y,w,s.compileAsync(O.scene,O.camera)])}finally{s.setRenderTarget(t)}}async function Tt(e){He();let t=e.image,r=t.src,y=e.version;try{await t.decode()}catch(Y){if(t.src===r)throw Y;await t.decode()}He();let w;if(typeof createImageBitmap=="function")try{w=await createImageBitmap(t,{imageOrientation:"flipY",premultiplyAlpha:"none",colorSpaceConversion:"none"})}catch{}try{if(e.version!==y)return;w&&(e.image=w,e.flipY=!1),He(),s.initTexture(e)}finally{e.image=t,e.flipY=!0,w?.close()}}function po(e,t,r,y){let w=ne.uCoverFrame.value;if(at.x===e&&at.y===t&&w.x===r.x&&w.y===r.y&&w.z===r.width&&w.w===r.height)return;at.set(e,t),ke=!1,w.set(r.x,r.y,r.width,r.height);let Y=Ie*y,N=.55*Y/r.height;P.aspect=e/t,P.fov=2*Math.atan(t/(2*Y))*180/Math.PI,P.position.copy(Ne).addScaledVector(Be,N),P.lookAt(Ne),Pe.set(1-2*(r.x+r.width*to[0])/e,2*(r.y+r.height*to[1])/t-1),P.updateProjectionMatrix(),P.projectionMatrix.elements[8]+=Pe.x,P.projectionMatrix.elements[9]+=Pe.y,P.updateMatrixWorld();let je=[[.76,.16],[.23,.66],[.8,.79]],$e=[],fe=[];for(let[Se,_]of je){le.set(Se,1-_,0).applyMatrix4(Re.uInkPlane.value).project(P),fe.push(le.x,le.y,1);let[E,Me]=[Ce.u,Ce.v].map(([me,Fe,ct])=>me*Se+Fe*_+ct);$e.push(2*(r.x+r.width*E)/e-1,1-2*(r.y+r.height*Me)/t,1)}St.fromArray($e).multiply(new mt().fromArray(fe).invert())}function Dt(e,t,r,y){return e.map(w=>(le.copy(w).project(t),[(le.x+1)*r/2,(1-le.y)*y/2]))}function Ut(e,t){let r=ut(e,t).height,y=Math.max(.27,Ie*r*.54/Math.max(t*1.02,e*.75)),w=Dt(oo,g,e,t);xe.copy(g),ie={width:e,height:t,start:g.position.clone(),focus:nt.clone(),end:new z(Ze.x,Ze.y,Ze.z+y),inverse:new DOMMatrix(pt(kt,w)).inverse()}}function Ct(){let{width:e,height:t,start:r,end:y,focus:w,inverse:Y}=ie;xe.position.lerpVectors(r,y,B),xe.lookAt(lo.lerpVectors(w,Ze,B)),xe.updateMatrixWorld();let N=Dt(oo,xe,e,t);o.style.transform=B?new DOMMatrix(pt(kt,N)).multiply(Y).toString():"",F?.type==="map"&&h?.(B,N)}function X(){if(!Ee||j||$)return;let e=o.clientWidth,t=o.clientHeight;if(!e||!t)return;let r=F?.type==="map"||B>0;if(r&&!ue&&ie?.width===e&&ie.height===t){Ct();return}ie=void 0,o.style.removeProperty("transform");let y=e/t,w=Ft(e,t),Y=n.naturalWidth/n.naturalHeight,N=Math.max(e,t*Y),je=N/Y,$e=m?.()??{x:(e-N)*.67,y:(t-je)*.5,width:N,height:je},fe=e<=t,{height:Se}=ut(e,t);po(e,t,$e,Se);let _=A(1.67,2.75,S),E=A(2.63,4.27,S),Me=4*E*(1-E),me=P.position,Fe=Math.min((me.z-Ne.z)*.8,Ie*Se*.51/e),ct=b(me.x,Ge.x-.17*Fe,_),fo=b(me.y,Ge.y-.53*Fe,_),mo=b(me.z,Ge.z+.83*Fe,_),ve=I.uTurn.value,Bt=ve>0&&ve<1,vo=Bt?Math.sin(Math.PI*ve):0;if(nt.lerpVectors(Ne,Ge,_).multiplyScalar(1-E),g.position.set(ct*(1-E)-Me*(fe?.22:.35)+ee.x*.14*E,fo*(1-E)-Me*(fe?.32:.46)+ee.y*.1*E,b(mo,Ie,E)+vo*(fe?.09:.39)),g.lookAt(nt),g.aspect=y,g.fov=P.fov,g.updateProjectionMatrix(),g.projectionMatrix.elements[8]+=Pe.x*(1-_),g.projectionMatrix.elements[9]+=Pe.y*(1-_),_<1){let[ho,go,,yo,wo,,xo,Po]=St.elements,de=1-_;Mt.set(b(1,ho,de),yo*de,0,xo*de,go*de,b(1,wo,de),0,Po*de,0,0,1,0,0,0,0,1),g.projectionMatrix.premultiply(Mt)}g.projectionMatrixInverse.copy(g.projectionMatrix).invert(),g.updateMatrixWorld(),I.uParchment.value=A(1.66,2.35,S),I.uLight.value=.58*_*(1-E)+.4*Me,re.visible=ve===0&&I.uParchment.value<1,tt.visible=I.uParchment.value>0&&ve<1,ot.visible=ve>0,ne.uTime.value=S,ne.uSweep.value=A(0,So,S);let _t=I.uParchment.value===0;(!_t||!ke)&&(Bt&&(s.setRenderTarget(O.target),s.render(O.scene,O.camera)),s.setRenderTarget(C),s.render(U,g),s.setRenderTarget(null),ke=_t),s.render(k,D),ue=!1,L.render(s,{width:e,height:t,pixelRatio:w,time:S,sweep:ne.uSweep.value}),r&&(Ut(e,t),Ct())}function pe(e){cancelAnimationFrame(se),se=0;let t=F;F=void 0,e?t?.reject(e):t?.resolve()}function We(e){let t=F;if(!t)return;t.started===void 0&&(t.started=e);let r=Math.min(1,(e-t.started)/t.duration),y=S;t.type==="turn"?(it(b(t.from,t.to,A(0,1,r))),r>=1&&(ae=t.to)):t.type==="map"?B=b(t.from,t.to,A(0,1,r)):S=b(t.from,t.to,r);try{X(),t.type==="film"&&v?.(y,S)}catch(w){pe(w);return}r>=1?pe():se=requestAnimationFrame(We)}function At(e){e.preventDefault(),$=!0,pe(new Error("Manuscript WebGL context was lost."))}function st(){T=0,!(!te||j||$||F||B>0||f||S!==ze)&&(ee.lerp(ce,.19),ee.distanceToSquared(ce)<4e-5?ee.copy(ce):T=requestAnimationFrame(st),X())}function Lt(e){if(!te||e.pointerType!=="mouse"||S!==ze||F||B>0||f)return;let t=o.getBoundingClientRect(),r=(e.clientX-t.left)/t.width,y=(e.clientY-t.top)/t.height;if(r<=0||r>=1||y<=0||y>=1){be();return}ce.set((r-.5)*2,(.5-y)*2),T||(T=requestAnimationFrame(st))}function be(){ce.set(0,0),te&&!T&&ee.lengthSq()>0&&(T=requestAnimationFrame(st))}let zt=new ResizeObserver(()=>{if(!te&&!F){ue=!0;return}try{X()}catch(e){pe(e)}});zt.observe(o),o.addEventListener("webglcontextlost",At),window.addEventListener("pointermove",Lt,{passive:!0}),window.addEventListener("blur",be),document.addEventListener("pointerleave",be,{passive:!0});function It(){!te||!Ee||!ue||F||Ve||(Ve=requestAnimationFrame(()=>{Ve=0,te&&ue&&!F&&X()}))}return{setInteractive(e){te=e,!e&&T&&(cancelAnimationFrame(T),T=0),e&&It()},refreshArtwork(e){if(!(j||$)){for(let t of V)e.includes(t.image)&&(t.dispose(),t.needsUpdate=!0,ue=!0,ke=!1);It()}},async prepareOpening(e){if(Ee)return;let[,,t]=await Promise.all([uo(),Promise.all([Q,q,Ke,yt,Qe].map(Tt)),e]);if(He(),!t)throw new Error("The manuscript images could not be decoded.");I.uDetailScale.value.set(Te/lt.width,Te/lt.height),Ee=!0},async prepareFacingPages(){bt||(await Promise.all([wt,xt].map(Tt)),bt=!0)},zoomMap(e,t=!0){if(j||$||F||S!==ze||ae!==1)return Promise.reject(new Error("The atlas is unavailable for a camera transition."));let r=Number(e);return r===B?Promise.resolve():(cancelAnimationFrame(T),T=0,ie||Ut(o.clientWidth,o.clientHeight),!t||f?(B=r,X(),h?.(B),Promise.resolve()):new Promise((y,w)=>{F={type:"map",from:B,to:r,duration:e?Et.cameraDuration:Fo,resolve:y,reject:w},se=requestAnimationFrame(We)}))},setSpread(e){j||$||F||(ae=e,it(e),X())},turn(e){return j||$||S!==ze||F?Promise.reject(new Error("The manuscript is unavailable for turning.")):e===ae?Promise.resolve():f?(ae=e,it(e),X(),Promise.resolve()):(cancelAnimationFrame(T),T=0,new Promise((t,r)=>{F={type:"turn",from:ae,to:e,duration:Mo,resolve:t,reject:r},se=requestAnimationFrame(We)}))},play(e){if(j||$)return Promise.reject(new Error("Manuscript renderer is unavailable."));let t=e==="reverse"?0:ze;return pe(),cancelAnimationFrame(T),T=0,ce.set(0,0),e!=="reverse"&&ee.set(0,0),f||t===S?(S=t,X(),Promise.resolve()):(X(),new Promise((r,y)=>{let w=e==="reverse"?760:1e3;F={type:"film",from:S,to:t,duration:Math.abs(t-S)*w,resolve:r,reject:y},se=requestAnimationFrame(We)}))},destroy(){o.style.removeProperty("transform"),j=!0,cancelAnimationFrame(Ve),pe(new Error("Manuscript renderer was disposed.")),cancelAnimationFrame(T),zt.disconnect(),o.removeEventListener("webglcontextlost",At),window.removeEventListener("pointermove",Lt),window.removeEventListener("blur",be),document.removeEventListener("pointerleave",be),V.forEach(e=>e.dispose()),_e.geometry.dispose(),_e.material.dispose(),et.geometry.dispose(),et.material.dispose(),tt.geometry.dispose(),tt.material.dispose(),ot.geometry.dispose(),ot.material.dispose(),re.geometry.dispose(),re.material.dispose(),we.geometry.dispose(),we.material.dispose(),O.dispose(),C.dispose(),L.dispose(),s.dispose()}}}export{Ko as createManuscript};
