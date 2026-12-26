// WebGL2 CRT / Jagged Phosphor / VHS Glitch Post-Processing Pipeline
// Styled after vertical Trinitron RGB aperture grilles, soft corner defocus,
// prismatic VHS tracking tear bands, and warm phosphor bloom.

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_tex;
uniform vec2 u_srcRes;
uniform vec2 u_dstRes;
uniform float u_time;
uniform float u_maskStrength;
uniform float u_scanStrength;
uniform float u_edgeBlur;
uniform float u_chroma;
uniform float u_glitch;
uniform float u_bloom;
uniform float u_tearBoost;
uniform float u_flash;
uniform float u_curve;
uniform float u_rewind;
uniform float u_degauss;
uniform float u_power;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

// Barrel CRT curvature (scales down gently on full-screen portrait phones so corners never clip)
vec2 curveUV(vec2 uv) {
  vec2 c = uv * 2.0 - 1.0;
  vec2 offset = c.yx / vec2(4.6, 4.1);
  c = c + c * offset * offset * u_curve;
  return c * 0.5 + 0.5;
}

// Jagged pixel-snapped texture fetch with subtle horizontal analog ringing
vec3 sampleJagged(vec2 uv, float blurAmt) {
  // Flip Y because Canvas2D origin is top-left
  vec2 fuv = vec2(uv.x, 1.0 - uv.y);

  // Quantize UV gently in retro mode, stay razor-sharp in 2x HD-CRT mode!
  vec2 px = fuv * u_srcRes;
  vec2 snapped = (floor(px) + 0.5) / u_srcRes;
  float hdFactor = smoothstep(420.0, 640.0, u_srcRes.x);
  vec2 sampleUv = mix(snapped, fuv, clamp(max(blurAmt * 0.65, hdFactor * 0.88), 0.05, 0.94));

  vec3 col = texture(u_tex, sampleUv).rgb;
  if (blurAmt > 0.02) {
    vec2 texel = (1.0 / u_srcRes) * (0.65 + blurAmt * 2.1);
    vec3 b = vec3(0.0);
    b += texture(u_tex, sampleUv + vec2( texel.x,  0.0)).rgb * 0.22;
    b += texture(u_tex, sampleUv + vec2(-texel.x,  0.0)).rgb * 0.22;
    b += texture(u_tex, sampleUv + vec2( 0.0,  texel.y)).rgb * 0.18;
    b += texture(u_tex, sampleUv + vec2( 0.0, -texel.y)).rgb * 0.18;
    b += texture(u_tex, sampleUv + vec2( texel.x,  texel.y)).rgb * 0.05;
    b += texture(u_tex, sampleUv + vec2(-texel.x, -texel.y)).rgb * 0.05;
    b += texture(u_tex, sampleUv + vec2( texel.x, -texel.y)).rgb * 0.05;
    b += texture(u_tex, sampleUv + vec2(-texel.x,  texel.y)).rgb * 0.05;
    col = mix(col, b, clamp(blurAmt * 0.78, 0.0, 0.85));
  }
  return col;
}

void main() {
  vec2 uv = curveUV(v_uv);

  // Outside curved tube = deep CRT bezel shadow
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    outColor = vec4(0.008, 0.007, 0.012, 1.0);
    return;
  }

  // CRT Tube Power-On / Channel-Switch horizontal phosphor beam expansion!
  float powerFlash = 0.0;
  if (u_power < 0.995) {
    float p = clamp(u_power, 0.02, 1.0);
    float yScale = mix(14.0, 1.0, smoothstep(0.0, 0.85, p));
    float xScale = mix(2.2, 1.0, smoothstep(0.0, 0.45, p));
    vec2 pUv = (uv - 0.5) * vec2(xScale, yScale) + 0.5;
    if (pUv.x < 0.0 || pUv.x > 1.0 || pUv.y < 0.0 || pUv.y > 1.0) {
      float lineGlow = exp(-abs(uv.y - 0.5) * (36.0 + p * 40.0)) * (1.0 - p) * 1.3;
      outColor = vec4(vec3(0.86, 0.96, 1.0) * lineGlow, 1.0);
      return;
    }
    uv = pUv;
    powerFlash = (1.0 - p) * 0.65;
  }

  // Authentic Sony Trinitron Electromagnetic DEGAUSS coil warp!
  vec3 degaussTint = vec3(0.0);
  if (u_degauss > 0.005) {
    vec2 dc = uv - 0.5;
    float dr = length(dc);
    float phase = dr * 18.0 - (1.0 - u_degauss) * 20.0;
    float wave = sin(phase) * u_degauss * u_degauss;
    float twist = cos(phase * 0.7) * u_degauss * 0.028;
    uv += normalize(dc + vec2(0.0001)) * wave * 0.036 + vec2(-dc.y, dc.x) * twist;
    uv = clamp(uv, 0.001, 0.999);
    // Rainbow magnetic purity ring across phosphor mask (vibrant yet legible!)
    float ring = smoothstep(0.28, 0.0, abs(dr - (1.0 - u_degauss) * 0.95));
    vec3 magRainbow = 0.5 + 0.5 * cos(phase * 1.4 + vec3(0.0, 2.094, 4.188));
    degaussTint = magRainbow * (ring * 0.42 + u_degauss * 0.12);
  }

  vec2 centered = uv - 0.5;
  float edgeDist = length(centered * vec2(1.12, 1.08));
  float cornerFactor = smoothstep(0.28, 0.78, edgeDist);

  // Analog horizontal sync jitter (gives jagged live-signal teeth!)
  float glitchPower = clamp(u_glitch * 0.65 + u_tearBoost + u_rewind * 0.9, 0.0, 1.8);
  float rowIdx = floor(uv.y * u_srcRes.y);
  float timeStep = floor(u_time * 18.0);
  float rowJitter = (hash11(rowIdx * 0.37 + timeStep * 13.7) - 0.5) * 2.0;

  // Periodic VHS tracking band (inspired by the EXT3 Rei Ayanami prismatic rainbow slash!)
  float bandCenter = fract(u_time * 0.12 + 0.22);
  float bandTilt = (uv.x - 0.5) * 0.048; // slight diagonal VHS tracking tear slash!
  float bandWave = sin(uv.x * 16.0 + u_time * 6.0) * 0.009 + bandTilt;
  float bandMask = smoothstep(0.036 + u_tearBoost * 0.075, 0.0, abs(uv.y - (bandCenter + bandWave)));
  // Occasional brief analog hiccup during calm play, or dramatic prismatic slash during tearBoost events
  float burstOn = step(0.84 - u_tearBoost * 0.78, hash11(floor(u_time * 1.9)));
  float activeBand = bandMask * max(burstOn * u_glitch * 0.85, u_tearBoost);

  // Authentic 1994 VHS High-Speed Rewind white snow tracking lines scrolling upward!
  float rewSnow = 0.0;
  float rewOffset = 0.0;
  if (u_rewind > 0.01) {
    float r1 = smoothstep(0.036, 0.0, abs(fract(uv.y * 3.0 - u_time * 2.8) - 0.5));
    float r2 = smoothstep(0.018, 0.0, abs(fract(uv.y * 5.0 - u_time * 4.2 + 0.3) - 0.5));
    float snowNoise = hash12(vec2(floor(uv.x * u_srcRes.x * 0.75), rowIdx + floor(u_time * 42.0)));
    rewSnow = (r1 * 0.95 + r2 * 0.65) * u_rewind * (0.45 + snowNoise * 0.85);
    rewOffset = rowJitter * (r1 * 0.034 + 0.006) * u_rewind;
  }

  // Subtle constant jagged teeth on edges + big tear on activeBand + rewind tear
  float jagOffset = rowJitter * (0.00055 * (0.35 + u_glitch))
                  + rowJitter * activeBand * 0.022
                  + sin(uv.y * 190.0 + u_time * 24.0) * activeBand * 0.008
                  + rewOffset;

  vec2 dUv = uv;
  dUv.x = clamp(dUv.x + jagOffset, 0.001, 0.999);

  // Soft edge defocus + slight general CRT beam bloom (crisp center, soft dreamy corners)
  float blurAmt = 0.04 + u_edgeBlur * (0.08 + cornerFactor * 0.88);

  // Chromatic aberration (stronger near screen edges and inside VHS tear band)
  float caBase = (0.0014 + u_chroma * 0.0042) * (0.45 + cornerFactor * 1.45) + activeBand * 0.014;
  vec2 caDir = normalize(centered + vec2(0.0001)) * caBase;
  // Also add horizontal RGB phosphor misalignment
  vec2 rOff = caDir + vec2(caBase * 0.55, 0.0);
  vec2 bOff = -caDir - vec2(caBase * 0.55, 0.0);

  vec3 col;
  col.r = sampleJagged(clamp(dUv + rOff, 0.001, 0.999), blurAmt).r;
  col.g = sampleJagged(dUv, blurAmt * 0.92).g;
  col.b = sampleJagged(clamp(dUv + bOff, 0.001, 0.999), blurAmt).b;

  // Prismatic rainbow interference across active VHS tracking tear (EXT3 Rei Reference!)
  if (activeBand > 0.01) {
    float prismPhase = uv.x * 8.5 + uv.y * 46.0 - u_time * 6.5;
    vec3 prism = 0.5 + 0.5 * cos(prismPhase + vec3(0.0, 2.094, 4.188));
    // Hot vermilion-orange -> electric magenta -> neon cyan -> acid lime VHS rainbow streak!
    float sparkle = hash12(vec2(floor(uv.x * u_srcRes.x * 0.8), rowIdx + timeStep));
    vec3 tearColor = mix(prism, vec3(1.0, 0.36, 0.06), 0.32) * (0.72 + sparkle * 1.05);
    col = mix(col, col * 0.40 + tearColor * 1.28, clamp(activeBand * 0.78, 0.0, 0.86));
  }

  // Subtle Riso / Chromatic Cobalt-Cyan vs Vermilion-Orange edge warmth (Snorlax reference energy!)
  float edgeGlow = smoothstep(0.32, 0.85, edgeDist);
  col += vec3(0.032, 0.010, -0.008) * edgeGlow * max(0.0, centered.x) * 0.9;
  col += vec3(-0.006, 0.018, 0.036) * edgeGlow * max(0.0, -centered.x) * 0.9;

  // Phosphor Bloom / Halation (wide warm/cyan glow around bright pixels — consistent radius in HD-CRT!)
  if (u_bloom > 0.01) {
    vec2 fuv = vec2(dUv.x, 1.0 - dUv.y);
    vec2 stepB = 3.2 / min(u_srcRes, vec2(420.0, 320.0));
    vec3 glow = vec3(0.0);
    glow += texture(u_tex, clamp(fuv + vec2( stepB.x,  0.0), 0.0, 1.0)).rgb;
    glow += texture(u_tex, clamp(fuv + vec2(-stepB.x,  0.0), 0.0, 1.0)).rgb;
    glow += texture(u_tex, clamp(fuv + vec2( 0.0,  stepB.y), 0.0, 1.0)).rgb;
    glow += texture(u_tex, clamp(fuv + vec2( 0.0, -stepB.y), 0.0, 1.0)).rgb;
    glow += texture(u_tex, clamp(fuv + vec2( stepB.x,  stepB.y) * 1.4, 0.0, 1.0)).rgb;
    glow += texture(u_tex, clamp(fuv + vec2(-stepB.x, -stepB.y) * 1.4, 0.0, 1.0)).rgb;
    glow += texture(u_tex, clamp(fuv + vec2( stepB.x, -stepB.y) * 1.4, 0.0, 1.0)).rgb;
    glow += texture(u_tex, clamp(fuv + vec2(-stepB.x,  stepB.y) * 1.4, 0.0, 1.0)).rgb;
    glow /= 8.0;
    vec3 bright = max(glow - vec3(0.32), vec3(0.0));
    col += bright * (u_bloom * 0.95);
  }

  // Vertical RGB Aperture Grille / Phosphor Triads (prominent like Ref Image 3!)
  // Scales cleanly to display pixels so vertical phosphor ribs are unmistakable
  float triadX = gl_FragCoord.x * 0.66;
  float sub = mod(floor(triadX), 3.0);
  vec3 mask = vec3(0.68);
  if (sub < 0.5) {
    mask = vec3(1.18, 0.72, 0.76);
  } else if (sub < 1.5) {
    mask = vec3(0.74, 1.18, 0.74);
  } else {
    mask = vec3(0.76, 0.76, 1.22);
  }
  // Subtle dark slot grille gap between every 3rd column
  float rib = 0.86 + 0.14 * sin(gl_FragCoord.x * 2.09439);
  col *= mix(vec3(1.0), mask * rib, u_maskStrength * 0.78);

  // Horizontal CRT Scanlines locked to authentic 288-line Trinitron raster (no moire in 2x HD-CRT!)
  float scanLines = min(u_srcRes.y, 288.0);
  float scanWave = sin(uv.y * scanLines * 3.14159265 * 2.0);
  float scanDark = 1.0 - u_scanStrength * 0.36 * (0.5 - 0.5 * scanWave);
  // Brighter phosphors swell slightly and eat into scanlines (real CRT beam blooming)
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col *= mix(scanDark, 1.0, clamp(luma * 0.45, 0.0, 0.45));

  // Fine analog tape grain + subtle PS1 4x4 Bayer ordered shadow dither (Style #2 grit in darks!) + 60Hz hum bar
  float grain = (hash12(gl_FragCoord.xy + fract(u_time * 19.3) * 100.0) - 0.5) * (0.042 + u_glitch * 0.036);
  float humBar = 1.0 + 0.024 * sin(uv.y * 6.2831 - u_time * 2.1);
  vec2 bp = mod(floor(gl_FragCoord.xy * 0.5), 4.0);
  float bayer = fract(dot(bp, vec2(0.25, 0.0625)) + mod(bp.x + bp.y, 2.0) * 0.5) - 0.5;
  float darkWeight = smoothstep(0.52, 0.08, luma); // PS1 ordered dither lives in the shadows so bright ink stays crisp!
  col = col * humBar + grain + bayer * darkWeight * 0.052;
  // Subtle cinematic color-theory shadow grading (deep bruised indigo-plum shadow floor!)
  col = mix(col, col * vec3(0.92, 0.90, 1.06) + vec3(0.014, 0.008, 0.026), darkWeight * 0.36);

  // Damage/pulse flash tint + VHS Rewind Snow + Degauss Magnetic Rainbow + CRT Power Warmup
  col += vec3(1.0, 0.35, 0.25) * u_flash * 0.38;
  if (rewSnow > 0.01) {
    col = mix(col, vec3(0.92, 0.97, 1.0), clamp(rewSnow * 0.82, 0.0, 0.88));
  }
  if (u_rewind > 0.01) {
    col = mix(col, col * vec3(0.86, 0.96, 1.12), u_rewind * 0.32);
  }
  col += degaussTint;
  col += vec3(0.88, 0.96, 1.0) * powerFlash;

  // Curved glass vignette + faint glass reflection streak
  float vig = smoothstep(1.04, 0.28, edgeDist);
  col *= mix(0.46, 1.09, vig);

  // Subtle curved tube glass sheen in upper-left
  float sheen = smoothstep(0.55, 0.0, length((uv - vec2(0.22, 0.18)) * vec2(1.0, 1.8))) * 0.035;
  col += vec3(0.75, 0.9, 1.0) * sheen;

  // Crisp edge fade right at bezel lip
  vec2 edgeFade = smoothstep(vec2(0.0), vec2(0.018), uv) * smoothstep(vec2(0.0), vec2(0.018), 1.0 - uv);
  col *= edgeFade.x * edgeFade.y;

  // Slight filmic contrast punch so pastel tiles and neon crayon pop
  col = pow(max(col, vec3(0.0)), vec3(0.94));
  col = clamp(col * 1.06, 0.0, 1.0);

  outColor = vec4(col, 1.0);
}
`;

export class CRTPostProcessor {
  constructor(glCanvas) {
    this.canvas = glCanvas;
    this.gl = glCanvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    this.fallbackCtx = this.gl ? null : glCanvas.getContext("2d");
    this.params = {
      maskStrength: 0.58,
      scanStrength: 0.54,
      edgeBlur: 0.34,
      chroma: 0.44,
      glitch: 0.28,
      bloom: 0.48,
    };
    if (this.gl) this._initGL();
  }

  _compile(type, src) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  _initGL() {
    const gl = this.gl;
    const vs = this._compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = this._compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog));
    }
    this.prog = prog;
    gl.useProgram(prog);

    const verts = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // LINEAR allows the shader to mix between snapped jagged pixels and soft edge blur
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.u = {
      tex: gl.getUniformLocation(prog, "u_tex"),
      srcRes: gl.getUniformLocation(prog, "u_srcRes"),
      dstRes: gl.getUniformLocation(prog, "u_dstRes"),
      time: gl.getUniformLocation(prog, "u_time"),
      maskStrength: gl.getUniformLocation(prog, "u_maskStrength"),
      scanStrength: gl.getUniformLocation(prog, "u_scanStrength"),
      edgeBlur: gl.getUniformLocation(prog, "u_edgeBlur"),
      chroma: gl.getUniformLocation(prog, "u_chroma"),
      glitch: gl.getUniformLocation(prog, "u_glitch"),
      bloom: gl.getUniformLocation(prog, "u_bloom"),
      tearBoost: gl.getUniformLocation(prog, "u_tearBoost"),
      flash: gl.getUniformLocation(prog, "u_flash"),
      curve: gl.getUniformLocation(prog, "u_curve"),
      rewind: gl.getUniformLocation(prog, "u_rewind"),
      degauss: gl.getUniformLocation(prog, "u_degauss"),
      power: gl.getUniformLocation(prog, "u_power"),
    };
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round(rect.width * dpr));
    const h = Math.max(240, Math.round(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      if (this.gl) this.gl.viewport(0, 0, w, h);
    }
  }

  render(sourceCanvas, time, tearBoost = 0, flash = 0, curveAmt = 1.0, rewindAmt = 0, degaussAmt = 0, powerAmt = 1.0) {
    this.resize();
    if (!this.gl) {
      if (this.fallbackCtx) {
        this.fallbackCtx.imageSmoothingEnabled = false;
        this.fallbackCtx.drawImage(sourceCanvas, 0, 0, this.canvas.width, this.canvas.height);
      }
      return;
    }
    const gl = this.gl;
    gl.useProgram(this.prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

    gl.uniform1i(this.u.tex, 0);
    gl.uniform2f(this.u.srcRes, sourceCanvas.width, sourceCanvas.height);
    gl.uniform2f(this.u.dstRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.u.time, time);
    gl.uniform1f(this.u.maskStrength, this.params.maskStrength);
    gl.uniform1f(this.u.scanStrength, this.params.scanStrength);
    gl.uniform1f(this.u.edgeBlur, this.params.edgeBlur);
    gl.uniform1f(this.u.chroma, this.params.chroma);
    gl.uniform1f(this.u.glitch, this.params.glitch);
    gl.uniform1f(this.u.bloom, this.params.bloom);
    gl.uniform1f(this.u.tearBoost, tearBoost);
    gl.uniform1f(this.u.flash, flash);
    gl.uniform1f(this.u.curve, curveAmt);
    gl.uniform1f(this.u.rewind, rewindAmt);
    gl.uniform1f(this.u.degauss, degaussAmt);
    gl.uniform1f(this.u.power, powerAmt);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
