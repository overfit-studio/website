/* Holo backdrop — WebGL2 port of the game's backdrop_holo.gdshader (petrol palette).
   15 s loop, same cloud table / oil-slick / foil / light sweep as docs/BACKDROPS.md.
   Falls back to a CSS gradient (html.no-gl) when WebGL2 is unavailable. */
(function () {
  var c = document.getElementById('bg');
  if (!c) return;
  var root = document.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var gl = null;
  try { gl = c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) {}
  if (!gl) { root.classList.add('no-gl'); return; }

  var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    '#version 300 es',
    'precision highp float;',
    'uniform vec2 u_res;uniform float u_t;uniform sampler2D u_foil;uniform float u_foilOn;',
    'out vec4 o;',
    'const float TAU=6.2831853;const vec2 SZ=vec2(1080.,1920.);',
    'const vec3 BG=vec3(.016,.078,.102),BG2=vec3(.039,.227,.251);',
    'const vec3 CY=vec3(0.,.94,1.),MG=vec3(1.,.17,.84),YE=vec3(1.,.88,.10);',
    'const vec3 PU=vec3(.478,.302,1.),TE=vec3(0.,1.,.698),PK=vec3(1.,.42,.659);',
    // CSS hue-rotate matrix (W3C)
    'vec3 hue(vec3 c,float a){float cs=cos(a),sn=sin(a);',
    ' return clamp(vec3(',
    '  dot(c,vec3(.213+.787*cs-.213*sn,.715-.715*cs-.715*sn,.072-.072*cs+.928*sn)),',
    '  dot(c,vec3(.213-.213*cs+.143*sn,.715+.285*cs+.140*sn,.072-.072*cs-.283*sn)),',
    '  dot(c,vec3(.213-.213*cs-.787*sn,.715-.715*cs+.715*sn,.072+.928*cs+.072*sn))),0.,1.);}',
    'vec3 scr(vec3 a,vec3 b){return 1.-(1.-a)*(1.-b);}',
    'vec3 ovl(vec3 a,vec3 b){return mix(2.*a*b,1.-2.*(1.-a)*(1.-b),step(.5,a));}',
    'vec3 sft(vec3 a,vec3 b){return mix(2.*a*b+a*a*(1.-2.*b),sqrt(a)*(2.*b-1.)+2.*a*(1.-b),step(.5,b));}',
    'vec3 dodge(vec3 a,vec3 b){return min(a/max(1.-b,.001),vec3(1.));}',
    'vec3 cloud(vec2 p,vec3 col,float d,float a,float k,vec2 c,float phi,vec2 r,int i,float ph){',
    ' float ang=ph*k+phi;vec2 pos=c+r*vec2(cos(ang),sin(ang));',
    ' float dd=d*(1.+.12*sin(ph*float(i+2)+phi));',
    ' float t=clamp(length(p-pos)/(.5*dd*.65),0.,1.);return col*a*(1.-t);}',
    'void main(){',
    ' vec2 UV=vec2(gl_FragCoord.x/u_res.x,1.-gl_FragCoord.y/u_res.y);',
    ' float sc=min(u_res.x/SZ.x,u_res.y/SZ.y)*.92;',
    ' vec2 wp=(UV*u_res-.5*u_res)/sc+.5*SZ;',
    ' vec2 p=SZ-abs(mod(wp,2.*SZ)-SZ);',
    ' float t=fract(u_t);float ph=t*TAU;',
    ' float swell=.5-.5*cos(TAU*5.*t);',
    ' vec3 col=mix(BG,BG2,smoothstep(.30,1.,UV.y));',
    ' vec3 cl=vec3(0.);',
    ' cl=scr(cl,cloud(p,CY,1300.,.38, 1.,vec2(260.,700.), 0.,vec2(260.,380.),0,ph));',
    ' cl=scr(cl,cloud(p,MG,1150.,.34,-1.,vec2(820.,1180.),1.7,vec2(240.,360.),1,ph));',
    ' cl=scr(cl,cloud(p,PU,1050.,.34, 1.,vec2(420.,1520.),3.1,vec2(280.,300.),2,ph));',
    ' cl=scr(cl,cloud(p,YE, 820.,.16,-1.,vec2(760.,420.), 4.4,vec2(220.,260.),3,ph));',
    ' cl=scr(cl,cloud(p,TE, 900.,.22, 2.,vec2(880.,820.), 2.2,vec2(200.,340.),4,ph));',
    ' cl=scr(cl,cloud(p,PK, 900.,.22,-2.,vec2(180.,1350.),5.3,vec2(220.,300.),5,ph));',
    ' cl=hue(cl,TAU*t);',
    ' float g=dot(cl,vec3(.299,.587,.114));cl=clamp(mix(vec3(g),cl,1.35),0.,1.);',
    ' col=scr(col,cl*(.9+.1*swell));',
    ' vec2 q=wp-vec2(540.,960.);float u=fract(atan(q.y,q.x)/TAU+t);float s6=u*5.;',
    ' vec3 sh=mix(CY,PU,smoothstep(0.,1.,s6));sh=mix(sh,MG,smoothstep(1.,2.,s6));',
    ' sh=mix(sh,YE,smoothstep(2.,3.,s6));sh=mix(sh,TE,smoothstep(3.,4.,s6));sh=mix(sh,CY,smoothstep(4.,5.,s6));',
    ' col=mix(col,sft(col,sh),.55);',
    ' if(u_foilOn>.5){',
    '  vec2 oA=vec2(80.*sin(ph),140.*cos(ph)-140.)/SZ;',
    '  vec3 fa=texture(u_foil,UV*vec2(1.,1.)+oA).rgb;col=mix(col,ovl(col,fa),.30);',
    '  vec2 oB=vec2(-120.*sin(ph),-200.*sin(ph+1.5707963)+200.)/SZ;',
    '  vec3 fb=hue(texture(u_foil,vec2(1.-UV.x,UV.y)+oB).rgb,-TAU*t);col=mix(col,dodge(col,fb),.10);',
    ' }',
    ' float sw=fract(t*2.);float an=radians(22.);',
    ' vec2 ctr=vec2(-1400.+sw*3900.+260.,1000.);',
    ' float dn=dot(p-ctr,vec2(cos(an),sin(an)));float w=clamp(abs(dn)/260.,0.,1.);',
    ' col=scr(col,vec3(.88,1.,1.)*((1.-w)*.14));',
    ' float v=smoothstep(.55,1.,length((UV-vec2(.5,.48))/vec2(.75,.60)));col*=1.-.45*v;',
    ' o=vec4(col,1.);}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { root.classList.add('no-gl'); return; }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, 'u_res');
  var uT = gl.getUniformLocation(prog, 'u_t');
  var uFoil = gl.getUniformLocation(prog, 'u_foil');
  var uFoilOn = gl.getUniformLocation(prog, 'u_foilOn');
  gl.uniform1i(uFoil, 0);
  gl.uniform1f(uFoilOn, 0);

  var tex = gl.createTexture();
  var img = new Image();
  img.onload = function () {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.uniform1f(uFoilOn, 1);
    if (reduce) draw(0.3);
  };
  img.src = 'foil.jpg';

  function resize() {
    var s = 0.4;
    var w = Math.max(240, Math.round(window.innerWidth * s));
    var h = Math.max(240, Math.round(window.innerHeight * s));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, c.width, c.height);
    gl.uniform2f(uRes, c.width, c.height);
  }
  function draw(t) {
    gl.uniform1f(uT, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  resize();
  window.addEventListener('resize', function () { resize(); if (reduce) draw(0.3); });
  root.classList.add('gl');

  if (reduce) { draw(0.3); return; }

  var running = true, t0 = performance.now();
  function frame(now) {
    if (!running) return;
    draw(((now - t0) / 1000 % 15) / 15);
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
})();
