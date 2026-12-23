(()=>{var pt=`#version 300 es
  in vec2 a; uniform vec4 uQuad; uniform vec4 uView; uniform float uH; out vec2 vP; out vec2 vA;
  void main(){                                                        // uQuad\uFF1A\u4E3B\u8996\u89BA\u5EA7\u6A19\u7684\u5DE6\u4E0A\u8207\u5BEC\u9AD8\uFF1BuView\uFF1A\u6BCF\u55AE\u4F4D\u5E7E px\u3001\u504F\u79FB\u3001\u756B\u5E03\u5BEC\uFF1BuH\uFF1A\u756B\u5E03\u9AD8
    vA = a; vP = uQuad.xy + a * uQuad.zw;
    vec2 s = (vP * uView.x + uView.yz) / vec2(uView.w, uH);
    gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.);
  }`,xt=`#version 300 es
  precision highp float;
  in vec2 vP; in vec2 vA; out vec4 o;
  uniform vec3 uL; uniform float uKey, uAmb, uT; uniform vec2 uPar; uniform float uSlit, uVeil;
  const float OX = 781., ZR = 760., NET = .34;                       // ZR\uFF1A\u7403\u62CD\u6240\u5728\u7684\u9AD8\u5EA6\uFF1BNET\uFF1A\u7DB2\u62CD\u5F71\u5B50\u7684\u6FC3\u6DE1\uFF080 \u6C92\u6709\u5F71\u5B50\uFF0C1 \u6700\u6DF1\uFF09
  float sat(float x){ return clamp(x, 0., 1.); }
  float hash(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  /** \u62CD\u7DDA\u8207\u62CD\u6846\u7684\u5F71\u5B50\uFF08\u7528\u7B97\u7684\uFF1A\u5F71\u5B50\u6703\u653E\u5927\uFF0C\u4E0D\u53D7\u5716\u5C64\u88C1\u5207\u5F71\u97FF\uFF09 */
  float netShadow(vec3 P){
    float k = max((ZR - P.z) / (uL.z - P.z), 0.); vec2 q = P.xy + (uL.xy - P.xy) * k - uPar, d = q - vec2(409.8, 693.1);
    const float ca = -.97182, sa = .23573; vec2 e = vec2(d.x * ca + d.y * sa, -d.x * sa + d.y * ca) / vec2(558.9, 752.3);
    float r = length(e), s = 1.2 + 9. * k, w = 640.;
    float frame = smoothstep(20. + s * 1.5, 20. - s * 1.5, abs(r - 1.) * w);
    vec2 g = abs(fract((q - vec2(555., 638.)) / vec2(50.4, 53.4) + .5) - .5) * vec2(50.4, 53.4);
    vec2 l = smoothstep(vec2(2.8 + s), vec2(2.8 - s * .75), g);
    float net = max(l.x, l.y) * smoothstep(1., .985, r);
    return 1. - NET * max(frame * .92, net * (.8 - .7 * k));
  }
  /** \u659C\u7684\u5149\u7E2B\uFF1A\u8DDF\u659C\u689D\u540C\u4E00\u500B\u89D2\u5EA6\uFF0C\u63DB\u71C8\u6642\u6536\u8D77\u518D\u6253\u958B */
  float slit(vec2 q){ float s = q.x + .4424 * q.y - 1080.; return smoothstep(uSlit, uSlit - 150. - uSlit * .25, abs(s)); }
  float grain(vec2 p){ return hash(floor(p * 1.1) + floor(uT * 12.) * 17.) - .5; }`,dt=`${xt}
  uniform sampler2D tFace, tRacket, tMask, tRelief, tLash;
  uniform vec2 uGaze; uniform float uLid, uIn; uniform float uTall;
  const vec2 FS = vec2(1480., 1644.); const float XL = 694.33, XR = 932.67;
  float upper(float u){ return 626.66 + u * (-637.14 + u * (2649.41 + u * (-7522.78 + u * (12475.8 + u * (-10340.17 + u * 3336.54))))); }
  float lower(float u){ return 626.67 + u * (-30.46 + u * (216.56 + u * (-395.68 + u * 171.24))); }
  float F(vec2 q){ return texture(tFace, q / FS).r; }
  float Fl(vec2 q, float l){ return textureLod(tFace, q / FS, l).r; }

  /** \u81C9\u7684\u539F\u8272\uFF1A\u773C\u73E0\u8F49\u52D5\u3001\u773C\u77BC\u653E\u4E0B\u90FD\u5728\u9019\u88E1\u5B8C\u6210\u3002lid \u56DE\u50B3\u773C\u77BC\u7684\u4F4D\u7F6E\uFF0C\u8B93\u6253\u5149\u77E5\u9053\u9019\u584A\u662F\u51F8\u7684 */
  float skin(vec2 q, out float lid, out float glint){
    lid = 0.; glint = 0.;
    float u = (q.x - XL) / (XR - XL);
    if (u <= 0. || u >= 1. || q.y < 460. || q.y > 700.) return F(q);
    float yu = upper(u), yc = lower(u), arch = pow(4. * u * (1. - u), .6), e = mix(yu, yc, uLid), top = yu - 44. * arch;
    float open = smoothstep(0., 10., q.y - yu) * smoothstep(-2., 12., yc - 4. - q.y) * (1. - pow(abs(u - .47) / .53, 4.));
    vec2 s = q - uGaze * open; float c = F(s);
    glint = smoothstep(.45, .85, c) * open * step(abs(s.x - 813.), 16.);
    c *= 1. - .45 * uLid * smoothstep(26., 0., q.y - e) * smoothstep(-1.5, 1.5, q.y - yu);              // \u773C\u77BC\u58D3\u4E0B\u4F86\u6642\uFF0C\u773C\u7403\u4E0A\u7DE3\u7684\u9670\u5F71
    if (q.y > top && uLid > 0.) {
      float v = (q.y - top) / max(e - top, 1.), k = smoothstep(0., .35, uLid), y = top + v * (yu - top) * mix(1., .74, k);
      float a = mix(F(vec2(q.x, y)), Fl(vec2(q.x, y), 2.5) , k * .6);
      a += (F(q + vec2(40., 210.)) - Fl(q + vec2(40., 210.), 3.)) * .8 * k * smoothstep(.15, .4, v);      // \u819A\u8CEA
      a *= 1. + k * (.05 * exp(-pow((v - .62) / .24, 2.)) - .16 * exp(-pow((v - .22) / .06, 2.)) * smoothstep(.3, .8, arch) - .20 * smoothstep(.55, .95, v) - .45 * smoothstep(.9, 1., v));
      float in_ = smoothstep(1.2, -1.2, q.y - e); c = mix(c, a, in_); lid = k * in_ * smoothstep(.05, .5, v) * arch; glint *= 1. - in_;
      vec2 l = vec2(u, (q.y - e + 5.) / 52.); if (l.y > 0. && l.y < 1.) c *= 1. - .9 * texture(tLash, l).r * smoothstep(.2, .7, uLid);
    }
    return c;
  }
  /** \u9F3B\u5B50\u3001\u7709\u9AA8\u6295\u5728\u81C9\u4E0A\u7684\u5F71\u5B50\uFF1A\u6CBF\u8457\u71C8\u7684\u65B9\u5411\u5728\u9AD8\u5EA6\u5716\u4E0A\u8D70\u5E7E\u6B65 */
  float selfShadow(vec3 P, vec3 l){
    float s = 1.; vec3 st = l / max(length(l.xy), .25) * 26.;
    float j = hash(gl_FragCoord.xy) * .45 + .55;
    for (int i = 0; i < STEPS; i++) {
      vec3 r = P + st * (float(i) + j) * (1. + float(i) * .12); r.z += 5.;
      float h = texture(tRelief, r.xy / FS).z; s = min(s, 1. - sat((h - r.z) / 26.));
    }
    return s;
  }
  float bar(float s, float a, float b, float w){ return smoothstep(a - w, a + w, s) * smoothstep(b + w, b - w, s); }

  void main(){
    vec2 p = vP, q = p - vec2(OX, 0.); float w = max(fwidth(p.x), .6) * .75;
    // \u659C\u689D\u7684\u5EA7\u6A19\uFF1A\u6CBF\u659C\u5411\u58D3\u5E73\u5F8C\u7684 x
    float sl = p.x + 3. - 1445. + .4424 * p.y, sr = p.x + 3. - 2280.8 + .4540 * p.y;
    float spill = exp(-dot((q - uL.xy) / vec2(1500., 1200.), (q - uL.xy) / vec2(1500., 1200.))) * uKey;
    vec3 col = vec3(.098, .100, .104) * (.72 + .55 * spill) + grain(p) * .014;

    float face = smoothstep(71.9 - w, 71.9 + w, sl) * smoothstep(-25. + w, -25. - w, sr);
    if (face > 0.) {
      vec2 qf = q + uPar * .22;                                       // \u81C9\u5728\u7403\u62CD\u5F8C\u9762\uFF0C\u79FB\u52D5\u5F97\u6BD4\u8F03\u5C11
      vec4 R = texture(tRelief, qf / FS); float lid, glint, a = skin(qf, lid, glint);
      vec2 e = vec2(1.6, 0.); vec2 d = vec2(Fl(qf + e.xy, 1.) - Fl(qf - e.xy, 1.), Fl(qf + e.yx, 1.) - Fl(qf - e.yx, 1.));
      vec3 N = vec3(R.xy, 0.); N.xy += clamp(d * 1.25, -.2, .2) * (1. - .6 * lid); N.y += .10 * lid; N.z = sqrt(max(1. - dot(N.xy, N.xy), .05)); N = normalize(N);
      vec3 P = vec3(qf, R.z), L = uL - P; float D = length(L); L /= D;
      float hair = smoothstep(.10, .24, R.w);
      float nl = sat(dot(N, L) * .9 + .1), att = min(pow(1450. / D, 2.), 1.35);
      float key = uKey * nl * att * mix(1., selfShadow(P, L), .9) * netShadow(P) * slit(q);
      float flat_ = a * pow(.42 / max(R.w, .10), .42 * hair);           // \u58D3\u5E73\u539F\u5716\u7684\u660E\u6697
      vec3 Hv = normalize(L + vec3(0., 0., 1.)); float sp = pow(sat(dot(N, Hv)), 22.) * .16 * hair;
      float c = flat_ * (uAmb * (.55 + .45 * N.z) + 1.02 * key) + sp * key + glint * .75 * (.25 + .75 * min(uKey, 1.));
      c = c < .62 ? c : .62 + .33 * (1. - exp(-(c - .62) / .33));          // \u4EAE\u90E8\u67D4\u548C\u6536\u5C3E
      vec3 f = c * vec3(1., .995, .985);
      // \u7403\u62CD
      vec2 qr = q - uPar; float m = texture(tMask, qr / FS).r;
      if (m > .003) {
        float r = texture(tRacket, qr / FS).r; vec3 Pr = vec3(qr, ZR); vec3 Lr = uL - Pr; float at = min(pow(1300. / length(Lr), 2.), 1.8);
        float kr = uKey * at * (.35 + .65 * sat(Lr.z / length(Lr) * 1.3)) * slit(q);
        f = mix(f, vec3(r) * (uAmb * 1.5 + mix(.72, 1.2, smoothstep(.965, .99, length(vec2((qr.x - 409.8) * -.97182 + (qr.y - 693.1) * .23573, (qr.x - 409.8) * -.23573 + (qr.y - 693.1) * -.97182) / vec2(558.9, 752.3)))) * kr) * vec3(.985, 1., 1.02), m);
      }
      col = mix(col, f, face);
    }
    // \u659C\u689D\uFF1A\u9032\u5834\u6642\u5DE6\u908A\u7531\u4E0A\u5F80\u4E0B\u3001\u53F3\u908A\u7531\u4E0B\u5F80\u4E0A\u6ED1\u51FA
    float gl = grain(p * 1.4), yl = p.y / 1644., inL = smoothstep(uIn * 1.25 + .02, uIn * 1.25 - .06, yl), inR = smoothstep(uIn * 1.25 + .02, uIn * 1.25 - .06, 1. - yl);
    float lit = .62 + .75 * spill;
    vec3 tint = vec3(.96, .99, 1.03);
    float a1 = bar(sl, 0., 45.5, w) * inL, a2 = bar(sl, -36., -21., w) * inL, a3 = bar(sr, 0., 45.7, w) * inR, a4 = bar(sr, 67.5, 82., w) * inR;
    col = mix(col, tint * (mix(.70, .34, smoothstep(0., .62, yl)) * lit + gl * .07), a1);
    col = mix(col, tint * (mix(.48, .17, smoothstep(0., .6, yl)) * lit + gl * .03), a2);
    col = mix(col, tint * (mix(.28, .72, smoothstep(.2, 1., yl)) * lit + gl * .07), a3);
    col = mix(col, tint * (mix(.19, .52, smoothstep(.2, 1., yl)) * lit + gl * .03), a4);
    // \u76F4\u5F0F\u756B\u9762\u6A19\u984C\u58D3\u5728\u81C9\u7684\u4E0B\u534A\u90E8\uFF0C\u5E95\u90E8\u58D3\u6697
    if (uTall > 0.) col *= 1. - uTall * .74 * smoothstep(.36, .74, vA.y);
    o = vec4(col * uVeil, 1.);
  }`,vt=`${xt}
  uniform sampler2D tGlyph; uniform vec4 uCell; uniform vec4 uBox;    // uCell\uFF1A\u8CBC\u5716\u4E0A\u7684\u4F4D\u7F6E\uFF1BuBox\uFF1A\u5B57\u5728\u4E3B\u8996\u89BA\u5EA7\u6A19\u7684\u4F4D\u7F6E
  uniform vec4 uInk;                                                  // \u586B\u6EFF\u7A0B\u5EA6\uFF080 ~ 1\uFF09\u3001\u5916\u6846\u4EAE\u5EA6\u3001\u900F\u660E\u5EA6\u3001\u62D6\u5F71\u9577\u5EA6
  vec2 pick(vec2 p){ vec2 t = (p - uBox.xy) / uBox.zw; if (t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) return vec2(0.); return texture(tGlyph, mix(uCell.xy, uCell.zw, t)).rg; }
  void main(){
    vec2 s = vec2(0.); float sm = uInk.w;
    if (abs(sm) < 1.) s = pick(vP);
    else { float n = 0.; for (int i = 0; i < 14; i++) { float t = (float(i) + hash(gl_FragCoord.xy) * .9) / 14., k = 1. - t * .85; s += pick(vP - vec2(sm * t, 0.)) * k; n += k; } s /= n * mix(.8, 1.25, smoothstep(60., 320., abs(sm))); s = min(s, 1.); }
    vec2 q = vP - vec2(OX, 0.);
    // \u586B\u6EFF\uFF1A\u6CBF\u659C\u689D\u65B9\u5411\u7531\u53F3\u5F80\u5DE6\u6383\u904E
    float wipe = smoothstep(-.12, .0, uInk.x * 1.12 - (1. - (vP.x - uBox.x) / uBox.z * .5 - .5 * (vP.y - uBox.y) / uBox.w));
    float fill = s.y * (uInk.x >= 1. ? 1. : uInk.x <= 0. ? 0. : wipe), a = max(fill, s.x * uInk.y) * uInk.z;
    if (a < .003) discard;
    vec2 d = (q - uL.xy) / vec2(1150., 900.); float lamp = exp(-dot(d, d)) * uKey;
    float sheen = exp(-pow((q.x + .1225 * q.y - uL.x - 60.) / 210., 2.)) * uKey;
    float c = .90 + .12 * lamp + .10 * sheen;
    c = mix(c, .55 + .5 * lamp, step(fill, .001));
    vec3 col = min(c, 1.) * vec3(.985, .99, 1.) + grain(vP) * .012;
    o = vec4(col * uVeil, 1.) * a;
  }`;var k=(a,i,t,c,x,m)=>Math.exp(-((a-t)**2)/(2*x*x)-(i-c)**2/(2*m*m)),O=(a,i,t)=>{let c=Math.min(1,Math.max(0,(a-i)/(t-i)));return c*c*(3-2*c)};function Nt(a,i){let t=Math.abs(a-562)/640,c=Math.abs(i-800)/900,m=500*(1-Math.min(1,t**2.3+c**2.6))**.52,b=1470-420*Math.max(0,(a-600)/520)**2.1-260*Math.max(0,(560-a)/420)**1.6;m-=210*O(i,b-20,b+85);let L=O(i,520,900)*(1-O(i,915,990)),S=34+34*O(i,640,900);return m+=(26+104*L)*Math.exp(-((a-560)**2)/(2*S*S))*O(i,470,640)*(1-O(i,920,992)),m+=40*k(a,i,560,892,58,44)+44*(k(a,i,452,925,36,32)+k(a,i,664,925,36,32)),m+=-46*k(a,i,800,545,125,62)+30*k(a,i,812,585,88,42)+24*k(a,i,830,425,150,38)-46*k(a,i,322,545,125,62),m+=34*k(a,i,925,770,120,105)-16*k(a,i,765,1010,60,120),m+=24*k(a,i,565,1120,115,26)+30*k(a,i,565,1218,100,32)-20*k(a,i,562,1163,140,9)-18*k(a,i,565,1282,110,26)+38*k(a,i,585,1375,120,62),m-=10*k(a,i,562,1050,15,40),m}function yt(a,i){let c=Math.ceil(185),x=Math.ceil(1644/8),m=new Float32Array((c+2)*(x+2));for(let h=0;h<x+2;h++)for(let p=0;p<c+2;p++)m[h*(c+2)+p]=Nt((p-.5)*8,(h-.5)*8);let b=document.createElement("canvas"),L=5;b.width=c,b.height=x;let S=b.getContext("2d",{willReadFrequently:!0});S.imageSmoothingQuality="high",S.drawImage(i,0,0,c,x);let A=S.getImageData(0,0,c,x).data,q=new Float32Array(c*x),C=new Float32Array(c*x);for(let h=0;h<q.length;h++)q[h]=A[h*4]/255;for(let h=0;h<6;h++){let[p,g]=h%2?[0,1]:[1,0];for(let M=0;M<x;M++)for(let E=0;E<c;E++){let _=0;for(let F=-L;F<=L;F++)_+=q[Math.min(x-1,Math.max(0,M+F*g))*c+Math.min(c-1,Math.max(0,E+F*p))];C[M*c+E]=_/(2*L+1)}[q,C]=[C,q]}let N=new Float32Array(c*x*4);for(let h=0;h<x;h++)for(let p=0;p<c;p++){let g=(h+1)*(c+2)+p+1,M=(m[g+1]-m[g-1])/16,E=(m[g+c+2]-m[g-c-2])/16,_=Math.hypot(M,E,1);N.set([-M/_,-E/_,m[g],q[h*c+p]],(h*c+p)*4)}let z=a.createTexture();a.bindTexture(a.TEXTURE_2D,z),a.texImage2D(a.TEXTURE_2D,0,a.RGBA16F,c,x,0,a.RGBA,a.FLOAT,N);for(let[h,p]of[[a.TEXTURE_MIN_FILTER,a.LINEAR],[a.TEXTURE_MAG_FILTER,a.LINEAR],[a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE],[a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE]])a.texParameteri(a.TEXTURE_2D,h,p);return z}function Et(){let a=document.createElement("canvas");a.width=512,a.height=128;let i=a.getContext("2d");i.fillStyle="#000",i.fillRect(0,0,512,128),i.strokeStyle=i.fillStyle="#fff",i.lineCap="round";let t=7,c=()=>(t=t*16807%2147483647)/2147483647;for(let x=0;x<62;x++){let m=.06+.92*(x+c()*1.5)/63,b=m*512,L=(m-.32)*118+(c()-.5)*26,S=(16+82*Math.min(1,m*1.35)*(1-.35*Math.max(0,m-.8)/.2))*(.6+.45*c());i.globalAlpha=(.35+.6*c())*Math.min(1,.35+m*1.4);for(let A=0;A<10;A++){let q=p=>[b+L*p*p,12+S*(p-.16*p*p*p)],[C,N]=q(A/10),[z,h]=q((A+1)/10);i.lineWidth=3.4*(1-A/11),i.beginPath(),i.moveTo(C,N),i.lineTo(z,h),i.stroke()}}return i.globalAlpha=.8,i.fillRect(16,8,484,5),a}var Xt=2479;var Dt=781,wt=[813,580],y=document.querySelector(".hero"),at=matchMedia("(prefers-reduced-motion: reduce)"),bt=(a,i=0,t=1)=>Math.min(t,Math.max(i,a)),D=(a,i,t)=>a+(i-a)*t,B=(a,i=0,t=1)=>{let c=bt((a-i)/(t-i));return c*c*(3-2*c)},gt=a=>a>=1?1:a<=0?0:1-2**(-10*a),I=[{at:[-260,210,1330],key:1.2,amb:.25,go:[46,10]},{at:[1780,330,1120],key:1.08,amb:.19,go:[-40,16]},{at:[620,-560,1250],key:1.15,amb:.2,go:[22,26]},{at:[120,1720,1200],key:1.2,amb:.2,go:[30,-30]}];function zt(){let a=y.querySelector(".hero-gl"),i=y.querySelector(".hero-box"),t=a.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!t)throw new Error("\u6C92\u6709 WebGL2");let c=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<700,x=(o,r)=>{let s=t.createProgram();for(let[u,d]of[[t.VERTEX_SHADER,pt],[t.FRAGMENT_SHADER,o.replace("precision highp float;",`precision highp float;
#define STEPS ${r}`)]]){let w=t.createShader(u);if(t.shaderSource(w,d),t.compileShader(w),t.attachShader(s,w),!t.getShaderParameter(w,t.COMPILE_STATUS)&&!t.isContextLost())throw new Error(t.getShaderInfoLog(w))}t.bindAttribLocation(s,0,"a"),t.linkProgram(s);let n={};for(let u=0;u<t.getProgramParameter(s,t.ACTIVE_UNIFORMS);u++){let d=t.getActiveUniform(s,u).name;n[d]=t.getUniformLocation(s,d)}return{p:s,u:n}},m=x(dt,c?7:12),b=x(vt,1);t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let L=(o,r,s)=>{let n=t.createTexture();t.bindTexture(t.TEXTURE_2D,n),t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,r===t.RED?t.R8:t.RG8,r,t.UNSIGNED_BYTE,o),s&&t.generateMipmap(t.TEXTURE_2D);for(let[u,d]of[[t.TEXTURE_MIN_FILTER,s?t.LINEAR_MIPMAP_LINEAR:t.LINEAR],[t.TEXTURE_MAG_FILTER,t.LINEAR],[t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE],[t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE]])t.texParameteri(t.TEXTURE_2D,u,d);return n},S=[...y.querySelectorAll(".hero-line")].map(o=>{let r=o.textContent;o.textContent="";let s=[...r].map(n=>{let u=document.createElement("span");return u.textContent=n,o.append(u),{c:n,s:u}}).filter(n=>n.c.trim());return{el:o,ch:s,line:o.dataset.line,outline:o.classList.contains("outline")}}),A=y.querySelector(".hero-side"),q=A.textContent;A.textContent="",A.setAttribute("role","img"),A.setAttribute("aria-label",q),[...q].forEach((o,r)=>{let s=document.createElement("span");s.textContent=o,s.style.setProperty("--i",r),o.trim()||(s.className="sp"),A.append(s)});let C=S.flatMap((o,r)=>o.ch.map((s,n)=>({...s,l:o,k:r,i:n,n:o.ch.length}))),N=.03,z=.1225*.702,h=C,p=null,g=0,M=0,E=1,_=0,F=0,X=1,W=1,it=!1,rt="";function Q(){if(g=y.clientWidth,M=y.clientHeight,!g||!M)return;it=g/M<1.1,_=i.offsetLeft,F=i.offsetTop,E=i.offsetWidth/Xt,X=Math.min(Math.max(devicePixelRatio||1,c?1:1.25),2),X=Math.min(X,Math.sqrt((c?125e4:42e5)/(g*M))),a.width=Math.round(g*X*W),a.height=Math.round(M*X*W);let o=y.getBoundingClientRect(),r=o.width/y.offsetWidth||1;h=C.filter(n=>n.s.getClientRects().length);for(let n of h){let u=n.s.getBoundingClientRect(),d=n.l.el.getBoundingClientRect(),w=parseFloat(getComputedStyle(n.l.el).fontSize);n.fs=w,n.adv=u.width/r/w,n.box=[((u.left-o.left)/r-N*w-_)/E,((d.bottom-o.top)/r-.735*w-F)/E,(n.adv+z+N*2)*w/E,.77*w/E]}let s=[...new Set(h.map(n=>n.fs))].join()+"/"+X+"/"+h.length;s!==rt&&(rt=s,Tt())}function Tt(){let o=new Map;for(let l of h){let R=`${l.c}${Math.round(l.fs)}`;l.id=R,o.has(R)||o.set(R,{c:l.c,fs:l.fs*X,adv:l.adv})}let r=1,s,n,u,d=Math.min(4096,t.getParameter(t.MAX_TEXTURE_SIZE)),w=()=>{s=n=u=0;for(let l of o.values())l.f=l.fs*r,l.w=Math.ceil((l.adv+z+N*2)*l.f),l.h=Math.ceil(.77*l.f),s+l.w>d&&(s=0,n+=u+2,u=0),l.x=s,l.y=n,s+=l.w+2,u=Math.max(u,l.h);return n+u};for(;w()>d;)r*=.8;let T=document.createElement("canvas");T.width=d,T.height=n+u;let v=T.getContext("2d");v.fillStyle="#000",v.fillRect(0,0,T.width,T.height),v.globalCompositeOperation="lighter",v.textBaseline="alphabetic",v.lineJoin="miter",v.miterLimit=3;for(let l of o.values()){v.save(),v.beginPath(),v.rect(l.x,l.y,l.w,l.h),v.clip(),v.font=`900 ${l.f}px "Hofie Hero"`;let R=l.x+N*l.f,Y=l.y+.735*l.f;v.fillStyle="#0f0",v.fillText(l.c,R,Y),v.strokeStyle="#f00",v.lineWidth=Math.max(1.4*X*r,l.f*.0042),v.strokeText(l.c,R,Y),v.restore(),l.uv=[l.x/T.width,l.y/T.height,(l.x+l.w)/T.width,(l.y+l.h)/T.height]}p&&t.deleteTexture(p),p=L(T,t.RG);for(let l of h)l.uv=o.get(l.id).uv}let e={t:0,on:!1,lamp:0,L:[...I[0].at],drift:0,key:0,amb:0,slit:2600,lid:0,blink:-1,wink:2.6,next:3.4,move:1,base:[...I[0].at],from:I[0],gaze:[0,0],look:[0,0],saccade:0,strike:0,mx:0,my:0,tx:0,ty:0,mouse:0,px:[0,0],busy:1,exit:0},Rt=2.8,Z=()=>{let o=I[e.lamp],r=B(e.move);e.from={at:[...e.base],key:D(e.from.key,o.key,r),amb:D(e.from.amb,o.amb,r)},e.lamp=(e.lamp+1)%I.length,e.move=0,e.drift=0},J=()=>{e.blink<0&&(e.blink=0)},U=.085,V=.05,st=.24;function kt(o){let r=e.t+=o,s=I[e.lamp];e.busy=0;let n=r-.45,u=B(n,0,1.1);r<2.2&&(e.busy=1),r>e.next&&(e.next=r+7+Math.random()*2,e.strike=1,Z()),e.strike=Math.max(0,e.strike-o*.38),e.strike>0&&(e.busy=1),e.move<1&&(e.move=Math.min(1,e.move+o/Rt),e.busy=1);let d=e.move*e.move*e.move*(e.move*(e.move*6-15)+10),w=s.at.map((f,P)=>D(e.from.at[P],f,d)),T=D(e.from.key,s.key,d),v=D(e.from.amb,s.amb,d);if(e.blink>=0){e.busy=1;let f=e.blink+=o;e.lid=f<U?(f/U)**1.6:f<U+V?1:1-B(f,U+V,U+V+st),f>U+V+st&&(e.blink=-1,e.lid=0,e.wink=r+2.6+Math.random()*3.4)}else r>e.wink&&J();e.drift+=o;let l=Math.sin(e.drift*.42)*2.4,R=w.map((f,P)=>P<2?f+s.go[P]*l*2.2*d:f);if(e.base=[...R],e.mouse>.001){let f=.82*e.mouse;R[0]=D(R[0],(e.px[0]-600)*1.5+600,f),R[1]=D(R[1],(e.px[1]-700)*1.4+700,f),R[2]=D(R[2],1240,f)}let Y=1-Math.exp(-o*5);if(e.L=e.L.map((f,P)=>f+(R[P]-f)*Y),e.key=T*u,e.amb=D(.03,v,B(n,0,1.1)),e.mouse>.3){let f=e.px[0]-wt[0],P=e.px[1]-wt[1],G=Math.hypot(f,P)||1,$=Math.min(G/620,1);e.look=[f/G*$*17,P/G*$*8]}else r>e.saccade&&(e.saccade=r+1.1+Math.random()*2.2,e.look=Math.random()<.45?[0,0]:[(Math.random()-.5)*20,(Math.random()-.5)*7]);let St=1-Math.exp(-o*26);e.gaze=e.gaze.map((f,P)=>f+(e.look[P]-f)*St),Math.hypot(e.look[0]-e.gaze[0],e.look[1]-e.gaze[1])>.4&&(e.busy=1),e.mx+=(e.tx-e.mx)*(1-Math.exp(-o*4)),e.my+=(e.ty-e.my)*(1-Math.exp(-o*4)),Math.abs(e.tx-e.mx)+Math.abs(e.ty-e.my)>.004&&(e.busy=1),performance.now()-e.moved>3200?e.mouse+=-e.mouse*(1-Math.exp(-o*1.2)):e.mouse+=(1-e.mouse)*(1-Math.exp(-o*6));let ot=e.exit;ot>0&&(e.busy=1);for(let f of h){let P=(f.l.outline?.62:f.k?.42:.12)+(f.k||f.l.outline?.05:.032)*f.i,G=gt((r-P)/(f.l.outline?1.1:.85)),$=f.l.line==="smash"?1:-1,Ft=f.l.outline?620:1500,It=f.dx||0,Ct=ot*ot*(900+f.i*90);f.dx=$*Ft*(1-G)+Ct*(f.l.outline?-.4:1),f.sm=bt((f.dx-It)*1.9*Math.min(1,.0167/Math.max(o,.004)),-420,420),f.a=Math.min(1,G*2.2),Math.abs(f.sm)>1&&(e.busy=1);let ht=e.strike;f.fill=f.l.outline?f.l.line==="smash"?B(ht,0,.45)*B(1-ht,0,.3):0:1}}function Mt(){Object.assign(e,{t:99,key:1,amb:I[0].amb,lid:0,slit:2600,L:[I[0].at[0]+60,I[0].at[1],I[0].at[2]],gaze:[0,0],mx:0,my:0});for(let o of C)Object.assign(o,{dx:0,sm:0,a:1,fill:o.l.outline?0:1})}let lt=null;function tt(){let o=X*W;t.viewport(0,0,a.width,a.height);let r=[-e.mx*26+Math.sin(e.t*.7)*2.2,-e.my*18+Math.cos(e.t*.55)*2.6],s=n=>{t.useProgram(n.p);let u=n.u;t.uniform4f(u.uView,E*o,_*o,F*o,a.width),t.uniform1f(u.uH,a.height),t.uniform3f(u.uL,...e.L),t.uniform1f(u.uKey,e.key),t.uniform1f(u.uAmb,e.amb),t.uniform1f(u.uT,at.matches?0:e.t),t.uniform2f(u.uPar,...r),t.uniform1f(u.uSlit,e.slit),t.uniform1f(u.uVeil,1)};if(t.disable(t.BLEND),s(m),lt.forEach((n,u)=>{t.activeTexture(t.TEXTURE0+u),t.bindTexture(t.TEXTURE_2D,n)}),["tFace","tRacket","tMask","tRelief","tLash"].forEach((n,u)=>t.uniform1i(m.u[n],u)),t.uniform2f(m.u.uGaze,...e.gaze),t.uniform1f(m.u.uLid,e.lid),t.uniform1f(m.u.uIn,gt(e.t/.95)),t.uniform1f(m.u.uTall,it?1:0),t.uniform4f(m.u.uQuad,-_/E,-F/E,g/E,M/E),t.drawArrays(t.TRIANGLE_STRIP,0,4),!e.plain){t.enable(t.BLEND),s(b),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,p),t.uniform1i(b.u.tGlyph,0);for(let n of[...h].sort((u,d)=>d.l.outline-u.l.outline)){if(n.a<=0)continue;let[u,d,w,T]=n.box,v=u+n.dx,l=Math.abs(n.sm)<1?0:n.sm;t.uniform4f(b.u.uBox,v,d,w,T),t.uniform4f(b.u.uCell,...n.uv),t.uniform4f(b.u.uInk,n.fill,n.l.outline?.95:0,n.a,-l),t.uniform4f(b.u.uQuad,v-Math.max(l,0),d,w+Math.abs(l),T),t.drawArrays(t.TRIANGLE_STRIP,0,4)}}}let ct=0,K=0,et=0,ft=0,j=!0;function ut(o){requestAnimationFrame(ut);let r=Math.min((o-ct)/1e3||0,.05);ct=o;let s=y.style.visibility==="hidden"?0:y.style.opacity===""?1:+y.style.opacity;if(!(!e.on||s<=0||!g)){if(at.matches){j&&(j=!1,Mt(),tt());return}e.exit=1-s,y.style.setProperty("--exit",e.exit.toFixed(3)),K+=r,!(c&&!e.busy&&K<.031)&&(kt(K),tt(),r>0&&(et+=r,++ft===50&&(et/50>.025&&W>.55&&(W*=.85,Q(),tt()),et=ft=0)),K=0)}}let Lt=o=>{let r=y.getBoundingClientRect(),s=r.width/g||1;return[((o.clientX-r.left)/s-_)/E-Dt,((o.clientY-r.top)/s-F)/E]};addEventListener("pointermove",o=>{o.pointerType==="mouse"&&(e.tx=o.clientX/innerWidth-.5,e.ty=o.clientY/innerHeight-.5,e.px=Lt(o),e.moved=performance.now())},{passive:!0});let H=null;addEventListener("pointerdown",o=>{H=[o.clientX,o.clientY,performance.now()]},{passive:!0}),addEventListener("pointerup",o=>{H&&Math.hypot(o.clientX-H[0],o.clientY-H[1])<8&&performance.now()-H[2]<350&&!o.target.closest("a, button")&&(J(),Z()),H=null},{passive:!0});let mt,At=()=>{clearTimeout(mt),mt=setTimeout(()=>{e.on&&(Q(),j=!0)},90)};new ResizeObserver(At).observe(y),at.addEventListener("change",()=>{j=!0,e.t=99}),a.addEventListener("webglcontextlost",o=>{o.preventDefault(),e.on=!1,nt()}),e.moved=-1e9;let Pt=o=>new Promise((r,s)=>{let n=new Image;n.onload=()=>n.decode?n.decode().then(()=>r(n),()=>r(n)):r(n),n.onerror=()=>s(new Error("\u4E3B\u8996\u89BA\u5716\u5C64\u8F09\u5165\u5931\u6557")),n.src=o});async function qt(){let o=["face","racket","mask"];return location.protocol!=="file:"?o.map(r=>`assets/img/hero/${r}${c?"-m":""}.webp`):(await new Promise((r,s)=>{let n=document.createElement("script");n.src="assets/img/hero/layers.js",n.onload=r,n.onerror=s,document.head.append(n)}),window.HOFIE_HERO)}let _t=document.fonts.load('900 100px "Hofie Hero"',"FASTER").catch(()=>{});qt().then(o=>Promise.all([...o.map(Pt),_t])).then(([o,r,s])=>{lt=[L(o,t.RED,!0),L(r,t.RED,!0),L(s,t.RED,!0),yt(t,o),L(Et(),t.RED)],Q(),e.on=!0,y.classList.add("ready"),requestAnimationFrame(ut)}).catch(o=>{console.error(o),nt()}),y.state=e,y.play={change:Z,blink:J}}function nt(){if(y.classList.contains("flat"))return;y.classList.add("flat");let a=new Image;a.src="assets/img/bn.webp",a.alt="Faster than the smash.",a.className="hero-flat",y.prepend(a)}if(y&&document.documentElement.classList.contains("live"))try{zt()}catch(a){console.error(a),nt()}})();
