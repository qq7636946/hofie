(()=>{var Et=`#version 300 es
  in vec2 a; uniform vec4 uQuad; uniform vec4 uView; uniform float uH; out vec2 vP; out vec2 vA;
  void main(){                                                        // uQuad\uFF1A\u4E3B\u8996\u89BA\u5EA7\u6A19\u7684\u5DE6\u4E0A\u8207\u5BEC\u9AD8\uFF1BuView\uFF1A\u6BCF\u55AE\u4F4D\u5E7E px\u3001\u504F\u79FB\u3001\u756B\u5E03\u5BEC\uFF1BuH\uFF1A\u756B\u5E03\u9AD8
    vA = a; vP = uQuad.xy + a * uQuad.zw;
    vec2 s = (vP * uView.x + uView.yz) / vec2(uView.w, uH);
    gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.);
  }`,gt=`#version 300 es
  precision highp float;
  in vec2 vP; in vec2 vA; out vec4 o;
  uniform vec3 uL; uniform float uKey, uAmb, uT; uniform vec2 uPar; uniform float uSweep;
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
  const vec3 LIME = vec3(.62, 1., .06), TEAL = vec3(.05, .80, .66), GOLD = vec3(1., .50, .11);
  float grain(vec2 p){ return hash(floor(p * 1.1) + floor(uT * 12.) * 17.) - .5; }`,bt=`${gt}
  uniform sampler2D tFace, tRacket, tMask, tRelief, tLash;
  uniform vec2 uGaze, uSize; uniform float uLid, uIn, uTall, uGlow, uOut; uniform vec4 uGrid;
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
  /** \u81C9\u548C\u982D\u9AEE\u7684\u53F3\u5074\u8F2A\u5ED3\uFF1A\u6BCF 100 \u55AE\u4F4D\u4E00\u9EDE\uFF0C\u56DE\u50B3\u90A3\u500B\u9AD8\u5EA6\u7684 x */
  const float EDGE[19] = float[19](1205., 1212., 1228., 1236., 1222., 1200., 1186., 1130., 1096., 1050., 1010., 970., 926., 880., 840., 797., 748., 700., 650.);
  float contour(float y){
    float t = clamp(y / 100., 0., 16.99); int i = int(t); float f = t - float(i), a = EDGE[max(i - 1, 0)], b = EDGE[i], c = EDGE[i + 1], d = EDGE[i + 2];
    return b + .5 * f * (c - a + f * (2. * a - 5. * b + 4. * c - d + f * (3. * (b - c) + d - a)));
  }

  void main(){
    vec2 p = vP, q = p - vec2(OX, 0.);
    // \u5E95\uFF1A\u5DE6\u4E0A\u4E00\u7247\u975B\u85CD\uFF0C\u53F3\u908A\u4E00\u9EDE\u85CD\u7DA0\uFF0C\u5176\u9918\u63A5\u8FD1\u9ED1
    vec2 g1 = (vA - vec2(.02, .06)) / vec2(uTall > 0. ? 1.0 : .62, .92), g2 = (vA - vec2(1.02, .66)) / vec2(uTall > 0. ? .9 : .44, .62);
    vec3 col = vec3(.020, .022, .036) + vec3(.080, .078, .40) * exp(-dot(g1, g1) * 1.7) * (.55 + .45 * uIn) + vec3(.0, .085, .115) * exp(-dot(g2, g2) * 1.7);

    // \u7403\u62CD\u7684\u6846\uFF1A\u96E2\u6846\u591A\u9060\uFF08\u55AE\u4F4D\u7D04\u7B49\u65BC\u4E3B\u8996\u89BA\u5EA7\u6A19\uFF09\u3001\u984F\u8272\u5F9E\u4E0A\u7AEF\u7684\u840A\u59C6\u8F49\u5230\u4E0B\u9762\u7684\u9752\u7DA0
    vec2 qr = q - uPar, dr = qr - vec2(409.8, 693.1), er = vec2(dr.x * -.97182 + dr.y * .23573, dr.x * -.23573 + dr.y * -.97182) / vec2(558.9, 752.3);
    float r1 = length(er), dist = (r1 - 1.) * mix(560., 750., smoothstep(.2, .9, abs(er.y) / max(r1, .01))), way = clamp((q.y - 60.) / 1330., 0., 1.);
    float sl = q.x + .4424 * q.y - 661.;                               // \u5716\u5C64\u5DE6\u908A\u659C\u659C\u88C1\u6389\u7684\u5730\u65B9\uFF1A0 = \u88C1\u5207\u7DDA\uFF0C\u5F80\u53F3\u8B8A\u5927\u3002\u6240\u6709\u6771\u897F\u90FD\u5728\u9019\u88E1\u6162\u6162\u6C89\u9032\u6697\u8655
    vec3 neon = mix(LIME, TEAL, smoothstep(.08, .86, way));
    float tube = smoothstep(130., 560., sl + 120. * way) * smoothstep(1.32, 1.12, q.y / 1070.) * uGlow, run = exp(-pow((way - mix(-.25, 1.25, uSweep)) / .13, 2.));      // run\uFF1A\u4E00\u6BB5\u6BD4\u8F03\u4EAE\u7684\u5149\u6CBF\u8457\u6846\u8D70\u904E\u53BB
    float ad = abs(dist);

    float sil = 0., face = smoothstep(-110., 330., sl);
    vec2 qf = q + uPar * .22;                                         // \u81C9\u5728\u7403\u62CD\u5F8C\u9762\uFF0C\u79FB\u52D5\u5F97\u6BD4\u8F03\u5C11
    float dE = contour(qf.y) - qf.x; sil = smoothstep(-8., 20., dE); face *= sil;
    if (face > 0.) {
      vec4 R = texture(tRelief, qf / FS); float lid, glint, a = skin(qf, lid, glint);
      vec2 e = vec2(1.6, 0.); vec2 d = vec2(Fl(qf + e.xy, 1.) - Fl(qf - e.xy, 1.), Fl(qf + e.yx, 1.) - Fl(qf - e.yx, 1.));
      vec3 N = vec3(R.xy, 0.); N.xy += clamp(d * 1.25, -.2, .2) * (1. - .6 * lid); N.y += .10 * lid; N.z = sqrt(max(1. - dot(N.xy, N.xy), .05)); N = normalize(N);
      vec3 P = vec3(qf, R.z), L = uL - P; float D = length(L); L /= D;
      float hair = smoothstep(.10, .24, R.w);
      float nl = sat(dot(N, L) * .9 + .1), att = min(pow(1450. / D, 2.), 1.35);
      float key = uKey * nl * att * mix(1., selfShadow(P, L), .9) * netShadow(P);
      key *= mix(.34, 1., smoothstep(0., 250., dE));                     // \u4E3B\u5149\u5230\u81C9\u7684\u8F2A\u5ED3\u524D\u5C31\u6536\u6389\uFF0C\u628A\u908A\u7DE3\u7559\u7D66\u91D1\u6A58\u8272\u7684\u5149
      key = key < .72 ? key : .72 + .34 * (1. - exp(-(key - .72) / .34));   // \u6ED1\u9F20\u628A\u71C8\u5E36\u5230\u81C9\u9830\u65C1\u908A\u6642\u4E5F\u4E0D\u6703\u7167\u6210\u4E00\u7247\u767D
      float flat_ = a * pow(.42 / max(R.w, .10), .42 * hair);           // \u58D3\u5E73\u539F\u5716\u7684\u660E\u6697
      vec3 Hv = normalize(L + vec3(0., 0., 1.)); float sp = pow(sat(dot(N, Hv)), 22.) * .16 * hair;
      float c = flat_ * (uAmb * (.55 + .45 * N.z) + 1.02 * key) + sp * key + glint * .75 * (.25 + .75 * min(uKey, 1.));
      c = c < .62 ? c : .62 + .33 * (1. - exp(-(c - .62) / .33));          // \u4EAE\u90E8\u67D4\u548C\u6536\u5C3E
      // \u4E0A\u8272\uFF1A\u6697\u90E8\u975B\u85CD\u3001\u4E2D\u9593\u8ABF\u85CD\u7DA0\u3001\u4EAE\u90E8\u63A5\u8FD1\u767D
      vec3 tone = mix(vec3(.22, .20, 1.05), vec3(.20, .62, .95), smoothstep(.03, .26, c)); tone = mix(tone, vec3(.90, 1., .97), smoothstep(.18, .66, c));
      vec3 f = c * tone;
      // \u71C8\u7BA1\u7167\u5728\u81C9\u4E0A\uFF1A\u96E2\u6846\u8D8A\u8FD1\u8D8A\u4EAE\uFF0C\u671D\u6846\u7684\u90A3\u4E00\u9762\u6BD4\u8F03\u4EAE
      vec2 to = -normalize(er * vec2(558.9, 752.3)) * sign(dist); vec2 dirR = vec2(to.x * -.97182 + to.y * -.23573, to.x * .23573 + to.y * -.97182);
      float wrap = .55 + .45 * dot(N.xy, dirR) + .25 * N.z;
      f += flat_ * neon * (exp(-ad / 70.) * .62 + exp(-ad / 260.) * .30) * wrap * tube * (1. + .5 * run);
      // \u91D1\u6A58\u7684\u8F2A\u5ED3\u5149\uFF1A\u81C9\u9830\u5230\u4E0B\u5DF4\u4E00\u9053\uFF0C\u982D\u9AEE\u53EA\u4EAE\u5728\u9AEE\u7D72\u4E0A
      float low = smoothstep(560., 790., qf.y) * smoothstep(1500., 1330., qf.y), rim = exp(-max(dE - 10., 0.) / 30.) * low + exp(-max(dE, 0.) / 95.) * .30 * low;
      f += GOLD * (rim * (.18 + 1.35 * flat_) + a * exp(-max(dE, 0.) / 120.) * (1. - low) * 1.1) * uGlow;
      col = mix(col, f, face);
    }
    // \u7403\u62CD\uFF1A\u7DDA\u8207\u6846\u7684\u672C\u9AD4\u5F88\u6697\uFF0C\u9760\u8FD1\u71C8\u7BA1\u7684\u5730\u65B9\u88AB\u67D3\u4EAE
    float m = texture(tMask, qr / FS).r * smoothstep(60., 400., sl);
    if (m > .003) {
      float r = texture(tRacket, qr / FS).r; vec3 Pr = vec3(qr, ZR); vec3 Lr = uL - Pr; float at = min(pow(1300. / length(Lr), 2.), 1.8);
      float kr = uKey * at * (.35 + .65 * sat(Lr.z / length(Lr) * 1.3)), rimk = smoothstep(.965, .99, r1);
      vec3 b = vec3(r) * (uAmb * 1.5 + mix(.66, .55, rimk) * kr) * vec3(.80, .95, 1.10) + neon * (.12 + r) * exp(-ad / 95.) * .85 * tube;
      col = mix(col, b, m);
    }
    // \u71C8\u7BA1\uFF1A\u767D\u71B1\u7684\u82AF\u3001\u5F69\u8272\u7684\u908A\u3001\u5F80\u5916\u6563\u958B\u7684\u5149
    vec3 beam = mix(neon, vec3(1.), .62) * smoothstep(8.5, 3., ad) + neon * (exp(-ad / 9.) * .95 + exp(-ad / 38.) * .26 + exp(-ad / 150.) * .085);
    col = 1. - (1. - min(col, 1.)) * (1. - min(beam * tube * (.80 + .55 * run), 1.));

    // \u76F4\u5F0F\u756B\u9762\u6A19\u984C\u58D3\u5728\u81C9\u7684\u4E0B\u534A\u90E8\uFF0C\u5E95\u90E8\u58D3\u6697\uFF1B\u6A6B\u5F0F\u53EA\u5728\u6700\u4E0B\u7DE3\u6536\u4E00\u9EDE
    col *= 1. - mix(.45 * smoothstep(.70, 1., vA.y), .80 * smoothstep(.40, .78, vA.y), uTall);
    col += grain(p) * .013;
    // \u5F80\u4E0B\u6372\uFF1A\u7167\u8457\u7248\u9762\u7684\u683C\u5B50\uFF0C\u4E00\u683C\u4E00\u683C\u6697\u4E0B\u53BB\u3002\u5C11\u6578\u5E7E\u683C\u5148\u4EAE\u4E00\u4E0B\u6A44\u6B16\u7DA0\u5230\u9752\u7DA0\u518D\u6697
    if (uOut > 0.) {
      vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y), id = floor((px - uGrid.xy) / uGrid.zw), in_ = fract((px - uGrid.xy) / uGrid.zw);
      float h = hash(id * 7.13 + 3.7), h2 = hash(id * 3.91 + 11.3), k = smoothstep(h * .72, h * .72 + .28, uOut);
      vec3 cell = mix(vec3(.30, .38, .05), vec3(.03, .26, .30), sat(in_.x * .35 + in_.y * .75));
      col = mix(mix(col, cell, step(.70, h2) * smoothstep(0., .45, k) * .9), vec3(0.), smoothstep(.30, 1., k));
    }
    o = vec4(max(col, 0.), 1.);
  }`,Tt=`${gt}
  uniform sampler2D tGlyph; uniform vec4 uCell; uniform vec4 uBox;    // uCell\uFF1A\u8CBC\u5716\u4E0A\u7684\u4F4D\u7F6E\uFF1BuBox\uFF1A\u5B57\u5728\u4E3B\u8996\u89BA\u5EA7\u6A19\u7684\u4F4D\u7F6E
  uniform vec4 uInk;                                                  // \u6F38\u5C64\u7684\u8D77\u9EDE\u8207\u5BEC\u5EA6\uFF08\u5BEC\u5EA6 0 = \u767D\u5B57\uFF09\u3001\u900F\u660E\u5EA6\u3001\u62D6\u5F71\u9577\u5EA6
  float pick(vec2 p){ vec2 t = (p - uBox.xy) / uBox.zw; if (t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) return 0.; return texture(tGlyph, mix(uCell.xy, uCell.zw, t)).r; }
  void main(){
    float s = 0., sm = uInk.w;
    if (abs(sm) < 1.) s = pick(vP);
    else { float n = 0.; for (int i = 0; i < 14; i++) { float t = (float(i) + hash(gl_FragCoord.xy) * .9) / 14., k = 1. - t * .85; s += pick(vP - vec2(sm * t, 0.)) * k; n += k; } s /= n * mix(.8, 1.25, smoothstep(60., 320., abs(sm))); s = min(s, 1.); }
    float a = s * uInk.z; if (a < .003) discard;
    vec3 col = vec3(.985, .995, 1.);
    if (uInk.y > 0.) { float t = sat((vP.x - uInk.x) / uInk.y); col = mix(vec3(.72, 1., .10), vec3(.17, .84, .73), smoothstep(.0, 1., t)); col = mix(col, vec3(.94, 1., .86), .55 * exp(-pow((t - mix(-.4, 1.4, uSweep)) / .16, 2.))); }
    o = vec4(col + grain(vP) * .01, 1.) * a;
  }`;var M=(a,i,e,f,x,m)=>Math.exp(-((a-e)**2)/(2*x*x)-(i-f)**2/(2*m*m)),B=(a,i,e)=>{let f=Math.min(1,Math.max(0,(a-i)/(e-i)));return f*f*(3-2*f)};function Gt(a,i){let e=Math.abs(a-562)/640,f=Math.abs(i-800)/900,m=500*(1-Math.min(1,e**2.3+f**2.6))**.52,k=1470-420*Math.max(0,(a-600)/520)**2.1-260*Math.max(0,(560-a)/420)**1.6;m-=210*B(i,k-20,k+85);let L=B(i,520,900)*(1-B(i,915,990)),A=34+34*B(i,640,900);return m+=(26+104*L)*Math.exp(-((a-560)**2)/(2*A*A))*B(i,470,640)*(1-B(i,920,992)),m+=40*M(a,i,560,892,58,44)+44*(M(a,i,452,925,36,32)+M(a,i,664,925,36,32)),m+=-46*M(a,i,800,545,125,62)+30*M(a,i,812,585,88,42)+24*M(a,i,830,425,150,38)-46*M(a,i,322,545,125,62),m+=34*M(a,i,925,770,120,105)-16*M(a,i,765,1010,60,120),m+=24*M(a,i,565,1120,115,26)+30*M(a,i,565,1218,100,32)-20*M(a,i,562,1163,140,9)-18*M(a,i,565,1282,110,26)+38*M(a,i,585,1375,120,62),m-=10*M(a,i,562,1050,15,40),m}function kt(a,i){let f=Math.ceil(185),x=Math.ceil(1644/8),m=new Float32Array((f+2)*(x+2));for(let d=0;d<x+2;d++)for(let p=0;p<f+2;p++)m[d*(f+2)+p]=Gt((p-.5)*8,(d-.5)*8);let k=document.createElement("canvas"),L=5;k.width=f,k.height=x;let A=k.getContext("2d",{willReadFrequently:!0});A.imageSmoothingQuality="high",A.drawImage(i,0,0,f,x);let S=A.getImageData(0,0,f,x).data,_=new Float32Array(f*x),N=new Float32Array(f*x);for(let d=0;d<_.length;d++)_[d]=S[d*4]/255;for(let d=0;d<6;d++){let[p,F]=d%2?[0,1]:[1,0];for(let T=0;T<x;T++)for(let R=0;R<f;R++){let y=0;for(let I=-L;I<=L;I++)y+=_[Math.min(x-1,Math.max(0,T+I*F))*f+Math.min(f-1,Math.max(0,R+I*p))];N[T*f+R]=y/(2*L+1)}[_,N]=[N,_]}let P=new Float32Array(f*x*4);for(let d=0;d<x;d++)for(let p=0;p<f;p++){let F=(d+1)*(f+2)+p+1,T=(m[F+1]-m[F-1])/16,R=(m[F+f+2]-m[F-f-2])/16,y=Math.hypot(T,R,1);P.set([-T/y,-R/y,m[F],_[d*f+p]],(d*f+p)*4)}let z=a.createTexture();a.bindTexture(a.TEXTURE_2D,z),a.texImage2D(a.TEXTURE_2D,0,a.RGBA16F,f,x,0,a.RGBA,a.FLOAT,P);for(let[d,p]of[[a.TEXTURE_MIN_FILTER,a.LINEAR],[a.TEXTURE_MAG_FILTER,a.LINEAR],[a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE],[a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE]])a.texParameteri(a.TEXTURE_2D,d,p);return z}function Mt(){let a=document.createElement("canvas");a.width=512,a.height=128;let i=a.getContext("2d");i.fillStyle="#000",i.fillRect(0,0,512,128),i.strokeStyle=i.fillStyle="#fff",i.lineCap="round";let e=7,f=()=>(e=e*16807%2147483647)/2147483647;for(let x=0;x<62;x++){let m=.06+.92*(x+f()*1.5)/63,k=m*512,L=(m-.32)*118+(f()-.5)*26,A=(16+82*Math.min(1,m*1.35)*(1-.35*Math.max(0,m-.8)/.2))*(.6+.45*f());i.globalAlpha=(.35+.6*f())*Math.min(1,.35+m*1.4);for(let S=0;S<10;S++){let _=p=>[k+L*p*p,12+A*(p-.16*p*p*p)],[N,P]=_(S/10),[z,d]=_((S+1)/10);i.lineWidth=3.4*(1-S/11),i.beginPath(),i.moveTo(N,P),i.lineTo(z,d),i.stroke()}}return i.globalAlpha=.8,i.fillRect(16,8,484,5),a}var zt=2479;var Xt=781,Rt=[813,580],E=document.querySelector(".hero"),st=matchMedia("(prefers-reduced-motion: reduce)"),Lt=(a,i=0,e=1)=>Math.min(e,Math.max(i,a)),X=(a,i,e)=>a+(i-a)*e,D=(a,i=0,e=1)=>{let f=Lt((a-i)/(e-i));return f*f*(3-2*f)},ct=a=>a>=1?1:a<=0?0:1-2**(-10*a),G=[{at:[-260,210,1330],key:1.2,amb:.25,go:[46,10]},{at:[1560,250,1330],key:.74,amb:.2,go:[-30,16]},{at:[620,-560,1250],key:1.15,amb:.2,go:[22,26]},{at:[120,1720,1200],key:1.2,amb:.2,go:[30,-30]}];function Ut(){let a=E.querySelector(".hero-gl"),i=E.querySelector(".hero-box"),e=a.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!e)throw new Error("\u6C92\u6709 WebGL2");let f=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<700,x=(o,r)=>{let l=e.createProgram();for(let[u,s]of[[e.VERTEX_SHADER,Et],[e.FRAGMENT_SHADER,o.replace("precision highp float;",`precision highp float;
#define STEPS ${r}`)]]){let g=e.createShader(u);if(e.shaderSource(g,s),e.compileShader(g),e.attachShader(l,g),!e.getShaderParameter(g,e.COMPILE_STATUS)&&!e.isContextLost())throw new Error(e.getShaderInfoLog(g))}e.bindAttribLocation(l,0,"a"),e.linkProgram(l);let n={};for(let u=0;u<e.getProgramParameter(l,e.ACTIVE_UNIFORMS);u++){let s=e.getActiveUniform(l,u).name;n[s]=e.getUniformLocation(l,s)}return{p:l,u:n}},m=x(bt,f?7:12),k=x(Tt,1);e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);let L=(o,r,l)=>{let n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,r===e.RED?e.R8:e.RG8,r,e.UNSIGNED_BYTE,o),l&&e.generateMipmap(e.TEXTURE_2D);for(let[u,s]of[[e.TEXTURE_MIN_FILTER,l?e.LINEAR_MIPMAP_LINEAR:e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,u,s);return n},A=document.createElement("canvas").getContext("2d"),S='"Hofie Tall"',_=[...E.querySelectorAll(".hero-line")].map((o,r)=>({el:o,k:r,txt:o.textContent.toUpperCase(),bold:o.classList.contains("glow")})),N=_.flatMap(o=>[...o.txt].map((r,l)=>({c:r,i:l,l:o,k:o.k})).filter(r=>r.c.trim())),P=.03,z=.72,d=E.querySelector(".hero-side"),p=N,F=null,T=0,R=0,y=1,I=0,$=0,C=1,U=1,ft=!1,ut="",J=[0,0,100,100];function tt(){if(T=E.clientWidth,R=E.clientHeight,!T||!R)return;ft=T/R<1.1,I=i.offsetLeft,$=i.offsetTop,y=i.offsetWidth/zt,C=Math.min(Math.max(devicePixelRatio||1,f?1:1.25),2),C=Math.min(C,Math.sqrt((f?125e4:42e5)/(T*R))),a.width=Math.round(T*C*U),a.height=Math.round(R*C*U);let o=E.getBoundingClientRect(),r=o.width/E.offsetWidth||1,l=getComputedStyle(document.documentElement),n=s=>parseFloat(l.getPropertyValue(s))||0;J=[n("--pad"),n("--bar"),n("--cw")||100,n("--rh")||100].map(s=>s*C*U);for(let s of _){let g=s.el.getBoundingClientRect(),w=getComputedStyle(s.el);if(s.on=g.width>0,!s.on)continue;s.fs=parseFloat(w.fontSize),s.wt=w.fontWeight,A.font=`${s.wt} ${s.fs}px ${S}`;let v=(g.left-o.left)/r,c=(g.bottom-o.top)/r;s.x=(v-I)/y,s.w=A.measureText(s.txt).width/y;for(let b of N)if(b.l===s){let K=A.measureText(b.c).width,it=v+A.measureText(s.txt.slice(0,b.i+1)).width-K;b.fs=s.fs,b.adv=K/s.fs,b.box=[(it-P*s.fs-I)/y,(c-(z+P)*s.fs-$)/y,(b.adv+P*2)*s.fs/y,(z+P*2)*s.fs/y]}}p=N.filter(s=>s.l.on);let u=_.map(s=>s.on?s.fs+s.wt:0).join()+"/"+C;u!==ut&&(ut=u,At())}function At(){let o=new Map;for(let c of p){let b=c.id=`${c.c}${Math.round(c.fs)}${c.l.wt}`;o.has(b)||o.set(b,{c:c.c,wt:c.l.wt,fs:c.fs*C,adv:c.adv})}let r=1,l,n,u,s=Math.min(4096,e.getParameter(e.MAX_TEXTURE_SIZE)),g=()=>{l=n=u=0;for(let c of o.values())c.f=c.fs*r,c.w=Math.ceil((c.adv+P*2)*c.f),c.h=Math.ceil((z+P*2)*c.f),l+c.w>s&&(l=0,n+=u+2,u=0),c.x=l,c.y=n,l+=c.w+2,u=Math.max(u,c.h);return n+u};for(;g()>s;)r*=.8;let w=document.createElement("canvas");w.width=s,w.height=n+u;let v=w.getContext("2d");v.fillStyle="#000",v.fillRect(0,0,w.width,w.height),v.fillStyle="#fff",v.textBaseline="alphabetic";for(let c of o.values())v.save(),v.beginPath(),v.rect(c.x,c.y,c.w,c.h),v.clip(),v.font=`${c.wt} ${c.f}px ${S}`,v.fillText(c.c,c.x+P*c.f,c.y+(z+P)*c.f),v.restore(),c.uv=[c.x/w.width,c.y/w.height,(c.x+c.w)/w.width,(c.y+c.h)/w.height];F&&e.deleteTexture(F),F=L(w,e.RED);for(let c of p)c.uv=o.get(c.id).uv}let t={t:0,on:!1,lamp:0,L:[...G[0].at],drift:0,key:0,amb:0,glow:0,sweep:1,lid:0,blink:-1,wink:2.6,next:3.4,move:1,base:[...G[0].at],from:G[0],gaze:[0,0],look:[0,0],saccade:0,mx:0,my:0,tx:0,ty:0,mouse:0,px:[0,0],busy:1,exit:0},_t=2.8,et=()=>{let o=G[t.lamp],r=D(t.move);t.from={at:[...t.base],key:X(t.from.key,o.key,r),amb:X(t.from.amb,o.amb,r)},t.lamp=(t.lamp+1)%G.length,t.move=0,t.drift=0,t.sweep=0},ot=()=>{t.blink<0&&(t.blink=0)},O=.085,V=.05,mt=.24;function Pt(o){let r=t.t+=o,l=G[t.lamp];t.busy=0;let n=r-.45,u=D(n,0,1.1);r<2.2&&(t.busy=1),r>t.next&&(t.next=r+7+Math.random()*2,et()),t.sweep<1&&(t.sweep=Math.min(1,t.sweep+o/2.6),t.busy=1),t.glow=D(r,.15,1.7),t.move<1&&(t.move=Math.min(1,t.move+o/_t),t.busy=1);let s=t.move*t.move*t.move*(t.move*(t.move*6-15)+10),g=l.at.map((h,q)=>X(t.from.at[q],h,s)),w=X(t.from.key,l.key,s),v=X(t.from.amb,l.amb,s);if(t.blink>=0){t.busy=1;let h=t.blink+=o;t.lid=h<O?(h/O)**1.6:h<O+V?1:1-D(h,O+V,O+V+mt),h>O+V+mt&&(t.blink=-1,t.lid=0,t.wink=r+2.6+Math.random()*3.4)}else r>t.wink&&ot();t.drift+=o;let c=Math.sin(t.drift*.42)*2.4,b=g.map((h,q)=>q<2?h+l.go[q]*c*2.2*s:h);if(t.base=[...b],t.mouse>.001){let h=.82*t.mouse;b[0]=X(b[0],(t.px[0]-600)*1.5+600,h),b[1]=X(b[1],(t.px[1]-700)*1.4+700,h),b[2]=X(b[2],1240,h)}let K=1-Math.exp(-o*5);if(t.L=t.L.map((h,q)=>h+(b[q]-h)*K),t.key=w*u,t.amb=X(.03,v,D(n,0,1.1)),t.mouse>.3){let h=t.px[0]-Rt[0],q=t.px[1]-Rt[1],W=Math.hypot(h,q)||1,Z=Math.min(W/620,1);t.look=[h/W*Z*17,q/W*Z*8]}else r>t.saccade&&(t.saccade=r+1.1+Math.random()*2.2,t.look=Math.random()<.45?[0,0]:[(Math.random()-.5)*20,(Math.random()-.5)*7]);let it=1-Math.exp(-o*26);t.gaze=t.gaze.map((h,q)=>h+(t.look[q]-h)*it),Math.hypot(t.look[0]-t.gaze[0],t.look[1]-t.gaze[1])>.4&&(t.busy=1),t.mx+=(t.tx-t.mx)*(1-Math.exp(-o*4)),t.my+=(t.ty-t.my)*(1-Math.exp(-o*4)),Math.abs(t.tx-t.mx)+Math.abs(t.ty-t.my)>.004&&(t.busy=1),performance.now()-t.moved>3200?t.mouse+=-t.mouse*(1-Math.exp(-o*1.2)):t.mouse+=(1-t.mouse)*(1-Math.exp(-o*6));let Q=t.exit;Q>0&&(t.busy=1);for(let h of p){let q=.12+.26*h.k+.032*h.i,W=ct((r-q)/.9),Z=h.l.bold?1:-1,Ct=h.dx||0;h.dx=Z*1500*(1-W)+Q*Q*(900+h.i*90),h.sm=Lt((h.dx-Ct)*1.9*Math.min(1,.0167/Math.max(o,.004)),-420,420),h.a=Math.min(1,W*2.2)*(1-D(Q,.55,1)),Math.abs(h.sm)>1&&(t.busy=1)}}let at=document.querySelector(".squad"),ht=[{el:at?.querySelector(".far"),at:.55,from:[.55,.1],out:[.9,.25],par:.5,sway:.012,op:.6},{el:at?.querySelector(".near"),at:.3,from:[.42,.55],out:[-.75,-1.05],par:1.1,sway:.022,op:1},{el:at?.querySelector(".birdie"),at:.62,from:[-.5,-.45],out:[-1.6,-1.5],par:1.7,sway:.035,op:1}].filter(o=>o.el);function pt(o){let r=J[3]/(C*U),l=t.exit;ht.forEach((n,u)=>{let s=o?1:ct((t.t-n.at)/1.25),g=o?0:l*l,w=o?0:Math.sin(t.t*.9+u*1.9)*n.sway*s,v=(n.from[0]*(1-s)+n.out[0]*g)*r-(o?0:t.mx*22*n.par),c=(n.from[1]*(1-s)+n.out[1]*g+w)*r-(o?0:t.my*14*n.par);n.el.style.transform=`translate(-50%, -50%) translate(${v.toFixed(2)}px, ${c.toFixed(2)}px)`,n.el.style.opacity=(n.op*D(s,0,.7)*(1-D(l,.3,.92))).toFixed(3)})}function qt(){Object.assign(t,{t:99,key:1,amb:G[0].amb,lid:0,glow:1,sweep:1,L:[G[0].at[0]+60,G[0].at[1],G[0].at[2]],gaze:[0,0],mx:0,my:0});for(let o of N)Object.assign(o,{dx:0,sm:0,a:1-D(t.exit,.3,1)})}let dt=null;function nt(){let o=C*U;e.viewport(0,0,a.width,a.height);let r=[-t.mx*26+Math.sin(t.t*.7)*2.2,-t.my*18+Math.cos(t.t*.55)*2.6],l=n=>{e.useProgram(n.p);let u=n.u;e.uniform4f(u.uView,y*o,I*o,$*o,a.width),e.uniform1f(u.uH,a.height),e.uniform3f(u.uL,...t.L),e.uniform1f(u.uKey,t.key),e.uniform1f(u.uAmb,t.amb),e.uniform1f(u.uT,st.matches?0:t.t),e.uniform2f(u.uPar,...r),e.uniform1f(u.uSweep,D(t.sweep))};if(e.disable(e.BLEND),l(m),dt.forEach((n,u)=>{e.activeTexture(e.TEXTURE0+u),e.bindTexture(e.TEXTURE_2D,n)}),["tFace","tRacket","tMask","tRelief","tLash"].forEach((n,u)=>e.uniform1i(m.u[n],u)),e.uniform2f(m.u.uGaze,...t.gaze),e.uniform1f(m.u.uLid,t.lid),e.uniform1f(m.u.uIn,ct(t.t/.95)),e.uniform1f(m.u.uTall,ft?1:0),e.uniform1f(m.u.uGlow,t.glow),e.uniform1f(m.u.uOut,t.out||0),e.uniform4f(m.u.uGrid,...J),e.uniform2f(m.u.uSize,a.width,a.height),e.uniform4f(m.u.uQuad,-I/y,-$/y,T/y,R/y),e.drawArrays(e.TRIANGLE_STRIP,0,4),!t.plain){e.enable(e.BLEND),l(k),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,F),e.uniform1i(k.u.tGlyph,0);for(let n of p){if(n.a<=0)continue;let[u,s,g,w]=n.box,v=u+n.dx,c=Math.abs(n.sm)<1?0:n.sm;e.uniform4f(k.u.uBox,v,s,g,w),e.uniform4f(k.u.uCell,...n.uv),e.uniform4f(k.u.uInk,n.l.x,n.l.bold?n.l.w:0,n.a,-c),e.uniform4f(k.u.uQuad,v-Math.max(c,0),s,g+Math.abs(c),w),e.drawArrays(e.TRIANGLE_STRIP,0,4)}}}let xt=0,j=0,rt=0,vt=0,Y=!0;function yt(o){requestAnimationFrame(yt);let r=Math.min((o-xt)/1e3||0,.05);if(xt=o,!t.on||E.style.visibility==="hidden"||!T)return;let l=E.out||0,n=l!==t.out;if(t.out=l,t.exit=D(l,0,.55),n&&E.style.setProperty("--exit",t.exit.toFixed(3)),st.matches){(Y||n)&&(Y=!1,qt(),nt(),pt(!0));return}j+=r,!(f&&!t.busy&&j<.031)&&(Pt(j),nt(),pt(),r>0&&(rt+=r,++vt===50&&(rt/50>.025&&U>.55&&(U*=.85,tt(),nt()),rt=vt=0)),j=0)}let Ft=o=>{let r=E.getBoundingClientRect(),l=r.width/T||1;return[((o.clientX-r.left)/l-I)/y-Xt,((o.clientY-r.top)/l-$)/y]};addEventListener("pointermove",o=>{o.pointerType==="mouse"&&(t.tx=o.clientX/innerWidth-.5,t.ty=o.clientY/innerHeight-.5,t.px=Ft(o),t.moved=performance.now())},{passive:!0});let H=null;addEventListener("pointerdown",o=>{H=[o.clientX,o.clientY,performance.now()]},{passive:!0}),addEventListener("pointerup",o=>{H&&Math.hypot(o.clientX-H[0],o.clientY-H[1])<8&&performance.now()-H[2]<350&&!o.target.closest("a, button")&&(ot(),et()),H=null},{passive:!0});let wt,St=()=>{clearTimeout(wt),wt=setTimeout(()=>{t.on&&(tt(),Y=!0)},90)};new ResizeObserver(St).observe(E),st.addEventListener("change",()=>{Y=!0,t.t=99}),a.addEventListener("webglcontextlost",o=>{o.preventDefault(),t.on=!1,lt()}),t.moved=-1e9;let It=o=>new Promise((r,l)=>{let n=new Image;n.onload=()=>n.decode?n.decode().then(()=>r(n),()=>r(n)):r(n),n.onerror=()=>l(new Error("\u4E3B\u8996\u89BA\u5716\u5C64\u8F09\u5165\u5931\u6557")),n.src=o});async function Dt(){let o=["face","racket","mask"];return location.protocol!=="file:"?o.map(r=>`assets/img/hero/${r}${f?"-m":""}.webp`):(await new Promise((r,l)=>{let n=document.createElement("script");n.src="assets/img/hero/layers.js",n.onload=r,n.onerror=l,document.head.append(n)}),window.HOFIE_HERO)}let Nt=Promise.all([400,800].map(o=>document.fonts.load(`${o} 100px ${S}`,"FASTER"))).catch(()=>{});Dt().then(o=>Promise.all([...o.map(It),Nt,...ht.map(r=>r.el.decode?.().catch(()=>{}))])).then(([o,r,l])=>{dt=[L(o,e.RED,!0),L(r,e.RED,!0),L(l,e.RED,!0),kt(e,o),L(Mt(),e.RED)],tt(),t.on=!0,E.classList.add("ready"),requestAnimationFrame(yt)}).catch(o=>{console.error(o),lt()}),E.state=t,E.play={change:et,blink:ot}}function lt(){if(E.classList.contains("flat"))return;E.classList.add("flat");let a=new Image;a.src="assets/img/bn.webp",a.alt="Faster than the smash.",a.className="hero-flat",E.prepend(a)}if(E&&document.documentElement.classList.contains("live"))try{Ut()}catch(a){console.error(a),lt()}})();
