(()=>{var xt=`#version 300 es
  in vec2 a; uniform vec4 uQuad; uniform vec4 uView; uniform float uH; out vec2 vP; out vec2 vA;
  void main(){                                                        // uQuad\uFF1A\u4E3B\u8996\u89BA\u5EA7\u6A19\u7684\u5DE6\u4E0A\u8207\u5BEC\u9AD8\uFF1BuView\uFF1A\u6BCF\u55AE\u4F4D\u5E7E px\u3001\u504F\u79FB\u3001\u756B\u5E03\u5BEC\uFF1BuH\uFF1A\u756B\u5E03\u9AD8
    vA = a; vP = uQuad.xy + a * uQuad.zw;
    vec2 s = (vP * uView.x + uView.yz) / vec2(uView.w, uH);
    gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.);
  }`,vt=`#version 300 es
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
  float grain(vec2 p){ return hash(floor(p * 1.1) + floor(uT * 12.) * 17.) - .5; }`,yt=`${vt}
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
  }`,Et=`${vt}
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
  }`;var M=(o,n,e,l,x,u)=>Math.exp(-((o-e)**2)/(2*x*x)-(n-l)**2/(2*u*u)),B=(o,n,e)=>{let l=Math.min(1,Math.max(0,(o-n)/(e-n)));return l*l*(3-2*l)};function Dt(o,n){let e=Math.abs(o-562)/640,l=Math.abs(n-800)/900,u=500*(1-Math.min(1,e**2.3+l**2.6))**.52,k=1470-420*Math.max(0,(o-600)/520)**2.1-260*Math.max(0,(560-o)/420)**1.6;u-=210*B(n,k-20,k+85);let L=B(n,520,900)*(1-B(n,915,990)),A=34+34*B(n,640,900);return u+=(26+104*L)*Math.exp(-((o-560)**2)/(2*A*A))*B(n,470,640)*(1-B(n,920,992)),u+=40*M(o,n,560,892,58,44)+44*(M(o,n,452,925,36,32)+M(o,n,664,925,36,32)),u+=-46*M(o,n,800,545,125,62)+30*M(o,n,812,585,88,42)+24*M(o,n,830,425,150,38)-46*M(o,n,322,545,125,62),u+=34*M(o,n,925,770,120,105)-16*M(o,n,765,1010,60,120),u+=24*M(o,n,565,1120,115,26)+30*M(o,n,565,1218,100,32)-20*M(o,n,562,1163,140,9)-18*M(o,n,565,1282,110,26)+38*M(o,n,585,1375,120,62),u-=10*M(o,n,562,1050,15,40),u}function wt(o,n){let l=Math.ceil(185),x=Math.ceil(1644/8),u=new Float32Array((l+2)*(x+2));for(let d=0;d<x+2;d++)for(let p=0;p<l+2;p++)u[d*(l+2)+p]=Dt((p-.5)*8,(d-.5)*8);let k=document.createElement("canvas"),L=5;k.width=l,k.height=x;let A=k.getContext("2d",{willReadFrequently:!0});A.imageSmoothingQuality="high",A.drawImage(n,0,0,l,x);let S=A.getImageData(0,0,l,x).data,_=new Float32Array(l*x),D=new Float32Array(l*x);for(let d=0;d<_.length;d++)_[d]=S[d*4]/255;for(let d=0;d<6;d++){let[p,q]=d%2?[0,1]:[1,0];for(let b=0;b<x;b++)for(let R=0;R<l;R++){let v=0;for(let I=-L;I<=L;I++)v+=_[Math.min(x-1,Math.max(0,b+I*q))*l+Math.min(l-1,Math.max(0,R+I*p))];D[b*l+R]=v/(2*L+1)}[_,D]=[D,_]}let P=new Float32Array(l*x*4);for(let d=0;d<x;d++)for(let p=0;p<l;p++){let q=(d+1)*(l+2)+p+1,b=(u[q+1]-u[q-1])/16,R=(u[q+l+2]-u[q-l-2])/16,v=Math.hypot(b,R,1);P.set([-b/v,-R/v,u[q],_[d*l+p]],(d*l+p)*4)}let C=o.createTexture();o.bindTexture(o.TEXTURE_2D,C),o.texImage2D(o.TEXTURE_2D,0,o.RGBA16F,l,x,0,o.RGBA,o.FLOAT,P);for(let[d,p]of[[o.TEXTURE_MIN_FILTER,o.LINEAR],[o.TEXTURE_MAG_FILTER,o.LINEAR],[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE]])o.texParameteri(o.TEXTURE_2D,d,p);return C}function gt(){let o=document.createElement("canvas");o.width=512,o.height=128;let n=o.getContext("2d");n.fillStyle="#000",n.fillRect(0,0,512,128),n.strokeStyle=n.fillStyle="#fff",n.lineCap="round";let e=7,l=()=>(e=e*16807%2147483647)/2147483647;for(let x=0;x<62;x++){let u=.06+.92*(x+l()*1.5)/63,k=u*512,L=(u-.32)*118+(l()-.5)*26,A=(16+82*Math.min(1,u*1.35)*(1-.35*Math.max(0,u-.8)/.2))*(.6+.45*l());n.globalAlpha=(.35+.6*l())*Math.min(1,.35+u*1.4);for(let S=0;S<10;S++){let _=p=>[k+L*p*p,12+A*(p-.16*p*p*p)],[D,P]=_(S/10),[C,d]=_((S+1)/10);n.lineWidth=3.4*(1-S/11),n.beginPath(),n.moveTo(D,P),n.lineTo(C,d),n.stroke()}}return n.globalAlpha=.8,n.fillRect(16,8,484,5),o}var Nt=2479;var Ct=781,bt=[813,580],y=document.querySelector(".hero"),rt=matchMedia("(prefers-reduced-motion: reduce)"),kt=(o,n=0,e=1)=>Math.min(e,Math.max(n,o)),z=(o,n,e)=>o+(n-o)*e,X=(o,n=0,e=1)=>{let l=kt((o-n)/(e-n));return l*l*(3-2*l)},Tt=o=>o>=1?1:o<=0?0:1-2**(-10*o),N=[{at:[-260,210,1330],key:1.2,amb:.25,go:[46,10]},{at:[1560,250,1330],key:.74,amb:.2,go:[-30,16]},{at:[620,-560,1250],key:1.15,amb:.2,go:[22,26]},{at:[120,1720,1200],key:1.2,amb:.2,go:[30,-30]}];function Gt(){let o=y.querySelector(".hero-gl"),n=y.querySelector(".hero-box"),e=o.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!e)throw new Error("\u6C92\u6709 WebGL2");let l=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<700,x=(a,s)=>{let f=e.createProgram();for(let[m,c]of[[e.VERTEX_SHADER,xt],[e.FRAGMENT_SHADER,a.replace("precision highp float;",`precision highp float;
#define STEPS ${s}`)]]){let T=e.createShader(m);if(e.shaderSource(T,c),e.compileShader(T),e.attachShader(f,T),!e.getShaderParameter(T,e.COMPILE_STATUS)&&!e.isContextLost())throw new Error(e.getShaderInfoLog(T))}e.bindAttribLocation(f,0,"a"),e.linkProgram(f);let r={};for(let m=0;m<e.getProgramParameter(f,e.ACTIVE_UNIFORMS);m++){let c=e.getActiveUniform(f,m).name;r[c]=e.getUniformLocation(f,c)}return{p:f,u:r}},u=x(yt,l?7:12),k=x(Et,1);e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);let L=(a,s,f)=>{let r=e.createTexture();e.bindTexture(e.TEXTURE_2D,r),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,s===e.RED?e.R8:e.RG8,s,e.UNSIGNED_BYTE,a),f&&e.generateMipmap(e.TEXTURE_2D);for(let[m,c]of[[e.TEXTURE_MIN_FILTER,f?e.LINEAR_MIPMAP_LINEAR:e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,m,c);return r},A=document.createElement("canvas").getContext("2d"),S='"Hofie Tall"',_=[...y.querySelectorAll(".hero-line")].map((a,s)=>({el:a,k:s,txt:a.textContent.toUpperCase(),bold:a.classList.contains("glow")})),D=_.flatMap(a=>[...a.txt].map((s,f)=>({c:s,i:f,l:a,k:a.k})).filter(s=>s.c.trim())),P=.03,C=.72,d=y.querySelector(".hero-side"),p=D,q=null,b=0,R=0,v=1,I=0,$=0,G=1,U=1,st=!1,ct="",lt=[0,0,100,100];function J(){if(b=y.clientWidth,R=y.clientHeight,!b||!R)return;st=b/R<1.1,I=n.offsetLeft,$=n.offsetTop,v=n.offsetWidth/Nt,G=Math.min(Math.max(devicePixelRatio||1,l?1:1.25),2),G=Math.min(G,Math.sqrt((l?125e4:42e5)/(b*R))),o.width=Math.round(b*G*U),o.height=Math.round(R*G*U);let a=y.getBoundingClientRect(),s=a.width/y.offsetWidth||1,f=getComputedStyle(document.documentElement),r=c=>parseFloat(f.getPropertyValue(c))||0;lt=[r("--pad"),r("--bar"),r("--cw")||100,r("--rh")||100].map(c=>c*G*U);for(let c of _){let T=c.el.getBoundingClientRect(),g=getComputedStyle(c.el);if(c.on=T.width>0,!c.on)continue;c.fs=parseFloat(g.fontSize),c.wt=g.fontWeight,A.font=`${c.wt} ${c.fs}px ${S}`;let E=(T.left-a.left)/s,i=(T.bottom-a.top)/s;c.x=(E-I)/v,c.w=A.measureText(c.txt).width/v;for(let w of D)if(w.l===c){let K=A.measureText(w.c).width,nt=E+A.measureText(c.txt.slice(0,w.i+1)).width-K;w.fs=c.fs,w.adv=K/c.fs,w.box=[(nt-P*c.fs-I)/v,(i-(C+P)*c.fs-$)/v,(w.adv+P*2)*c.fs/v,(C+P*2)*c.fs/v]}}p=D.filter(c=>c.l.on);let m=_.map(c=>c.on?c.fs+c.wt:0).join()+"/"+G;m!==ct&&(ct=m,Mt())}function Mt(){let a=new Map;for(let i of p){let w=i.id=`${i.c}${Math.round(i.fs)}${i.l.wt}`;a.has(w)||a.set(w,{c:i.c,wt:i.l.wt,fs:i.fs*G,adv:i.adv})}let s=1,f,r,m,c=Math.min(4096,e.getParameter(e.MAX_TEXTURE_SIZE)),T=()=>{f=r=m=0;for(let i of a.values())i.f=i.fs*s,i.w=Math.ceil((i.adv+P*2)*i.f),i.h=Math.ceil((C+P*2)*i.f),f+i.w>c&&(f=0,r+=m+2,m=0),i.x=f,i.y=r,f+=i.w+2,m=Math.max(m,i.h);return r+m};for(;T()>c;)s*=.8;let g=document.createElement("canvas");g.width=c,g.height=r+m;let E=g.getContext("2d");E.fillStyle="#000",E.fillRect(0,0,g.width,g.height),E.fillStyle="#fff",E.textBaseline="alphabetic";for(let i of a.values())E.save(),E.beginPath(),E.rect(i.x,i.y,i.w,i.h),E.clip(),E.font=`${i.wt} ${i.f}px ${S}`,E.fillText(i.c,i.x+P*i.f,i.y+(C+P)*i.f),E.restore(),i.uv=[i.x/g.width,i.y/g.height,(i.x+i.w)/g.width,(i.y+i.h)/g.height];q&&e.deleteTexture(q),q=L(g,e.RED);for(let i of p)i.uv=a.get(i.id).uv}let t={t:0,on:!1,lamp:0,L:[...N[0].at],drift:0,key:0,amb:0,glow:0,sweep:1,lid:0,blink:-1,wink:2.6,next:3.4,move:1,base:[...N[0].at],from:N[0],gaze:[0,0],look:[0,0],saccade:0,mx:0,my:0,tx:0,ty:0,mouse:0,px:[0,0],busy:1,exit:0},Rt=2.8,tt=()=>{let a=N[t.lamp],s=X(t.move);t.from={at:[...t.base],key:z(t.from.key,a.key,s),amb:z(t.from.amb,a.amb,s)},t.lamp=(t.lamp+1)%N.length,t.move=0,t.drift=0,t.sweep=0},et=()=>{t.blink<0&&(t.blink=0)},O=.085,V=.05,ft=.24;function Lt(a){let s=t.t+=a,f=N[t.lamp];t.busy=0;let r=s-.45,m=X(r,0,1.1);s<2.2&&(t.busy=1),s>t.next&&(t.next=s+7+Math.random()*2,tt()),t.sweep<1&&(t.sweep=Math.min(1,t.sweep+a/2.6),t.busy=1),t.glow=X(s,.15,1.7),t.move<1&&(t.move=Math.min(1,t.move+a/Rt),t.busy=1);let c=t.move*t.move*t.move*(t.move*(t.move*6-15)+10),T=f.at.map((h,F)=>z(t.from.at[F],h,c)),g=z(t.from.key,f.key,c),E=z(t.from.amb,f.amb,c);if(t.blink>=0){t.busy=1;let h=t.blink+=a;t.lid=h<O?(h/O)**1.6:h<O+V?1:1-X(h,O+V,O+V+ft),h>O+V+ft&&(t.blink=-1,t.lid=0,t.wink=s+2.6+Math.random()*3.4)}else s>t.wink&&et();t.drift+=a;let i=Math.sin(t.drift*.42)*2.4,w=T.map((h,F)=>F<2?h+f.go[F]*i*2.2*c:h);if(t.base=[...w],t.mouse>.001){let h=.82*t.mouse;w[0]=z(w[0],(t.px[0]-600)*1.5+600,h),w[1]=z(w[1],(t.px[1]-700)*1.4+700,h),w[2]=z(w[2],1240,h)}let K=1-Math.exp(-a*5);if(t.L=t.L.map((h,F)=>h+(w[F]-h)*K),t.key=g*m,t.amb=z(.03,E,X(r,0,1.1)),t.mouse>.3){let h=t.px[0]-bt[0],F=t.px[1]-bt[1],W=Math.hypot(h,F)||1,Z=Math.min(W/620,1);t.look=[h/W*Z*17,F/W*Z*8]}else s>t.saccade&&(t.saccade=s+1.1+Math.random()*2.2,t.look=Math.random()<.45?[0,0]:[(Math.random()-.5)*20,(Math.random()-.5)*7]);let nt=1-Math.exp(-a*26);t.gaze=t.gaze.map((h,F)=>h+(t.look[F]-h)*nt),Math.hypot(t.look[0]-t.gaze[0],t.look[1]-t.gaze[1])>.4&&(t.busy=1),t.mx+=(t.tx-t.mx)*(1-Math.exp(-a*4)),t.my+=(t.ty-t.my)*(1-Math.exp(-a*4)),Math.abs(t.tx-t.mx)+Math.abs(t.ty-t.my)>.004&&(t.busy=1),performance.now()-t.moved>3200?t.mouse+=-t.mouse*(1-Math.exp(-a*1.2)):t.mouse+=(1-t.mouse)*(1-Math.exp(-a*6));let Q=t.exit;Q>0&&(t.busy=1);for(let h of p){let F=.12+.26*h.k+.032*h.i,W=Tt((s-F)/.9),Z=h.l.bold?1:-1,It=h.dx||0;h.dx=Z*1500*(1-W)+Q*Q*(900+h.i*90),h.sm=kt((h.dx-It)*1.9*Math.min(1,.0167/Math.max(a,.004)),-420,420),h.a=Math.min(1,W*2.2)*(1-X(Q,.55,1)),Math.abs(h.sm)>1&&(t.busy=1)}}function At(){Object.assign(t,{t:99,key:1,amb:N[0].amb,lid:0,glow:1,sweep:1,L:[N[0].at[0]+60,N[0].at[1],N[0].at[2]],gaze:[0,0],mx:0,my:0});for(let a of D)Object.assign(a,{dx:0,sm:0,a:1-X(t.exit,.3,1)})}let ut=null;function ot(){let a=G*U;e.viewport(0,0,o.width,o.height);let s=[-t.mx*26+Math.sin(t.t*.7)*2.2,-t.my*18+Math.cos(t.t*.55)*2.6],f=r=>{e.useProgram(r.p);let m=r.u;e.uniform4f(m.uView,v*a,I*a,$*a,o.width),e.uniform1f(m.uH,o.height),e.uniform3f(m.uL,...t.L),e.uniform1f(m.uKey,t.key),e.uniform1f(m.uAmb,t.amb),e.uniform1f(m.uT,rt.matches?0:t.t),e.uniform2f(m.uPar,...s),e.uniform1f(m.uSweep,X(t.sweep))};if(e.disable(e.BLEND),f(u),ut.forEach((r,m)=>{e.activeTexture(e.TEXTURE0+m),e.bindTexture(e.TEXTURE_2D,r)}),["tFace","tRacket","tMask","tRelief","tLash"].forEach((r,m)=>e.uniform1i(u.u[r],m)),e.uniform2f(u.u.uGaze,...t.gaze),e.uniform1f(u.u.uLid,t.lid),e.uniform1f(u.u.uIn,Tt(t.t/.95)),e.uniform1f(u.u.uTall,st?1:0),e.uniform1f(u.u.uGlow,t.glow),e.uniform1f(u.u.uOut,t.out||0),e.uniform4f(u.u.uGrid,...lt),e.uniform2f(u.u.uSize,o.width,o.height),e.uniform4f(u.u.uQuad,-I/v,-$/v,b/v,R/v),e.drawArrays(e.TRIANGLE_STRIP,0,4),!t.plain){e.enable(e.BLEND),f(k),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,q),e.uniform1i(k.u.tGlyph,0);for(let r of p){if(r.a<=0)continue;let[m,c,T,g]=r.box,E=m+r.dx,i=Math.abs(r.sm)<1?0:r.sm;e.uniform4f(k.u.uBox,E,c,T,g),e.uniform4f(k.u.uCell,...r.uv),e.uniform4f(k.u.uInk,r.l.x,r.l.bold?r.l.w:0,r.a,-i),e.uniform4f(k.u.uQuad,E-Math.max(i,0),c,T+Math.abs(i),g),e.drawArrays(e.TRIANGLE_STRIP,0,4)}}}let mt=0,j=0,at=0,ht=0,Y=!0;function pt(a){requestAnimationFrame(pt);let s=Math.min((a-mt)/1e3||0,.05);if(mt=a,!t.on||y.style.visibility==="hidden"||!b)return;let f=y.out||0,r=f!==t.out;if(t.out=f,t.exit=X(f,0,.55),r&&y.style.setProperty("--exit",t.exit.toFixed(3)),rt.matches){(Y||r)&&(Y=!1,At(),ot());return}j+=s,!(l&&!t.busy&&j<.031)&&(Lt(j),ot(),s>0&&(at+=s,++ht===50&&(at/50>.025&&U>.55&&(U*=.85,J(),ot()),at=ht=0)),j=0)}let _t=a=>{let s=y.getBoundingClientRect(),f=s.width/b||1;return[((a.clientX-s.left)/f-I)/v-Ct,((a.clientY-s.top)/f-$)/v]};addEventListener("pointermove",a=>{a.pointerType==="mouse"&&(t.tx=a.clientX/innerWidth-.5,t.ty=a.clientY/innerHeight-.5,t.px=_t(a),t.moved=performance.now())},{passive:!0});let H=null;addEventListener("pointerdown",a=>{H=[a.clientX,a.clientY,performance.now()]},{passive:!0}),addEventListener("pointerup",a=>{H&&Math.hypot(a.clientX-H[0],a.clientY-H[1])<8&&performance.now()-H[2]<350&&!a.target.closest("a, button")&&(et(),tt()),H=null},{passive:!0});let dt,Pt=()=>{clearTimeout(dt),dt=setTimeout(()=>{t.on&&(J(),Y=!0)},90)};new ResizeObserver(Pt).observe(y),rt.addEventListener("change",()=>{Y=!0,t.t=99}),o.addEventListener("webglcontextlost",a=>{a.preventDefault(),t.on=!1,it()}),t.moved=-1e9;let Ft=a=>new Promise((s,f)=>{let r=new Image;r.onload=()=>r.decode?r.decode().then(()=>s(r),()=>s(r)):s(r),r.onerror=()=>f(new Error("\u4E3B\u8996\u89BA\u5716\u5C64\u8F09\u5165\u5931\u6557")),r.src=a});async function qt(){let a=["face","racket","mask"];return location.protocol!=="file:"?a.map(s=>`assets/img/hero/${s}${l?"-m":""}.webp`):(await new Promise((s,f)=>{let r=document.createElement("script");r.src="assets/img/hero/layers.js",r.onload=s,r.onerror=f,document.head.append(r)}),window.HOFIE_HERO)}let St=Promise.all([400,800].map(a=>document.fonts.load(`${a} 100px ${S}`,"FASTER"))).catch(()=>{});qt().then(a=>Promise.all([...a.map(Ft),St])).then(([a,s,f])=>{ut=[L(a,e.RED,!0),L(s,e.RED,!0),L(f,e.RED,!0),wt(e,a),L(gt(),e.RED)],J(),t.on=!0,y.classList.add("ready"),requestAnimationFrame(pt)}).catch(a=>{console.error(a),it()}),y.state=t,y.play={change:tt,blink:et}}function it(){if(y.classList.contains("flat"))return;y.classList.add("flat");let o=new Image;o.src="assets/img/bn.webp",o.alt="Faster than the smash.",o.className="hero-flat",y.prepend(o)}if(y&&document.documentElement.classList.contains("live"))try{Gt()}catch(o){console.error(o),it()}})();
