/**
 * Shader del pulso de datos: la posición real del quad billboard se calcula
 * en el vertex shader a partir de `aStart`/`aEnd` (no del `instanceMatrix`,
 * que aquí no se usa). Por eso el InstancedMesh que lo use debe llevar
 * `frustumCulled={false}` — su bounding sphere real no reflejaría estas posiciones.
 */
export const pulseVertexShader = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aEnd;
  attribute float aOffset;
  attribute float aSpeed;
  attribute float aSize;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uMotion;
  /** 0 = punto redondo (efectos reducidos); 1 = estela de cometa. */
  uniform float uTrail;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vFade;
  varying float vTrail;

  void main() {
    float t = fract(aOffset + uTime * aSpeed * uMotion);
    vec3 center = mix(aStart, aEnd, t);

    vFade = smoothstep(0.0, 0.14, t) * (1.0 - smoothstep(0.85, 1.0, t));
    vUv = uv;
    vColor = aColor;
    vTrail = uTrail;

    vec4 mv = modelViewMatrix * vec4(center, 1.0);
    // Dirección de avance en espacio de vista: el quad se estira hacia atrás
    // a lo largo de la arista para dibujar la estela.
    vec4 mvNext = modelViewMatrix * vec4(mix(aStart, aEnd, min(t + 0.02, 1.0)), 1.0);
    vec2 dir = mvNext.xy - mv.xy;
    float len = length(dir);
    dir = len > 1e-5 ? dir / len : vec2(1.0, 0.0);
    vec2 perp = vec2(-dir.y, dir.x);
    float stretch = mix(1.0, 4.0, uTrail);
    // position.x ∈ [-0.5, 0.5]: la parte negativa (cola) se alarga, la cabeza no.
    float along = position.x < 0.0 ? position.x * stretch : position.x;
    mv.xy += (dir * along + perp * position.y) * aSize;
    gl_Position = projectionMatrix * mv;
  }
`;

export const pulseFragmentShader = /* glsl */ `
  precision mediump float;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vFade;
  varying float vTrail;

  void main() {
    // Con estela (stretch = 4) el quad mide 2.5 unidades en X: vUv.x = 0 es
    // el final de la cola y el centro del pulso cae en vUv.x = 4/5.
    float headX = mix(0.5, 0.8, vTrail);
    vec2 p = vUv - vec2(headX, 0.5);
    p.x *= mix(1.0, 2.5, vTrail);
    float d = length(p) * 2.0;
    float core = 1.0 - smoothstep(0.0, 0.35, d);
    float halo = pow(1.0 - clamp(d, 0.0, 1.0), 3.0);
    float tail = vTrail
      * smoothstep(0.0, headX, vUv.x)
      * (1.0 - smoothstep(headX, 1.0, vUv.x))
      * (1.0 - smoothstep(0.0, 0.5, abs(vUv.y - 0.5) * 2.0));
    float a = (core + halo * 0.55 + tail * 0.35) * vFade;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor * (1.0 + core * 0.6), a);
  }
`;

/** Estrellas del fondo: puntos redondos con parpadeo suave opcional. */
export const starVertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uTwinkle;
  uniform float uPixelRatio;

  varying vec3 vColor;

  void main() {
    float tw = 1.0 - uTwinkle * 0.35 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase));
    vColor = aColor * tw;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio;
  }
`;

export const starFragmentShader = /* glsl */ `
  precision mediump float;

  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.2, 1.0, d);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;
