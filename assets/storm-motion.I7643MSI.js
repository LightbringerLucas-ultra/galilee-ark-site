import{b as O}from"./chunk.276HBGQW.js";import{e as U,f as g,i as _,j as M,m as I,n as N,p as V,q as H,s as X,t as W,u as Y,w as $,x as j}from"./chunk.RJUM2Q2U.js";var Z=`
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,ee=`
  uniform sampler2D uArt;
  uniform vec2 uViewport;
  uniform vec4 uArtwork;
  uniform vec4 uShip;
  uniform vec2 uWaterline;
  uniform vec2 uPointer;
  uniform float uTime;
  uniform float uStorm;
  varying vec2 vUv;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float fogNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), f.x),
      f.y
    );
  }

  ${O}

  void main() {
    vec2 pixel = vec2(vUv.x, 1.0 - vUv.y) * uViewport;
    vec2 source = (pixel - uArtwork.xy) / uArtwork.zw;
    if (any(lessThan(source, vec2(0.0))) || any(greaterThan(source, vec2(1.0)))) discard;

    vec3 colour;
    if (uStorm > 0.0) {
      float aspect = uArtwork.z / uArtwork.w;
      vec2 scene = source * vec2(aspect, 1.0);
      vec2 ship = (source - uShip.xy) / (uShip.zw - uShip.xy);
      float protectedArea = shipMask(ship);
      float foreground = smoothstep(uWaterline.x, uWaterline.y, source.y);
      vec2 bow = (ship - vec2(0.12, 0.77)) / vec2(0.27, 0.26);
      float bowSpray = (1.0 - smoothstep(0.35, 1.0, length(bow))) * 0.55;
      float water = max(foreground, bowSpray) * (1.0 - protectedArea);

      vec2 tide = vec2(0.0);
      float glimmer = 0.0;
      if (water > 0.0) {
        float swell = sin(dot(scene, vec2(13.5, -26.0)) + uTime * 1.50);
        float crosswave = sin(dot(scene, vec2(-24.0, -37.0)) + uTime * 2.35 + 0.65 * swell);
        float ripple = sin(dot(scene, vec2(36.0, -71.0)) + uTime * 3.40 + 0.50 * crosswave);
        tide = vec2(0.013 * swell + 0.004 * crosswave,
                    0.011 * swell + 0.005 * crosswave + 0.0018 * ripple);
        glimmer = (0.071 * swell + 0.057 * crosswave + 0.021 * ripple) * water;
      }
      float cloudDrift = sin(dot(scene, vec2(3.8, -5.2)) - uTime * 0.42);
      vec2 cloud = vec2(0.0026, 0.0013) * cloudDrift;
      vec2 parallax = uPointer * mix(0.0034, 0.010, water);
      vec2 edge = min(source, 1.0 - source);
      float feather = smoothstep(0.0, 0.020, min(edge.x, edge.y));
      vec2 motion = tide * water + (cloud + parallax) * (1.0 - protectedArea * 0.84);
      vec2 samplePoint = source + motion / vec2(aspect, 1.0) * feather * uStorm;
      colour = texture2D(uArt, vec2(samplePoint.x, 1.0 - samplePoint.y)).rgb;

      float surf = water * (1.0 - smoothstep(0.88, 0.99, source.y));
      float hazeEnvelope = surf * smoothstep(0.61, 0.77, source.y) + bowSpray * 0.22;
      colour *= 1.0 + glimmer * uStorm;
      if (hazeEnvelope > 0.0) {
        vec2 hazePosition = scene * vec2(8.5, 23.0) + uTime * vec2(1.05, -0.33);
        float fog = 0.68 * fogNoise(hazePosition) + 0.32 * fogNoise(hazePosition * 2.07);
        float haze = smoothstep(0.50, 0.84, fog) * hazeEnvelope * 0.085 * uStorm;
        colour = mix(colour, vec3(0.29, 0.37, 0.41), haze);
      }
    } else {
      colour = texture2D(uArt, vec2(source.x, 1.0 - source.y)).rgb;
    }

    gl_FragColor = vec4(colour, 1.0);
    #include <colorspace_fragment>
  }
`,te=`
  attribute vec4 aSeed;
  uniform vec2 uViewport;
  uniform vec2 uPointer;
  uniform float uTime;
  uniform float uStorm;
  varying vec2 vCapsule;
  varying float vOpacity;

  void main() {
    float depth = aSeed.z * aSeed.z;
    float scale = clamp(uViewport.y / 870.0, 0.73, 1.35);
    vec2 fall = normalize(vec2(-0.35 - 0.09 * aSeed.w, 1.0));
    vec2 side = vec2(fall.y, -fall.x);
    float speed = mix(225.0, 720.0, depth) * scale;
    float halfLength = mix(3.2, 19.0, depth) * scale * (0.65 + 0.65 * aSeed.w);
    float halfWidth = mix(0.65, 1.25, depth);
    // Move raindrops in screen space, wrapping beyond the visible edge.
    vec2 gutter = vec2(68.0);
    vec2 area = uViewport + 2.0 * gutter;
    vec2 center = fract(aSeed.xy + fall * speed * uTime / area) * area - gutter;
    center -= uPointer * (0.75 + 3.25 * depth);
    vec2 pixel = center + side * (position.x * halfWidth) + fall * (position.y * halfLength);

    vCapsule = position.xy;
    vOpacity = mix(0.09, 0.32, depth) * (0.35 + 0.65 * aSeed.w) * uStorm;
    vec2 destination = pixel / uViewport;
    gl_Position = vec4(destination * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  }
`,oe=`
  varying vec2 vCapsule;
  varying float vOpacity;

  void main() {
    float along = smoothstep(-1.0, 0.5, vCapsule.y) * (1.0 - smoothstep(0.5, 1.0, vCapsule.y));
    float width = 1.0 - smoothstep(0.06, 1.0, abs(vCapsule.x));
    gl_FragColor = vec4(vec3(0.53, 0.63, 0.65), along * width * vOpacity);
    #include <colorspace_fragment>
  }
`,J=610;function re(){let e=new $;e.setAttribute("position",new N([-1,-1,0,-1,1,0,1,-1,0,-1,1,0,1,1,0,1,-1,0],3));let u=new Float32Array(J*4),v=8733;for(let n=0;n<u.length;n+=1)v=Math.imul(v,1664525)+1013904223>>>0,u[n]=v/4294967296;return e.setAttribute("aSeed",new H(u,4)),e}function ae(e,u,v){let n=e.getContext("webgl2",{alpha:!0,depth:!1,antialias:!1,powerPreference:"default"});if(!n)throw new Error("WebGL 2 is unavailable.");let f=new j({canvas:e,context:n,alpha:!0});f.setClearColor(0,0);let P=new I,K=new Y,d={value:new g(1,1)},C={value:new g},x={value:0},L={value:0},y=new _(u);y.colorSpace=U,y.needsUpdate=!0;let k={value:new M(0,0,1,1)},a=new V(new X(2,2),new W({uniforms:{uArt:{value:y},uViewport:d,uArtwork:k,uShip:{value:new M(.47,.12,.83,.92)},uWaterline:{value:new g(.68,.84)},uPointer:C,uTime:x,uStorm:L},vertexShader:Z,fragmentShader:ee,depthTest:!1,depthWrite:!1,toneMapped:!1}));a.frustumCulled=!1,P.add(a);let i=new V(re(),new W({uniforms:{uViewport:d,uPointer:C,uTime:x,uStorm:L},vertexShader:te,fragmentShader:oe,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1}));i.frustumCulled=!1,i.visible=!1,P.add(i);let z=new g,m=!1,S=!0,p=!1,h=!1,s=0,b=null;function E(){!h&&!p&&!document.hidden&&S&&f.render(P,K)}function q(t){if(s=0,!m||h||p||document.hidden||!S)return;let o=b===null?.016:Math.min((t-b)/1e3,.07);b=t,x.value+=o,L.value=Math.min(1,x.value*1.6),C.value.lerp(z,1-Math.exp(-o*4.8)),i.visible=!0,E(),s=requestAnimationFrame(q)}function w(){m&&!h&&!p&&!document.hidden&&S?s||(s=requestAnimationFrame(q)):(cancelAnimationFrame(s),s=0,b=null)}function Q(t){m=t,m||l(),w()}function A(){if(h)return;let t=e.clientWidth,o=e.clientHeight,r=v();if(!t||!o||!r.width||!r.height)return;let c=Math.min(window.devicePixelRatio||1,1.6,Math.sqrt(21e5/(t*o)));(d.value.x!==t||d.value.y!==o||f.getPixelRatio()!==c)&&f.setDrawingBufferSize(t,o,c),d.value.set(t,o),k.value.set(r.x,r.y,r.width,r.height),r.ship&&a.material.uniforms.uShip.value.fromArray(r.ship),r.waterline&&a.material.uniforms.uWaterline.value.fromArray(r.waterline),i.geometry.instanceCount=Math.min(J,Math.round(65+t*o/2900)),E()}function l(){z.set(0,0)}function F(t){if(!m||t.pointerType!=="mouse")return;let o=e.getBoundingClientRect();if(!o.width||!o.height)return;let r=(t.clientX-o.left)/o.width,c=(t.clientY-o.top)/o.height;r<0||r>1||c<0||c>1?l():z.set((r-.5)*2,(c-.5)*2)}function R(){p=!0,e.dataset.stormContextLost="",w()}function D(){p=!1,delete e.dataset.stormContextLost,A(),w()}function T(){E(),w()}e.addEventListener("webglcontextlost",R),e.addEventListener("webglcontextrestored",D),window.addEventListener("pointermove",F,{passive:!0}),window.addEventListener("blur",l),document.addEventListener("pointerleave",l),document.addEventListener("visibilitychange",T);let G=new ResizeObserver(A);G.observe(e);let B=new IntersectionObserver(([t])=>{S=t.isIntersecting,T()});return B.observe(e),A(),{setPlaying:Q,resize:A,destroy(){h=!0,w(),G.disconnect(),B.disconnect(),e.removeEventListener("webglcontextlost",R),e.removeEventListener("webglcontextrestored",D),window.removeEventListener("pointermove",F),window.removeEventListener("blur",l),document.removeEventListener("pointerleave",l),document.removeEventListener("visibilitychange",T),y.dispose(),a.geometry.dispose(),a.material.dispose(),i.geometry.dispose(),i.material.dispose(),f.dispose()}}}export{ae as createStorm};
