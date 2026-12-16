// Coordinates follow the original 1800 × 1201 photograph, normalized from a 900 × 600 preview.
const crests = [
  [
    0, 426, 30, 410, 50, 390, 70, 382, 89, 371, 113, 345, 126, 346, 140, 361,
    157, 370, 180, 375, 213, 363, 248, 344, 273, 340, 309, 332, 346, 338, 357,
    329, 374, 322, 405, 301, 438, 288, 466, 311, 479, 337, 509, 352, 528, 351,
    565, 332, 599, 316, 609, 320, 625, 341, 660, 355, 722, 378, 771, 386, 781,
    356, 788, 366, 815, 351, 819, 340, 842, 318, 868, 286, 900, 260,
  ],
  [
    0, 460, 58, 420, 110, 399, 165, 386, 233, 374, 310, 363, 371, 373, 424, 395,
    470, 376, 514, 357, 565, 331, 600, 317, 627, 372, 680, 385, 725, 395, 785,
    391, 853, 310, 900, 287,
  ],
  [
    0, 470, 79, 457, 150, 437, 215, 417, 280, 404, 321, 386, 355, 398, 386, 396,
    411, 369, 450, 407, 512, 448, 551, 461, 597, 447, 660, 427, 712, 418, 762,
    400, 810, 414, 858, 406, 900, 384,
  ],
];
function profile() {
  const data = new Uint8Array(1024 * 4);
  crests.forEach((line, c) => {
    let j = 0;
    for (let i = 0; i < 1024; i++) {
      const x = (i * 900) / 1023;
      while (x > line[j + 2]) j += 2;
      const y =
        line[j + 1] +
        ((line[j + 3] - line[j + 1]) * (x - line[j])) / (line[j + 2] - line[j]);
      data[i * 4 + c] = Math.round(((y - 240) * 255) / 260);
    }
  });
  return data;
}
const vs = `#version 300 es
out vec2 coord;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 coord=vec2(p.x,1.-p.y);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const fs = `#version 300 es
precision highp float;
in vec2 coord;
out vec4 color;
uniform sampler2D photo,lines,weather;
uniform vec2 camera;
uniform float elapsed,aspect,daylight,dawn,dusk;
float lum(vec2 p){return dot(texture(photo,p).rgb,vec3(.28,.58,.14));}
vec3 ridges(float x){return (texture(lines,vec2(x,.5)).rgb*260.+240.)/600.;}
float field(vec2 uv){
 vec2 p=uv*vec2(.019,.043);
 float a=texture(weather,p).r*.52;
 a+=texture(weather,p*2.07).g*.27;
 a+=texture(weather,p*4.13).b*.14;
 return a+texture(weather,p*8.29).a*.07;
}
float glow(float distanceToLight,float radius){
 float t=distanceToLight/radius;
 return 1./(1.+t*t);
}
void main(){
 float t=elapsed;
 float warmth=dawn+dusk;
 float night=1.-smoothstep(.015,.58,daylight);
 // The virtual camera moves along three axes. Near trees travel farther than the snowline.
 vec2 crop=min(vec2(1.),vec2(aspect/1.499,1.499/aspect));
 float zoom=.94+.013*cos(t*.078);
 vec2 q=(coord-.5)*crop*zoom+vec2(.5,.521);
 q.x+=.055*(1.-crop.x);
 vec3 h=ridges(q.x);
 float middle=smoothstep(h.g-.045,h.g+.06,q.y);
 float trees=smoothstep(h.b-.052,h.b+.07,q.y);
 vec2 p=q+camera*(.36+.23*middle+.55*trees);
 h=ridges(p.x);
 float y=p.y;
 float light=lum(p);
 float sky=1.-smoothstep(h.r-.005,h.r+.005,y);
 // Recover fine silhouettes at the traced boundary.
 sky=mix(sky,smoothstep(.32,.49,light),1.-smoothstep(.003,.015,abs(y-h.r)));
 float forest=smoothstep(h.b-.026,h.b+.033,y+.012*(.18-light));
 vec2 skyUV=p+(.21*camera+vec2(.013*sin(.019*t),.002*cos(.021*t)))*smoothstep(0.,.075,h.r-y);
 float stars=lum(skyUV)*(1.-smoothstep(.12,.73,daylight)*.67);
 vec2 space=vec2(p.x*1.5,y);
 float mist=field(vec2(space.x-.0045*t,y*1.9+.025*sin(t*.07)));
 float veil=field(vec2(space.x+.0022*t,y+.018*sin(t*.048)));
 float cloud=smoothstep(.36,.77,veil);
 float horizon=smoothstep(.07,.61,y);
 vec3 warm=mix(vec3(1.,.78,.48),vec3(1.,.52,.32),dusk);
 vec3 air=mix(vec3(.16,.19,.23),vec3(.75,.79,.82),horizon);
 air+=.055+cloud*.15;
 air=mix(air,air*warm, .72*warmth*horizon);
 vec3 skyColor=mix(vec3(.013,.024,.045)+stars*vec3(.57,.64,.75),air,daylight);
 skyColor+=cloud*(.065+.068*daylight);
 vec2 source=vec2(mix(.97,1.092,crop.x),.478);
 float sunDist=length(space-source);
 skyColor+=warm*warmth*(.52*glow(sunDist,.052)+.24*glow(sunDist,.22));
 vec2 moonUV=(space-vec2(.86+.25*crop.x,.281))/.021;
 float moonRadius=length(moonUV);
 float moonDisc=1.-smoothstep(.945,1.04,moonRadius);
 float moonLight=sqrt(max(0.,1.-dot(moonUV,moonUV)));
 float surface=.72+.24*moonLight-.13*moonUV.x+.22*(field(moonUV*1.8)-.5);
 vec3 moonTint=vec3(.81,.89,1.);
 skyColor=mix(skyColor,moonTint*surface,night*moonDisc);
 skyColor+=night*moonTint*glow(moonRadius,3.35)*.17*(1.-cloud*.75);
 skyColor-=moonDisc*cloud*.135*night;
 // Soft shoulder protects detail in clouds around the sun.
 vec3 excess=max(skyColor-.8,vec3(0.));
 skyColor=min(skyColor,vec3(.8))+excess/(1.+excess*5.);
 float slope=clamp(light*2.28-.115,0.,1.);
 vec3 rock=mix(vec3(.025,.04,.061)+slope*vec3(.45,.52,.61),vec3(.09,.1,.11)+slope*.87,daylight);
 rock+=warm*warmth*(.15+.69*slope)*glow(sunDist,.26);
 float valley=glow(y-h.g-.038+(mist-.5)*.08,.045);
 float fog=smoothstep(.22,.82,mist)*valley*(1.-forest);
 rock=mix(rock,vec3(.67,.72,.74)*(.44+.53*daylight),fog*.74);
 vec3 front=vec3(.011,.017,.022)+light*(.6+daylight*.8);
 front+=vec3(.35,.39,.42)*smoothstep(.46,.84,veil)*glow(y-h.b,.058)*.34;
 rock=mix(rock,front,forest);
 vec3 result=mix(rock,skyColor,sky);
 // Sparse motes in the air, separate from the stars in the original exposure.
 vec2 cell=space*vec2(11.,9.)+vec2(.026*t,.062*t)+camera*14.;
 vec3 seed=texture(weather,(floor(cell)+.5)/256.).rgb;
 vec2 dust=fract(cell)-(.21+.58*seed.xy+vec2(.09*sin(t*.27+seed.z*12.),0.));
 result+=smoothstep(.54,.96,seed.z)*(.16+.13*sin(t*.37+seed.y*13.))*(1.-smoothstep(.0,.024,length(dust)));
 color=vec4(result,1.);
}`;

const smooth = (a: number, b: number, x: number) => {
  const v = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
};
export function atmosphere(hour: number) {
  return [
    smooth(5, 8, hour) * (1 - smooth(17, 19.7, hour)),
    smooth(5, 6.35, hour) * (1 - smooth(6.35, 9, hour)),
    smooth(15.8, 18, hour) * (1 - smooth(18, 19.7, hour)),
  ];
}
export function mountScene(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    depth: false,
    stencil: false,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  const textures: WebGLTexture[] = [];
  function dispose() {
    for (const texture of textures) gl?.deleteTexture(texture);
    gl?.deleteProgram(program);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw Error("Shader unavailable");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) || "Link failed");
    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL program binding is a native graphics call.
    gl.useProgram(program);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    for (const [i, key] of ["photo", "lines", "weather"].entries()) {
      const texture = gl.createTexture();
      if (!texture) throw Error("Texture unavailable");
      textures.push(texture);
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      const wrap = i === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      if (i === 0)
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          image,
        );
      else {
        const data = i === 1 ? profile() : new Uint8Array(256 * 256 * 4);
        if (i === 2)
          for (let j = 0; j < data.length; j++) data[j] = Math.random() * 256;
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          i === 1 ? 1024 : 256,
          i === 1 ? 1 : 256,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          data,
        );
      }
      gl.uniform1i(uniform(key), i);
    }
    const [aspect, camera, elapsed, day, dawn, dusk] = [
      "aspect",
      "camera",
      "elapsed",
      "daylight",
      "dawn",
      "dusk",
    ].map(uniform);
    const low =
      navigator.hardwareConcurrency <= 4 ||
      matchMedia("(pointer:coarse)").matches;
    let budget = low ? 690000 : 2100000,
      interval = low ? 32 : 15;
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      t = 0,
      last = 0,
      frames = 0,
      total = 0,
      id = 0;
    const resize = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(
        devicePixelRatio,
        1.6,
        Math.sqrt(budget / (w * h)),
      );
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(aspect, w / h);
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      tx = event.clientX / innerWidth - 0.5;
      ty = event.clientY / innerHeight - 0.5;
    };
    const reset = () => {
      tx = 0;
      ty = 0;
    };
    const tick = (now: number) => {
      if (document.hidden) return;
      id = requestAnimationFrame(tick);
      if (last && now - last < interval) return;
      const delta = last ? now - last : 0;
      last = now;
      const dt = Math.min(delta, 70) * 0.001;
      t += dt;
      x += (tx - x) * (1 - Math.exp(-dt * 3.4));
      y += (ty - y) * (1 - Math.exp(-dt * 3.4));
      if (delta > 0) {
        frames++;
        total += Math.min(260,delta);
      }
      if (frames >= 65 || (frames >= 10 && total > 2400)) {
        if (total / frames > interval * 1.55 && budget > 310000) {
          budget = Math.max(300000, budget * 0.65);
          interval = total / frames > 42 ? 48 : 31;
          resize();
        }
        frames = total = 0;
      }
      // IST is UTC +05:30, with no seasonal clock change.
      const hour = (Date.now() / 3600000 + 5.5) % 24;
      const light = atmosphere(hour);
      gl.uniform1f(day, light[0]);
      gl.uniform1f(dawn, light[1]);
      gl.uniform1f(dusk, light[2]);
      gl.uniform2f(
        camera,
        0.007 * Math.sin(t * 0.092) + x * 0.027,
        0.004 * Math.cos(t * 0.077) + y * 0.016,
      );
      gl.uniform1f(elapsed, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!canvas.classList.contains("painted") && !gl.isContextLost())
        canvas.classList.add("painted");
    };
    const sync = () => {
      cancelAnimationFrame(id);
      last = frames = total = 0;
      if (!document.hidden && !gl.isContextLost())
        id = requestAnimationFrame(tick);
    };
    const lost = () => {
      cancelAnimationFrame(id);
      canvas.classList.remove("painted");
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("blur", reset);
    canvas.addEventListener("webglcontextlost", lost);
    resize();
    sync();
    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      dispose();
    };
  } catch (error) {
    dispose();
    console.warn("Using static mountain background", error);
  }
}

