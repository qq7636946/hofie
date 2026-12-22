(()=>{var ft=`#version 300 es
  in vec2 a; uniform vec4 uQuad; uniform vec4 uView; uniform float uH; out vec2 vP; out vec2 vA;
  void main(){                                                        // uQuad\uFF1A\u4E3B\u8996\u89BA\u5EA7\u6A19\u7684\u5DE6\u4E0A\u8207\u5BEC\u9AD8\uFF1BuView\uFF1A\u6BCF\u55AE\u4F4D\u5E7E px\u3001\u504F\u79FB\u3001\u756B\u5E03\u5BEC\uFF1BuH\uFF1A\u756B\u5E03\u9AD8
    vA = a; vP = uQuad.xy + a * uQuad.zw;
    vec2 s = (vP * uView.x + uView.yz) / vec2(uView.w, uH);
    gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.);
  }`,ut=`#version 300 es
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
  float grain(vec2 p){ return hash(floor(p * 1.1) + floor(uT * 12.) * 17.) - .5; }`,mt=`${ut}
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
  }`,ht=`${ut}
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
  }`;var R=(a,i,t,f,d,m)=>Math.exp(-((a-t)**2)/(2*d*d)-(i-f)**2/(2*m*m)),H=(a,i,t)=>{let f=Math.min(1,Math.max(0,(a-i)/(t-i)));return f*f*(3-2*f)};function qt(a,i){let t=Math.abs(a-562)/640,f=Math.abs(i-800)/900,m=500*(1-Math.min(1,t**2.3+f**2.6))**.52,T=1470-420*Math.max(0,(a-600)/520)**2.1-260*Math.max(0,(560-a)/420)**1.6;m-=210*H(i,T-20,T+85);let L=H(i,520,900)*(1-H(i,915,990)),_=34+34*H(i,640,900);return m+=(26+104*L)*Math.exp(-((a-560)**2)/(2*_*_))*H(i,470,640)*(1-H(i,920,992)),m+=40*R(a,i,560,892,58,44)+44*(R(a,i,452,925,36,32)+R(a,i,664,925,36,32)),m+=-46*R(a,i,800,545,125,62)+30*R(a,i,812,585,88,42)+24*R(a,i,830,425,150,38)-46*R(a,i,322,545,125,62),m+=34*R(a,i,925,770,120,105)-16*R(a,i,765,1010,60,120),m+=24*R(a,i,565,1120,115,26)+30*R(a,i,565,1218,100,32)-20*R(a,i,562,1163,140,9)-18*R(a,i,565,1282,110,26)+38*R(a,i,585,1375,120,62),m-=10*R(a,i,562,1050,15,40),m}function pt(a,i){let f=Math.ceil(185),d=Math.ceil(1644/8),m=new Float32Array((f+2)*(d+2));for(let h=0;h<d+2;h++)for(let p=0;p<f+2;p++)m[h*(f+2)+p]=qt((p-.5)*8,(h-.5)*8);let T=document.createElement("canvas"),L=5;T.width=f,T.height=d;let _=T.getContext("2d",{willReadFrequently:!0});_.imageSmoothingQuality="high",_.drawImage(i,0,0,f,d);let A=_.getImageData(0,0,f,d).data,P=new Float32Array(f*d),F=new Float32Array(f*d);for(let h=0;h<P.length;h++)P[h]=A[h*4]/255;for(let h=0;h<6;h++){let[p,g]=h%2?[0,1]:[1,0];for(let k=0;k<d;k++)for(let E=0;E<f;E++){let q=0;for(let S=-L;S<=L;S++)q+=P[Math.min(d-1,Math.max(0,k+S*g))*f+Math.min(f-1,Math.max(0,E+S*p))];F[k*f+E]=q/(2*L+1)}[P,F]=[F,P]}let I=new Float32Array(f*d*4);for(let h=0;h<d;h++)for(let p=0;p<f;p++){let g=(h+1)*(f+2)+p+1,k=(m[g+1]-m[g-1])/16,E=(m[g+f+2]-m[g-f-2])/16,q=Math.hypot(k,E,1);I.set([-k/q,-E/q,m[g],P[h*f+p]],(h*f+p)*4)}let X=a.createTexture();a.bindTexture(a.TEXTURE_2D,X),a.texImage2D(a.TEXTURE_2D,0,a.RGBA16F,f,d,0,a.RGBA,a.FLOAT,I);for(let[h,p]of[[a.TEXTURE_MIN_FILTER,a.LINEAR],[a.TEXTURE_MAG_FILTER,a.LINEAR],[a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE],[a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE]])a.texParameteri(a.TEXTURE_2D,h,p);return X}function xt(){let a=document.createElement("canvas");a.width=512,a.height=128;let i=a.getContext("2d");i.fillStyle="#000",i.fillRect(0,0,512,128),i.strokeStyle=i.fillStyle="#fff",i.lineCap="round";let t=7,f=()=>(t=t*16807%2147483647)/2147483647;for(let d=0;d<62;d++){let m=.06+.92*(d+f()*1.5)/63,T=m*512,L=(m-.32)*118+(f()-.5)*26,_=(16+82*Math.min(1,m*1.35)*(1-.35*Math.max(0,m-.8)/.2))*(.6+.45*f());i.globalAlpha=(.35+.6*f())*Math.min(1,.35+m*1.4);for(let A=0;A<10;A++){let P=p=>[T+L*p*p,12+_*(p-.16*p*p*p)],[F,I]=P(A/10),[X,h]=P((A+1)/10);i.lineWidth=3.4*(1-A/11),i.beginPath(),i.moveTo(F,I),i.lineTo(X,h),i.stroke()}}return i.globalAlpha=.8,i.fillRect(16,8,484,5),a}var _t=2479;var St=781,dt=[813,580],y=document.querySelector(".hero"),Z=matchMedia("(prefers-reduced-motion: reduce)"),yt=(a,i=0,t=1)=>Math.min(t,Math.max(i,a)),B=(a,i,t)=>a+(i-a)*t,O=(a,i=0,t=1)=>{let f=yt((a-i)/(t-i));return f*f*(3-2*f)},vt=a=>a>=1?1:a<=0?0:1-2**(-10*a),N=[{at:[-260,210,1330],key:1.2,amb:.25,go:[46,10]},{at:[1780,330,1120],key:1.08,amb:.19,go:[-40,16]},{at:[620,-560,1250],key:1.15,amb:.2,go:[22,26]},{at:[120,1720,1200],key:1.2,amb:.2,go:[30,-30]}];function Ft(){let a=y.querySelector(".hero-gl"),i=y.querySelector(".hero-box"),t=a.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!t)throw new Error("\u6C92\u6709 WebGL2");let f=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<700,d=(o,r)=>{let c=t.createProgram();for(let[u,w]of[[t.VERTEX_SHADER,ft],[t.FRAGMENT_SHADER,o.replace("precision highp float;",`precision highp float;
#define STEPS ${r}`)]]){let x=t.createShader(u);if(t.shaderSource(x,w),t.compileShader(x),t.attachShader(c,x),!t.getShaderParameter(x,t.COMPILE_STATUS)&&!t.isContextLost())throw new Error(t.getShaderInfoLog(x))}t.bindAttribLocation(c,0,"a"),t.linkProgram(c);let n={};for(let u=0;u<t.getProgramParameter(c,t.ACTIVE_UNIFORMS);u++){let w=t.getActiveUniform(c,u).name;n[w]=t.getUniformLocation(c,w)}return{p:c,u:n}},m=d(mt,f?7:12),T=d(ht,1);t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let L=(o,r,c)=>{let n=t.createTexture();t.bindTexture(t.TEXTURE_2D,n),t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,r===t.RED?t.R8:t.RG8,r,t.UNSIGNED_BYTE,o),c&&t.generateMipmap(t.TEXTURE_2D);for(let[u,w]of[[t.TEXTURE_MIN_FILTER,c?t.LINEAR_MIPMAP_LINEAR:t.LINEAR],[t.TEXTURE_MAG_FILTER,t.LINEAR],[t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE],[t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE]])t.texParameteri(t.TEXTURE_2D,u,w);return n},_=[...y.querySelectorAll(".hero-line")].map(o=>{let r=o.textContent;o.textContent="";let c=[...r].map(n=>{let u=document.createElement("span");return u.textContent=n,o.append(u),{c:n,s:u}}).filter(n=>n.c.trim());return{el:o,ch:c,line:o.dataset.line,outline:o.classList.contains("outline")}}),A=y.querySelector(".hero-side"),P=A.textContent;A.textContent="",A.setAttribute("role","img"),A.setAttribute("aria-label",P),[...P].forEach((o,r)=>{let c=document.createElement("span");c.textContent=o,c.style.setProperty("--i",r),o.trim()||(c.className="sp"),A.append(c)});let F=_.flatMap((o,r)=>o.ch.map((c,n)=>({...c,l:o,k:r,i:n,n:o.ch.length}))),I=.03,X=.1225*.702,h=F,p=null,g=0,k=0,E=1,q=0,S=0,C=1,G=1,tt=!1,et="";function $(){if(g=y.clientWidth,k=y.clientHeight,!g||!k)return;tt=g/k<1.1,q=i.offsetLeft,S=i.offsetTop,E=i.offsetWidth/_t,C=Math.min(Math.max(devicePixelRatio||1,f?1:1.25),2),C=Math.min(C,Math.sqrt((f?125e4:42e5)/(g*k))),a.width=Math.round(g*C*G),a.height=Math.round(k*C*G);let o=y.getBoundingClientRect(),r=o.width/y.offsetWidth||1;h=F.filter(n=>n.s.getClientRects().length);for(let n of h){let u=n.s.getBoundingClientRect(),w=n.l.el.getBoundingClientRect(),x=parseFloat(getComputedStyle(n.l.el).fontSize);n.fs=x,n.adv=u.width/r/x,n.box=[((u.left-o.left)/r-I*x-q)/E,((w.bottom-o.top)/r-.735*x-S)/E,(n.adv+X+I*2)*x/E,.77*x/E]}let c=[...new Set(h.map(n=>n.fs))].join()+"/"+C+"/"+h.length;c!==et&&(et=c,Et())}function Et(){let o=new Map;for(let s of h){let l=`${s.c}${Math.round(s.fs)}`;s.id=l,o.has(l)||o.set(l,{c:s.c,fs:s.fs*C,adv:s.adv})}let r=1,c,n,u,w=Math.min(4096,t.getParameter(t.MAX_TEXTURE_SIZE)),x=()=>{c=n=u=0;for(let s of o.values())s.f=s.fs*r,s.w=Math.ceil((s.adv+X+I*2)*s.f),s.h=Math.ceil(.77*s.f),c+s.w>w&&(c=0,n+=u+2,u=0),s.x=c,s.y=n,c+=s.w+2,u=Math.max(u,s.h);return n+u};for(;x()>w;)r*=.8;let b=document.createElement("canvas");b.width=w,b.height=n+u;let v=b.getContext("2d");v.fillStyle="#000",v.fillRect(0,0,b.width,b.height),v.globalCompositeOperation="lighter",v.textBaseline="alphabetic",v.lineJoin="miter",v.miterLimit=3;for(let s of o.values()){v.save(),v.beginPath(),v.rect(s.x,s.y,s.w,s.h),v.clip(),v.font=`900 ${s.f}px "Hofie Hero"`;let l=s.x+I*s.f,M=s.y+.735*s.f;v.fillStyle="#0f0",v.fillText(s.c,l,M),v.strokeStyle="#f00",v.lineWidth=Math.max(1.4*C*r,s.f*.0042),v.strokeText(s.c,l,M),v.restore(),s.uv=[s.x/b.width,s.y/b.height,(s.x+s.w)/b.width,(s.y+s.h)/b.height]}p&&t.deleteTexture(p),p=L(b,t.RG);for(let s of h)s.uv=o.get(s.id).uv}let e={t:0,on:!1,lamp:0,L:[...N[0].at],drift:0,key:0,amb:0,slit:2600,lid:0,blink:-1,swap:!1,next:3.4,wink:9,gaze:[0,0],look:[0,0],saccade:0,strike:0,mx:0,my:0,tx:0,ty:0,mouse:0,px:[0,0],busy:1,exit:0},W=o=>{e.blink<0&&(e.blink=0,e.swap=o)},D=.085,V=.05,ot=.24;function wt(o){let r=e.t+=o,c=N[e.lamp];e.busy=0;let n=r-.55,u=n<0?0:n<.07?.75:n<.15?.08:n<.22?.5:n<.3?.15:B(.15,1,O(n,.3,.85));if(r<2.2&&(e.busy=1),r>e.next&&(e.next=r+6+Math.random()*2,e.saccade=r+.5,e.strike=1,W(!0)),e.strike=Math.max(0,e.strike-o*.9),e.strike>0&&(e.busy=1),e.blink>=0){e.busy=1;let l=e.blink+=o;e.lid=l<D?(l/D)**1.6:l<D+V?1:1-O(l,D+V,D+V+ot),e.swap&&l>=D&&(e.swap=!1,e.lamp=(e.lamp+1)%N.length,e.drift=0,e.L=[...N[e.lamp].at],e.slit=60,e.dark=1),l>D+V+ot&&(e.blink=-1,e.lid=0,e.wink=r+2.6+Math.random()*3.4)}else r>e.wink&&W(!1);e.dark=Math.max(0,(e.dark||0)-o*3.4),e.slit=Math.min(2600,e.slit+o*(260+e.slit*7)),e.slit<2600&&(e.busy=1),e.drift+=o;let w=Math.sin(e.drift*.42)*2.4,x=c.at.map((l,M)=>M<2?l+c.go[M]*w*2.2:l);if(e.mouse>.001){let l=.82*e.mouse;x[0]=B(x[0],(e.px[0]-600)*1.5+600,l),x[1]=B(x[1],(e.px[1]-700)*1.4+700,l),x[2]=B(x[2],1240,l)}let b=1-Math.exp(-o*5);if(e.L=e.L.map((l,M)=>l+(x[M]-l)*b),e.key=c.key*u*(1-e.dark*.92)*(1+.5*e.strike*e.strike),e.amb=B(.03,c.amb,O(n,0,.9)),e.mouse>.3){let l=e.px[0]-dt[0],M=e.px[1]-dt[1],U=Math.hypot(l,M)||1,Y=Math.min(U/620,1);e.look=[l/U*Y*17,M/U*Y*8]}else r>e.saccade&&(e.saccade=r+1.1+Math.random()*2.2,e.look=Math.random()<.45?[0,0]:[(Math.random()-.5)*20,(Math.random()-.5)*7]);let v=1-Math.exp(-o*26);e.gaze=e.gaze.map((l,M)=>l+(e.look[M]-l)*v),Math.hypot(e.look[0]-e.gaze[0],e.look[1]-e.gaze[1])>.4&&(e.busy=1),e.mx+=(e.tx-e.mx)*(1-Math.exp(-o*4)),e.my+=(e.ty-e.my)*(1-Math.exp(-o*4)),Math.abs(e.tx-e.mx)+Math.abs(e.ty-e.my)>.004&&(e.busy=1),performance.now()-e.moved>3200?e.mouse+=-e.mouse*(1-Math.exp(-o*1.2)):e.mouse+=(1-e.mouse)*(1-Math.exp(-o*6));let s=e.exit;s>0&&(e.busy=1);for(let l of h){let M=(l.l.outline?.62:l.k?.42:.12)+(l.k||l.l.outline?.05:.032)*l.i,U=vt((r-M)/(l.l.outline?1.1:.85)),Y=l.l.line==="smash"?1:-1,Lt=l.l.outline?620:1500,At=l.dx||0,Pt=s*s*(900+l.i*90);l.dx=Y*Lt*(1-U)+Pt*(l.l.outline?-.4:1),l.sm=yt((l.dx-At)*1.9*Math.min(1,.0167/Math.max(o,.004)),-420,420),l.a=Math.min(1,U*2.2),Math.abs(l.sm)>1&&(e.busy=1);let ct=e.strike;l.fill=l.l.outline?l.l.line==="smash"?O(ct,0,.45)*O(1-ct,0,.15):0:1}}function gt(){Object.assign(e,{t:99,key:1,amb:N[0].amb,lid:0,slit:2600,L:[N[0].at[0]+60,N[0].at[1],N[0].at[2]],gaze:[0,0],mx:0,my:0});for(let o of F)Object.assign(o,{dx:0,sm:0,a:1,fill:o.l.outline?0:1})}let at=null;function nt(){let o=C*G;t.viewport(0,0,a.width,a.height);let r=[-e.mx*26+Math.sin(e.t*.7)*2.2,-e.my*18+Math.cos(e.t*.55)*2.6],c=n=>{t.useProgram(n.p);let u=n.u;t.uniform4f(u.uView,E*o,q*o,S*o,a.width),t.uniform1f(u.uH,a.height),t.uniform3f(u.uL,...e.L),t.uniform1f(u.uKey,e.key),t.uniform1f(u.uAmb,e.amb),t.uniform1f(u.uT,Z.matches?0:e.t),t.uniform2f(u.uPar,...r),t.uniform1f(u.uSlit,e.slit),t.uniform1f(u.uVeil,1)};if(t.disable(t.BLEND),c(m),at.forEach((n,u)=>{t.activeTexture(t.TEXTURE0+u),t.bindTexture(t.TEXTURE_2D,n)}),["tFace","tRacket","tMask","tRelief","tLash"].forEach((n,u)=>t.uniform1i(m.u[n],u)),t.uniform2f(m.u.uGaze,...e.gaze),t.uniform1f(m.u.uLid,e.lid),t.uniform1f(m.u.uIn,vt(e.t/.95)),t.uniform1f(m.u.uTall,tt?1:0),t.uniform4f(m.u.uQuad,-q/E,-S/E,g/E,k/E),t.drawArrays(t.TRIANGLE_STRIP,0,4),!e.plain){t.enable(t.BLEND),c(T),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,p),t.uniform1i(T.u.tGlyph,0);for(let n of[...h].sort((u,w)=>w.l.outline-u.l.outline)){if(n.a<=0)continue;let[u,w,x,b]=n.box,v=u+n.dx,s=Math.abs(n.sm)<1?0:n.sm;t.uniform4f(T.u.uBox,v,w,x,b),t.uniform4f(T.u.uCell,...n.uv),t.uniform4f(T.u.uInk,n.fill,n.l.outline?.95:0,n.a,-s),t.uniform4f(T.u.uQuad,v-Math.max(s,0),w,x+Math.abs(s),b),t.drawArrays(t.TRIANGLE_STRIP,0,4)}}}let it=0,K=0,Q=0,st=0,j=!0;function rt(o){requestAnimationFrame(rt);let r=Math.min((o-it)/1e3||0,.05);it=o;let c=y.style.visibility==="hidden"?0:y.style.opacity===""?1:+y.style.opacity;if(!(!e.on||c<=0||!g)){if(Z.matches){j&&(j=!1,gt(),nt());return}e.exit=1-c,y.style.setProperty("--exit",e.exit.toFixed(3)),K+=r,!(f&&!e.busy&&K<.031)&&(wt(K),nt(),r>0&&(Q+=r,++st===50&&(Q/50>.025&&G>.55&&(G*=.85,$()),Q=st=0)),K=0)}}let Tt=o=>{let r=y.getBoundingClientRect(),c=r.width/g||1;return[((o.clientX-r.left)/c-q)/E-St,((o.clientY-r.top)/c-S)/E]};addEventListener("pointermove",o=>{o.pointerType==="mouse"&&(e.tx=o.clientX/innerWidth-.5,e.ty=o.clientY/innerHeight-.5,e.px=Tt(o),e.moved=performance.now())},{passive:!0});let z=null;addEventListener("pointerdown",o=>{z=[o.clientX,o.clientY,performance.now()]},{passive:!0}),addEventListener("pointerup",o=>{z&&Math.hypot(o.clientX-z[0],o.clientY-z[1])<8&&performance.now()-z[2]<350&&!o.target.closest("a, button")&&W(!0),z=null},{passive:!0});let lt,bt=()=>{clearTimeout(lt),lt=setTimeout(()=>{e.on&&($(),j=!0)},90)};new ResizeObserver(bt).observe(y),Z.addEventListener("change",()=>{j=!0,e.t=99}),a.addEventListener("webglcontextlost",o=>{o.preventDefault(),e.on=!1,J()}),e.moved=-1e9;let Rt=o=>new Promise((r,c)=>{let n=new Image;n.onload=()=>n.decode?n.decode().then(()=>r(n),()=>r(n)):r(n),n.onerror=()=>c(new Error("\u4E3B\u8996\u89BA\u5716\u5C64\u8F09\u5165\u5931\u6557")),n.src=o});async function kt(){let o=["face","racket","mask"];return location.protocol!=="file:"?o.map(r=>`assets/img/hero/${r}${f?"-m":""}.webp`):(await new Promise((r,c)=>{let n=document.createElement("script");n.src="assets/img/hero/layers.js",n.onload=r,n.onerror=c,document.head.append(n)}),window.HOFIE_HERO)}let Mt=document.fonts.load('900 100px "Hofie Hero"',"FASTER").catch(()=>{});kt().then(o=>Promise.all([...o.map(Rt),Mt])).then(([o,r,c])=>{at=[L(o,t.RED,!0),L(r,t.RED,!0),L(c,t.RED,!0),pt(t,o),L(xt(),t.RED)],$(),e.on=!0,y.classList.add("ready"),requestAnimationFrame(rt)}).catch(o=>{console.error(o),J()}),y.state=e,y.play={blink:W}}function J(){if(y.classList.contains("flat"))return;y.classList.add("flat");let a=new Image;a.src="assets/img/bn.webp",a.alt="Faster than the smash.",a.className="hero-flat",y.prepend(a)}if(y&&document.documentElement.classList.contains("live"))try{Ft()}catch(a){console.error(a),J()}})();
