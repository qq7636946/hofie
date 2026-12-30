(()=>{var Me=`#version 300 es
  in vec2 a; uniform vec4 uQuad; uniform vec4 uView; uniform float uH; out vec2 vP; out vec2 vA;
  void main(){                                                        // uQuad\uFF1A\u4E3B\u8996\u89BA\u5EA7\u6A19\u7684\u5DE6\u4E0A\u8207\u5BEC\u9AD8\uFF1BuView\uFF1A\u6BCF\u55AE\u4F4D\u5E7E px\u3001\u504F\u79FB\u3001\u756B\u5E03\u5BEC\uFF1BuH\uFF1A\u756B\u5E03\u9AD8
    vA = a; vP = uQuad.xy + a * uQuad.zw;
    vec2 s = (vP * uView.x + uView.yz) / vec2(uView.w, uH);
    gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.);
  }`,Re=`#version 300 es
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
  float grain(vec2 p){ return hash(floor(p * 1.1) + floor(uT * 12.) * 17.) - .5; }`,Le=`${Re}
  uniform sampler2D tFace, tRacket, tMask, tRelief, tLash;
  uniform vec2 uGaze, uCss, uTile[3]; uniform float uLid, uIn, uTall, uGlow, uOut, uGlint; uniform vec3 uTouch; uniform vec4 uView, uGrid, uRing, uLoose;      // uRing \u5713\u5FC3\u3001\u534A\u5F91\u3001\u7DDA\u5BEC\u7684\u4E00\u534A\uFF08CSS px\uFF09\uFF1BuLoose \u6700\u4EAE\u7684\u65B9\u5411\u3001\u6536\u5F97\u591A\u5FEB\u3001\u96E2\u958B\u7403\u62CD\u591A\u5C11\u3001\u9084\u5269\u591A\u4EAE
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

  /* \u662F\u4E0D\u662F\u653E\u8457\u5B57\u7684\u90A3\u4E09\u500B\u8272\u584A */
  float label(vec2 k){ vec3 a = vec3(length(k - uTile[0]), length(k - uTile[1]), length(k - uTile[2])); return step(min(a.x, min(a.y, a.z)), .5); }
  /* \u9019\u4E00\u7247\u6C89\u4E0B\u53BB\u591A\u5C11\uFF080\u20131\uFF09\uFF1A\u6BCF\u4E00\u7247\u7684\u5148\u5F8C\u56FA\u5B9A\u3002\u653E\u8457\u5B57\u7684\u4E09\u7247\u7B49\u5B57\u9000\u4E86\u624D\u6C89 */
  float gone(vec2 k){ float h = hash(k * 7.13 + 3.7); h = mix(h, .84 + .16 * h, label(k)); return smoothstep(h * .72, h * .72 + .28, uOut); }
  /* \u9019\u4E00\u7247\u73FE\u5728\u591A\u9AD8\uFF1A\u958B\u5834\u6642\u5168\u90E8\u63A8\u5230\u6700\u524D\u9762\uFF081.25\uFF09\uFF0C\u6C89\u5B8C\u5C31\u662F\u7246\u4E0A\u81EA\u5DF1\u7684\u9AD8\u5EA6\uFF0C\u548C wall.js \u7684 wallTile \u540C\u4E00\u500B\u7B97\u5F0F */
  float high(vec2 k){
    vec2 t = ((k + .5) * uGrid.zw + uGrid.xy - uTouch.xy) / uGrid.w; float g = uOut > 0. ? gone(k) : 0.;
    return mix(1.25, smoothstep(.12, .95, hash(k + 11.)), smoothstep(0., .8, g)) + uTouch.z * exp(-dot(t, t) * 1.1) * (1. - g);
  }
  float shade(float n, float h, float x){ return smoothstep(0., 1., ((n - h) * .32 * uGrid.z - x) / (.24 * uGrid.z) + .45) * smoothstep(0., .22, n - h); }      // \u65C1\u908A\u90A3\u7247\u6BD4\u8F03\u9AD8\uFF1A\u5F71\u5B50\u843D\u5728\u9019\u4E00\u7247\u4E0A
  /* \u8272\u584A\uFF1A\u548C style3.css \u7684 --cell \u540C\u4E00\u689D\u6F38\u5C64\uFF08150 \u5EA6\uFF09 */
  vec3 block(vec2 f){
    float t = dot(f - uGrid.zw * .5, vec2(.5, .8660)) / dot(uGrid.zw, vec2(.5, .8660)) + .5;
    return mix(mix(vec3(.357, .424, .071), vec3(.227, .345, .122), sat(t / .44)), vec3(.055, .294, .341), sat((t - .44) / .56));
  }

  void main(){
    // \u677F\u5B50\uFF1Aid \u7B2C\u5E7E\u683C\uFF0Cf \u96E2\u5DE6\u4E0A\u89D2\u3001b \u96E2\u53F3\u4E0B\u89D2\u591A\u9060
    vec2 w = vA * uCss, id = floor((w - uGrid.xy) / uGrid.zw), f = w - uGrid.xy - id * uGrid.zw, b = uGrid.zw - f, X = vec2(1., 0.), Y = vec2(0., 1.);
    float unit = uView.x * uCss.x / uView.w, go = uOut > 0. ? gone(id) : 0., see = 1. - smoothstep(.04, .46, go), sh = 0., rise = 0.; vec2 edge = vec2(0.);      // unit\uFF1A\u4E3B\u8996\u89BA\u7684\u4E00\u55AE\u4F4D\u662F\u5E7E CSS px\uFF1Bsee\uFF1A\u7167\u7247\u9084\u770B\u5F97\u5230\u591A\u5C11
    if (uOut > 0. || uTouch.z > .002) {
      float h = high(id), l = high(id - X), r = high(id + X), t = high(id - Y), d = high(id + Y); vec2 z = smoothstep(vec2(1.6), vec2(0.), f), y = smoothstep(vec2(1.6), vec2(0.), b); rise = h - 1.25;
      sh = max(max(shade(l, h, f.x), shade(t, h, f.y)), .8 * max(shade(r, h, b.x), shade(d, h, b.y)));
      edge = vec2(max(z.x * max(h - l, 0.), z.y * max(h - t, 0.)), max(y.x * max(h - r, 0.), y.y * max(h - d, 0.)));      // \u9AD8\u51FA\u4F86\u7684\u908A\uFF1Ax \u9760\u5DE6\u4E0A\uFF0Cy \u9760\u53F3\u4E0B
    }
    vec2 p = vP + (uGrid.zw * .5 - f) / unit * rise * .05, q = p - vec2(OX, 0.);      // \u6D6E\u8D77\u4F86\u7684\u96E2\u6211\u5011\u8FD1\u4E00\u9EDE\uFF0C\u756B\u9762\u8DDF\u8457\u653E\u5927\u4E00\u9EDE\u9EDE\uFF1B\u6C89\u4E0B\u53BB\u7684\u7E2E\u5C0F
    // \u5E95\uFF1A\u5DE6\u4E0A\u4E00\u7247\u975B\u85CD\uFF0C\u53F3\u908A\u4E00\u9EDE\u85CD\u7DA0\uFF0C\u5176\u9918\u63A5\u8FD1\u9ED1
    vec2 g1 = (vA - vec2(.02, .06)) / vec2(uTall > 0. ? 1.0 : .62, .92), g2 = (vA - vec2(1.02, .66)) / vec2(uTall > 0. ? .9 : .44, .62);
    vec3 col = vec3(.020, .022, .036) + vec3(.080, .078, .40) * exp(-dot(g1, g1) * 1.7) * (.55 + .45 * uIn) + vec3(.0, .085, .115) * exp(-dot(g2, g2) * 1.7);

    vec3 ground = col;

    // \u7403\u62CD\u7684\u6846\uFF1A\u96E2\u6846\u591A\u9060\uFF08\u55AE\u4F4D\u7D04\u7B49\u65BC\u4E3B\u8996\u89BA\u5EA7\u6A19\uFF09\u3001\u984F\u8272\u5F9E\u4E0A\u7AEF\u7684\u840A\u59C6\u8F49\u5230\u4E0B\u9762\u7684\u9752\u7DA0
    vec2 qr = q - uPar, dr = qr - vec2(409.8, 693.1), er = vec2(dr.x * -.97182 + dr.y * .23573, dr.x * -.23573 + dr.y * -.97182) / vec2(558.9, 752.3);
    float r1 = length(er), dist = (r1 - 1.) * mix(560., 750., smoothstep(.2, .9, abs(er.y) / max(r1, .01))), way = clamp((q.y - 60.) / 1330., 0., 1.);
    float sl = q.x + .4424 * q.y - 661.;                               // \u5716\u5C64\u5DE6\u908A\u659C\u659C\u88C1\u6389\u7684\u5730\u65B9\uFF1A0 = \u88C1\u5207\u7DDA\uFF0C\u5F80\u53F3\u8B8A\u5927\u3002\u6240\u6709\u6771\u897F\u90FD\u5728\u9019\u88E1\u6162\u6162\u6C89\u9032\u6697\u8655
    vec3 neon = mix(LIME, TEAL, smoothstep(.08, .86, way)), neonE = neon;
    float tube = smoothstep(130., 560., sl + 120. * way) * smoothstep(1.32, 1.12, q.y / 1070.) * uGlow, tubeE = tube, free = uLoose.z, run = way - uGlint; run = exp(-run * run / (run > 0. ? .005 : .060)) * (1. - free);      // run\uFF1A\u4E00\u6BB5\u6BD4\u8F03\u4EAE\u7684\u5149\u6CBF\u8457\u6846\u6162\u6162\u8D70\u904E\u53BB\uFF0C\u524D\u7DE3\u6536\u5F97\u5FEB\u3001\u5F8C\u9762\u62D6\u5F97\u9577
    // \u96E2\u958B\u7403\u62CD\u7684\u5149\uFF1A\u4E00\u500B\u5713\uFF0C\u5BEB\u6CD5\u548C wall.js \u7684 wallRing\u3001wallTube \u4E00\u6A23\uFF0C\u4EA4\u63A5\u6642\u624D\u770B\u4E0D\u51FA\u63DB\u4E86\u4EBA\u756B\u3002free \u5F9E 0 \u5230 1\uFF0C\u6A62\u5713\u6536\u6210\u5713
    vec2 dr2 = w - uRing.xy; float far = length(dr2), kC = pow(.5 + .5 * dot(dr2 / max(far, 1.), vec2(cos(uLoose.x), -sin(uLoose.x))), uLoose.y);
    vec3 neonC = mix(TEAL, LIME, smoothstep(.25, .95, kC)); neon = mix(neon, neonC, free); tube = mix(tube, kC * uGlow, free); dist = mix(dist, (far - uRing.z) / unit, free);
    float ad = abs(dist);

    float sil = 0., face = smoothstep(-110., 330., sl);
    vec2 qf = q + uPar * .22;                                         // \u81C9\u5728\u7403\u62CD\u5F8C\u9762\uFF0C\u79FB\u52D5\u5F97\u6BD4\u8F03\u5C11
    float dE = contour(qf.y) - qf.x; sil = smoothstep(-8., 20., dE); face *= sil;
    if (face * see > 0.) {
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
    if (m * see > .003) {
      float r = texture(tRacket, qr / FS).r; vec3 Pr = vec3(qr, ZR); vec3 Lr = uL - Pr; float at = min(pow(1300. / length(Lr), 2.), 1.8);
      float kr = uKey * at * (.35 + .65 * sat(Lr.z / length(Lr) * 1.3)), rimk = smoothstep(.965, .99, r1);
      vec3 b = vec3(r) * (uAmb * 1.5 + mix(.66, .55, rimk) * kr) * vec3(.80, .95, 1.10) + neon * (.12 + r) * exp(-ad / 95.) * .85 * tube;
      col = mix(col, b, m);
    }
    // \u76F4\u5F0F\u756B\u9762\u6A19\u984C\u58D3\u5728\u81C9\u7684\u4E0B\u534A\u90E8\uFF0C\u5E95\u90E8\u58D3\u6697\uFF1B\u6A6B\u5F0F\u53EA\u5728\u6700\u4E0B\u7DE3\u6536\u4E00\u9EDE
    float low_ = 1. - mix(.45 * smoothstep(.70, 1., vA.y), .80 * smoothstep(.40, .78, vA.y), uTall); vec3 pic = min(col, 1.); ground *= low_;

    // \u71C8\u7BA1\uFF1A\u767D\u71B1\u7684\u82AF\u3001\u5F69\u8272\u7684\u908A\u3001\u5F80\u5916\u6563\u958B\u7684\u5149
    vec3 beam = (mix(neonE, vec3(1.), .62) * smoothstep(8.5, 3., ad) + neonE * (exp(-ad / 9.) * .95 + exp(-ad / 38.) * .26 + exp(-ad / 150.) * .085)) * tubeE * (.78 + .85 * run);
    if (free > 0.) {
      float x = ad * unit, t = uRing.w * mix(.35, 1., smoothstep(0., .5, kC));
      beam = mix(beam, (mix(neonC, vec3(1.), .62 * smoothstep(.1, .7, kC)) * smoothstep(t + .7, max(t - .7, 0.), x) * smoothstep(0., .22, kC) + neonC * kC * (exp(-x / 5.) * .55 + exp(-x / 26.) * .20 + exp(-x / 120.) * .12)) * uLoose.w * uGlow, free);
    }
    beam = min(beam, 1.);
    // \u677F\u5B50\uFF1A\u7167\u7247\u9000\u6389\u3001\u9732\u51FA\u5E95\u8272\u6216\u8272\u584A\uFF0C\u5F71\u5B50\u843D\u4E0B\u4F86\uFF0C\u518D\u6697\u4E0B\u53BB\uFF0C\u5E95\u4E0B\u5C31\u662F\u7246
    float tile = max(label(id), step(.70, hash(id * 3.91 + 11.3)) * smoothstep(0., .45, go)); col = mix(ground, pic * low_ + grain(p) * .013, see);
    float up = max(rise, 0.); vec3 lamp = mix(vec3(.05, .06, .20), vec3(.04, .16, .12), vA.x);
    col = mix(col, block(f), tile); col *= 1. - .55 * sh; col += (col * 1.1 + lamp) * min(edge.x * 1.5 + edge.y, .8) + (col * (1. - col) * .45 + lamp * .22) * up;      // \u6D6E\u8D77\u4F86\u7684\u53D7\u5149\u591A\u4E00\u9EDE
    col *= 1. - smoothstep(.34, 1., go);
    col += beam * mix(low_ * (1. - pic), 1. - min(col, 1.), max(free, go));      // \u5149\u756B\u5728\u6700\u4E0A\u9762\uFF1A\u677F\u5B50\u6C89\u4E0B\u53BB\uFF0C\u5B83\u9084\u5728
    o = vec4(max(col, 0.), 1.);
  }`,Ae=`${Re}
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
  }`;var A=(a,n,t,l,d,u)=>Math.exp(-((a-t)**2)/(2*d*d)-(n-l)**2/(2*u*u)),Y=(a,n,t)=>{let l=Math.min(1,Math.max(0,(a-n)/(t-n)));return l*l*(3-2*l)};function Ve(a,n){let t=Math.abs(a-562)/640,l=Math.abs(n-800)/900,u=500*(1-Math.min(1,t**2.3+l**2.6))**.52,b=1470-420*Math.max(0,(a-600)/520)**2.1-260*Math.max(0,(560-a)/420)**1.6;u-=210*Y(n,b-20,b+85);let k=Y(n,520,900)*(1-Y(n,915,990)),M=34+34*Y(n,640,900);return u+=(26+104*k)*Math.exp(-((a-560)**2)/(2*M*M))*Y(n,470,640)*(1-Y(n,920,992)),u+=40*A(a,n,560,892,58,44)+44*(A(a,n,452,925,36,32)+A(a,n,664,925,36,32)),u+=-46*A(a,n,800,545,125,62)+30*A(a,n,812,585,88,42)+24*A(a,n,830,425,150,38)-46*A(a,n,322,545,125,62),u+=34*A(a,n,925,770,120,105)-16*A(a,n,765,1010,60,120),u+=24*A(a,n,565,1120,115,26)+30*A(a,n,565,1218,100,32)-20*A(a,n,562,1163,140,9)-18*A(a,n,565,1282,110,26)+38*A(a,n,585,1375,120,62),u-=10*A(a,n,562,1050,15,40),u}function Pe(a,n){let l=Math.ceil(185),d=Math.ceil(1644/8),u=new Float32Array((l+2)*(d+2));for(let p=0;p<d+2;p++)for(let x=0;x<l+2;x++)u[p*(l+2)+x]=Ve((x-.5)*8,(p-.5)*8);let b=document.createElement("canvas"),k=5;b.width=l,b.height=d;let M=b.getContext("2d",{willReadFrequently:!0});M.imageSmoothingQuality="high",M.drawImage(n,0,0,l,d);let P=M.getImageData(0,0,l,d).data,L=new Float32Array(l*d),_=new Float32Array(l*d);for(let p=0;p<L.length;p++)L[p]=P[p*4]/255;for(let p=0;p<6;p++){let[x,I]=p%2?[0,1]:[1,0];for(let S=0;S<d;S++)for(let z=0;z<l;z++){let R=0;for(let F=-k;F<=k;F++)R+=L[Math.min(d-1,Math.max(0,S+F*I))*l+Math.min(l-1,Math.max(0,z+F*x))];_[S*l+z]=R/(2*k+1)}[L,_]=[_,L]}let T=new Float32Array(l*d*4);for(let p=0;p<d;p++)for(let x=0;x<l;x++){let I=(p+1)*(l+2)+x+1,S=(u[I+1]-u[I-1])/16,z=(u[I+l+2]-u[I-l-2])/16,R=Math.hypot(S,z,1);T.set([-S/R,-z/R,u[I],L[p*l+x]],(p*l+x)*4)}let O=a.createTexture();a.bindTexture(a.TEXTURE_2D,O),a.texImage2D(a.TEXTURE_2D,0,a.RGBA16F,l,d,0,a.RGBA,a.FLOAT,T);for(let[p,x]of[[a.TEXTURE_MIN_FILTER,a.LINEAR],[a.TEXTURE_MAG_FILTER,a.LINEAR],[a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE],[a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE]])a.texParameteri(a.TEXTURE_2D,p,x);return O}function qe(){let a=document.createElement("canvas");a.width=512,a.height=128;let n=a.getContext("2d");n.fillStyle="#000",n.fillRect(0,0,512,128),n.strokeStyle=n.fillStyle="#fff",n.lineCap="round";let t=7,l=()=>(t=t*16807%2147483647)/2147483647;for(let d=0;d<62;d++){let u=.06+.92*(d+l()*1.5)/63,b=u*512,k=(u-.32)*118+(l()-.5)*26,M=(16+82*Math.min(1,u*1.35)*(1-.35*Math.max(0,u-.8)/.2))*(.6+.45*l());n.globalAlpha=(.35+.6*l())*Math.min(1,.35+u*1.4);for(let P=0;P<10;P++){let L=x=>[b+k*x*x,12+M*(x-.16*x*x*x)],[_,T]=L(P/10),[O,p]=L((P+1)/10);n.lineWidth=3.4*(1-P/11),n.beginPath(),n.moveTo(_,T),n.lineTo(O,p),n.stroke()}}return n.globalAlpha=.8,n.fillRect(16,8,484,5),a}function _e(a,n,t){let l=document.documentElement,d=getComputedStyle(a),u=devicePixelRatio||1,b=T=>Math.floor(T*u+.01)/u,k=+d.getPropertyValue("--cols"),M=+d.getPropertyValue("--rows"),P=b((n-2*parseFloat(d.paddingLeft))/k),L=b((t-parseFloat(d.paddingTop))/M),_={cols:k,rows:M,cw:P,rh:L,pad:b((n-P*k)/2),bar:t-L*M};for(let T of["pad","bar","cw","rh"])l.style.setProperty(`--${T}`,`${_[T]}px`);return l.style.setProperty("--hair",`${Math.max(1,Math.round(u))/u}px`),_}var Fe={alpha:!1,antialias:!1,powerPreference:"high-performance"},Ye=2479;var je=781,Se=[813,580],y=document.querySelector(".hero"),me=matchMedia("(prefers-reduced-motion: reduce)"),Ce=(a,n=0,t=1)=>Math.min(t,Math.max(n,a)),N=(a,n,t)=>a+(n-a)*t,G=(a,n=0,t=1)=>{let l=Ce((a-n)/(t-n));return l*l*(3-2*l)},he=a=>a>=1?1:a<=0?0:1-2**(-10*a),X=[{at:[-260,210,1330],key:1.2,amb:.25,go:[46,10]},{at:[1560,250,1330],key:.74,amb:.2,go:[-30,16]},{at:[620,-560,1250],key:1.15,amb:.2,go:[22,26]},{at:[120,1720,1200],key:1.2,amb:.2,go:[30,-30]}];function Ke(){let a=y.querySelector(".hero-gl"),n=y.querySelector(".hero-box"),t=a.getContext("webgl2",Fe);if(!t)throw new Error("\u6C92\u6709 WebGL2");let l=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<700,d=(o,i)=>{let f=t.createProgram();for(let[m,r]of[[t.VERTEX_SHADER,Me],[t.FRAGMENT_SHADER,o.replace("precision highp float;",`precision highp float;
#define STEPS ${i}`)]]){let w=t.createShader(m);if(t.shaderSource(w,r),t.compileShader(w),t.attachShader(f,w),!t.getShaderParameter(w,t.COMPILE_STATUS)&&!t.isContextLost())throw new Error(t.getShaderInfoLog(w))}t.bindAttribLocation(f,0,"a"),t.linkProgram(f);let s={};for(let m=0;m<t.getProgramParameter(f,t.ACTIVE_UNIFORMS);m++){let r=t.getActiveUniform(f,m).name;s[r]=t.getUniformLocation(f,r)}return{p:f,u:s}},u=d(Le,l?7:12),b=d(Ae,1);t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let k=(o,i,f)=>{let s=t.createTexture();t.bindTexture(t.TEXTURE_2D,s),t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage2D(t.TEXTURE_2D,0,i===t.RED?t.R8:t.RG8,i,t.UNSIGNED_BYTE,o),f&&t.generateMipmap(t.TEXTURE_2D);for(let[m,r]of[[t.TEXTURE_MIN_FILTER,f?t.LINEAR_MIPMAP_LINEAR:t.LINEAR],[t.TEXTURE_MAG_FILTER,t.LINEAR],[t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE],[t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE]])t.texParameteri(t.TEXTURE_2D,m,r);return s},M=document.createElement("canvas").getContext("2d"),P='"Hofie Tall"',L=[...y.querySelectorAll(".hero-line")].map((o,i)=>({el:o,k:i,txt:o.textContent.toUpperCase(),bold:o.classList.contains("glow")})),_=L.flatMap(o=>[...o.txt].map((i,f)=>({c:i,i:f,l:o,k:o.k})).filter(i=>i.c.trim())),T=.03,O=.72,p=y.querySelector(".hero-side"),x=[...document.querySelectorAll(".prologue > .cell")],I=new Float32Array(6).fill(-99),S=_,z=null,R=0,F=0,q=1,W=0,j=0,U=1,K=1,pe=!1,xe="",H=[0,0,100,100];function ne(){if(R=y.clientWidth,F=y.clientHeight,!R||!F)return;pe=R/F<1.1,W=n.offsetLeft,j=n.offsetTop,q=n.offsetWidth/Ye,U=Math.min(Math.max(devicePixelRatio||1,l?1:1.25),2),U=Math.min(U,Math.sqrt((l?125e4:42e5)/(R*F))),a.width=Math.round(R*U*K),a.height=Math.round(F*U*K);let o=y.getBoundingClientRect(),i=o.width/y.offsetWidth||1,f=getComputedStyle(document.documentElement),s=r=>parseFloat(f.getPropertyValue(r))||0;H=[s("--pad"),s("--bar"),s("--cw")||100,s("--rh")||100],x.slice(0,3).forEach((r,w)=>I.set(r.offsetWidth?[Math.round((r.offsetLeft-H[0])/H[2]),Math.round((r.offsetTop-H[1])/H[3])]:[-99,-99],w*2));for(let r of L){let w=r.el.getBoundingClientRect(),E=getComputedStyle(r.el);if(r.on=w.width>0,!r.on)continue;r.fs=parseFloat(E.fontSize),r.wt=E.fontWeight,M.font=`${r.wt} ${r.fs}px ${P}`;let g=(w.left-o.left)/i,c=(w.bottom-o.top)/i;r.x=(g-W)/q,r.w=M.measureText(r.txt).width/q;for(let v of _)if(v.l===r){let ee=M.measureText(v.c).width,fe=g+M.measureText(r.txt.slice(0,v.i+1)).width-ee;v.fs=r.fs,v.adv=ee/r.fs,v.box=[(fe-T*r.fs-W)/q,(c-(O+T)*r.fs-j)/q,(v.adv+T*2)*r.fs/q,(O+T*2)*r.fs/q]}}S=_.filter(r=>r.l.on);let m=L.map(r=>r.on?r.fs+r.wt:0).join()+"/"+U;m!==xe&&(xe=m,Ge())}function Ge(){let o=new Map;for(let c of S){let v=c.id=`${c.c}${Math.round(c.fs)}${c.l.wt}`;o.has(v)||o.set(v,{c:c.c,wt:c.l.wt,fs:c.fs*U,adv:c.adv})}let i=1,f,s,m,r=Math.min(4096,t.getParameter(t.MAX_TEXTURE_SIZE)),w=()=>{f=s=m=0;for(let c of o.values())c.f=c.fs*i,c.w=Math.ceil((c.adv+T*2)*c.f),c.h=Math.ceil((O+T*2)*c.f),f+c.w>r&&(f=0,s+=m+2,m=0),c.x=f,c.y=s,f+=c.w+2,m=Math.max(m,c.h);return s+m};for(;w()>r;)i*=.8;let E=document.createElement("canvas");E.width=r,E.height=s+m;let g=E.getContext("2d");g.fillStyle="#000",g.fillRect(0,0,E.width,E.height),g.fillStyle="#fff",g.textBaseline="alphabetic";for(let c of o.values())g.save(),g.beginPath(),g.rect(c.x,c.y,c.w,c.h),g.clip(),g.font=`${c.wt} ${c.f}px ${P}`,g.fillText(c.c,c.x+T*c.f,c.y+(O+T)*c.f),g.restore(),c.uv=[c.x/E.width,c.y/E.height,(c.x+c.w)/E.width,(c.y+c.h)/E.height];z&&t.deleteTexture(z),z=k(E,t.RED);for(let c of S)c.uv=o.get(c.id).uv}let e={t:0,on:!1,lamp:0,L:[...X[0].at],drift:0,key:0,amb:0,glow:0,sweep:1,lid:0,blink:-1,wink:2.6,next:3.4,move:1,base:[...X[0].at],from:X[0],gaze:[0,0],look:[0,0],saccade:0,mx:0,my:0,tx:0,ty:0,mouse:0,px:[0,0],busy:1,exit:0,glint:-1,at:[0,0],touch:[0,0,0],tv:0},ze=2.8,re=[13,1],ie=()=>{let o=X[e.lamp],i=G(e.move);e.from={at:[...e.base],key:N(e.from.key,o.key,i),amb:N(e.from.amb,o.amb,i)},e.lamp=(e.lamp+1)%X.length,e.move=0,e.drift=0,e.sweep=0},se=()=>{e.blink<0&&(e.blink=0)},$=.085,Q=.05,ve=.24;function Ie(o){let i=e.t+=o,f=X[e.lamp];e.busy=0;let s=i-.45,m=G(s,0,1.1);i<2.2&&(e.busy=1),i>e.next&&(e.next=i+7+Math.random()*2,ie()),e.sweep<1&&(e.sweep=Math.min(1,e.sweep+o/2.6),e.busy=1),e.glow=G(i,.15,1.7);{let h=Math.max(i-2.2,0)%(re[0]+re[1])/re[0];e.glint=h<1?N(-.25,1.45,h):9}e.move<1&&(e.move=Math.min(1,e.move+o/ze),e.busy=1);let r=e.move*e.move*e.move*(e.move*(e.move*6-15)+10),w=f.at.map((h,C)=>N(e.from.at[C],h,r)),E=N(e.from.key,f.key,r),g=N(e.from.amb,f.amb,r);if(e.blink>=0){e.busy=1;let h=e.blink+=o;e.lid=h<$?(h/$)**1.6:h<$+Q?1:1-G(h,$+Q,$+Q+ve),h>$+Q+ve&&(e.blink=-1,e.lid=0,e.wink=i+2.6+Math.random()*3.4)}else i>e.wink&&se();e.drift+=o;let c=Math.sin(e.drift*.42)*2.4,v=w.map((h,C)=>C<2?h+f.go[C]*c*2.2*r:h);if(e.base=[...v],e.mouse>.001){let h=.82*e.mouse;v[0]=N(v[0],(e.px[0]-600)*1.5+600,h),v[1]=N(v[1],(e.px[1]-700)*1.4+700,h),v[2]=N(v[2],1240,h)}let ee=1-Math.exp(-o*5);if(e.L=e.L.map((h,C)=>h+(v[C]-h)*ee),e.key=E*m,e.amb=N(.03,g,G(s,0,1.1)),e.mouse>.3){let h=e.px[0]-Se[0],C=e.px[1]-Se[1],V=Math.hypot(h,C)||1,oe=Math.min(V/620,1);e.look=[h/V*oe*17,C/V*oe*8]}else i>e.saccade&&(e.saccade=i+1.1+Math.random()*2.2,e.look=Math.random()<.45?[0,0]:[(Math.random()-.5)*20,(Math.random()-.5)*7]);let fe=1-Math.exp(-o*26);e.gaze=e.gaze.map((h,C)=>h+(e.look[C]-h)*fe),Math.hypot(e.look[0]-e.gaze[0],e.look[1]-e.gaze[1])>.4&&(e.busy=1),e.mx+=(e.tx-e.mx)*(1-Math.exp(-o*4)),e.my+=(e.ty-e.my)*(1-Math.exp(-o*4)),Math.abs(e.tx-e.mx)+Math.abs(e.ty-e.my)>.004&&(e.busy=1);let D=e.touch,We=1-G(e.exit,0,.25),$e=l?.8:performance.now()-e.moved<3200&&e.at[1]>0?1:0;l&&(e.at=[R*(.54+.34*Math.sin(i*.23+2.2)),F*(.36+.22*Math.sin(i*.17))]),D[2]<.01&&(D[0]=e.at[0],D[1]=e.at[1]);{let h=1-Math.exp(-o*7);D[0]+=(e.at[0]-D[0])*h,D[1]+=(e.at[1]-D[1])*h}e.tv+=(($e*We*G(i,1.6,3)-D[2])*52-e.tv*10)*Math.min(o,.04),D[2]=Math.max(0,D[2]+e.tv*Math.min(o,.04)),performance.now()-e.moved>3200?e.mouse+=-e.mouse*(1-Math.exp(-o*1.2)):e.mouse+=(1-e.mouse)*(1-Math.exp(-o*6));let te=e.exit;te>0&&(e.busy=1);for(let h of S){let C=.12+.26*h.k+.032*h.i,V=he((i-C)/.9),oe=h.l.bold?1:-1,Be=h.dx||0;h.dx=oe*1500*(1-V)+te*te*(900+h.i*90),h.sm=Ce((h.dx-Be)*1.9*Math.min(1,.0167/Math.max(o,.004)),-420,420),h.a=Math.min(1,V*2.2)*(1-G(te,.55,1)),Math.abs(h.sm)>1&&(e.busy=1)}}let ce=document.querySelector(".squad"),ye=[{el:ce?.querySelector(".far"),at:.55,from:[.55,.1],out:[.9,.25],par:.5,sway:.012,op:.6},{el:ce?.querySelector(".near"),at:.3,from:[.42,.55],out:[-.75,-1.05],par:1.1,sway:.022,op:1},{el:ce?.querySelector(".birdie"),at:.62,from:[-.5,-.45],out:[-1.6,-1.5],par:1.7,sway:.035,op:1}].filter(o=>o.el);function we(o){let i=H[3],f=e.exit;ye.forEach((s,m)=>{let r=o?1:he((e.t-s.at)/1.25),w=o?0:f*f,E=o?0:Math.sin(e.t*.9+m*1.9)*s.sway*r,g=(s.from[0]*(1-r)+s.out[0]*w)*i-(o?0:e.mx*22*s.par),c=(s.from[1]*(1-r)+s.out[1]*w+E)*i-(o?0:e.my*14*s.par);s.el.style.transform=`translate(-50%, -50%) translate(${g.toFixed(2)}px, ${c.toFixed(2)}px)`,s.el.style.opacity=(s.op*G(r,0,.7)*(1-G(f,.3,.92))).toFixed(3)})}function De(){Object.assign(e,{t:99,key:1,amb:X[0].amb,lid:0,glow:1,sweep:1,glint:9,touch:[0,0,0],L:[X[0].at[0]+60,X[0].at[1],X[0].at[2]],gaze:[0,0],mx:0,my:0});for(let o of _)Object.assign(o,{dx:0,sm:0,a:1-G(e.exit,.3,1)})}let ge=null,Ne={at:[0,0,1,2],arc:[0,3],free:0,lit:0};function le(){let o=U*K;t.viewport(0,0,a.width,a.height);let i=[-e.mx*26+Math.sin(e.t*.7)*2.2,-e.my*18+Math.cos(e.t*.55)*2.6],f=m=>{t.useProgram(m.p);let r=m.u;t.uniform4f(r.uView,q*o,W*o,j*o,a.width),t.uniform1f(r.uH,a.height),t.uniform3f(r.uL,...e.L),t.uniform1f(r.uKey,e.key),t.uniform1f(r.uAmb,e.amb),t.uniform1f(r.uT,me.matches?0:e.t),t.uniform2f(r.uPar,...i),t.uniform1f(r.uSweep,G(e.sweep))};t.disable(t.BLEND),f(u),ge.forEach((m,r)=>{t.activeTexture(t.TEXTURE0+r),t.bindTexture(t.TEXTURE_2D,m)}),["tFace","tRacket","tMask","tRelief","tLash"].forEach((m,r)=>t.uniform1i(u.u[m],r)),t.uniform2f(u.u.uGaze,...e.gaze),t.uniform1f(u.u.uLid,e.lid),t.uniform1f(u.u.uIn,he(e.t/.95)),t.uniform1f(u.u.uTall,pe?1:0),t.uniform1f(u.u.uGlow,e.glow),t.uniform1f(u.u.uOut,e.out||0),t.uniform4f(u.u.uGrid,...H),t.uniform2f(u.u.uCss,R,F),t.uniform1f(u.u.uGlint,e.glint),t.uniform3f(u.u.uTouch,...e.touch),t.uniform2fv(u.u["uTile[0]"],I);let s=y.ring||Ne;if(t.uniform4f(u.u.uRing,...s.at),t.uniform4f(u.u.uLoose,...s.arc,s.free,s.lit),t.uniform4f(u.u.uQuad,-W/q,-j/q,R/q,F/q),t.drawArrays(t.TRIANGLE_STRIP,0,4),!e.plain){t.enable(t.BLEND),f(b),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,z),t.uniform1i(b.u.tGlyph,0);for(let m of S){if(m.a<=0)continue;let[r,w,E,g]=m.box,c=r+m.dx,v=Math.abs(m.sm)<1?0:m.sm;t.uniform4f(b.u.uBox,c,w,E,g),t.uniform4f(b.u.uCell,...m.uv),t.uniform4f(b.u.uInk,m.l.x,m.l.bold?m.l.w:0,m.a,-v),t.uniform4f(b.u.uQuad,c-Math.max(v,0),w,E+Math.abs(v),g),t.drawArrays(t.TRIANGLE_STRIP,0,4)}}}let Ee=0,Z=0,ue=0,be=0,J=!0;function Te(o){requestAnimationFrame(Te);let i=Math.min((o-Ee)/1e3||0,.05);if(Ee=o,!e.on||y.style.visibility==="hidden"||!R)return;let f=y.out||0,s=f!==e.out;if(e.out=f,e.exit=G(f,0,.55),s&&y.style.setProperty("--exit",e.exit.toFixed(3)),me.matches){(J||s)&&(J=!1,De(),le(),we(!0));return}Z+=i,!(l&&!e.busy&&!s&&Z<.031)&&(Ie(Z),le(),we(),i>0&&(ue+=i,++be===50&&(ue/50>.025&&K>.55&&(K*=.85,ne(),le()),ue=be=0)),Z=0)}addEventListener("pointermove",o=>{if(o.pointerType!=="mouse"||!R)return;let i=y.getBoundingClientRect(),f=i.width/R||1;e.tx=o.clientX/innerWidth-.5,e.ty=o.clientY/innerHeight-.5,e.at=[(o.clientX-i.left)/f,(o.clientY-i.top)/f],e.px=[(e.at[0]-W)/q-je,(e.at[1]-j)/q],e.moved=performance.now()},{passive:!0});let B=null;addEventListener("pointerdown",o=>{B=[o.clientX,o.clientY,performance.now()]},{passive:!0}),addEventListener("pointerup",o=>{B&&Math.hypot(o.clientX-B[0],o.clientY-B[1])<8&&performance.now()-B[2]<350&&!o.target.closest("a, button")&&(se(),ie()),B=null},{passive:!0});let ke,Xe=()=>{clearTimeout(ke),ke=setTimeout(()=>{e.on&&(ne(),J=!0)},90)};new ResizeObserver(Xe).observe(y),me.addEventListener("change",()=>{J=!0,e.t=99}),a.addEventListener("webglcontextlost",o=>{o.preventDefault(),e.on=!1,de()}),e.moved=-1e9;let Oe=o=>new Promise((i,f)=>{let s=new Image;s.onload=()=>s.decode?s.decode().then(()=>i(s),()=>i(s)):i(s),s.onerror=()=>f(new Error("\u4E3B\u8996\u89BA\u5716\u5C64\u8F09\u5165\u5931\u6557")),s.src=o});async function Ue(){let o=["face","racket","mask"];return location.protocol!=="file:"?o.map(i=>`assets/img/hero/${i}${l?"-m":""}.webp`):(await new Promise((i,f)=>{let s=document.createElement("script");s.src="assets/img/hero/layers.js",s.onload=i,s.onerror=f,document.head.append(s)}),window.HOFIE_HERO)}let He=Promise.all([400,800].map(o=>document.fonts.load(`${o} 100px ${P}`,"FASTER"))).catch(()=>{});Ue().then(o=>Promise.all([...o.map(Oe),He,...ye.map(i=>i.el.decode?.().catch(()=>{}))])).then(([o,i,f])=>{ge=[k(o,t.RED,!0),k(i,t.RED,!0),k(f,t.RED,!0),Pe(t,o),k(qe(),t.RED)],ne(),e.on=!0,y.classList.add("ready"),requestAnimationFrame(s=>{Te(s),requestAnimationFrame(ae)})}).catch(o=>{console.error(o),de(),ae()}),y.state=e,y.play={change:ie,blink:se}}function de(){if(y.classList.contains("flat"))return;y.classList.add("flat");let a=new Image;a.src="assets/img/bn.webp",a.alt="Faster than the smash.",a.className="hero-flat",y.prepend(a)}var Qe=document.documentElement,ae=()=>{};if(y&&y.querySelector(".hero-gl").getContext("webgl2",Fe)){Qe.classList.add("live","boot","prep");let a=document.querySelector(".stage");if(_e(document.querySelector(".grid"),a.clientWidth,a.clientHeight-parseFloat(getComputedStyle(a).paddingBottom)),location.protocol!=="file:"){let n=document.createElement("link");n.rel="preload",n.as="fetch",n.crossOrigin="anonymous",n.fetchPriority="low",n.href=`assets/v3/shuttle-${matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<700?"s":"l"}.bin`,document.head.append(n)}window.HOFIE_OPEN=new Promise(n=>{ae=n});try{Ke()}catch(n){console.error(n),de(),ae()}}})();
