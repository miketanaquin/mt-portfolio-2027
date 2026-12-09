import { baseRotation, makeOrbit } from './orbit.mjs';

const vertexSource = `
attribute vec3 point;
attribute vec3 normal;
attribute vec2 uv;
uniform vec3 angles;
varying vec3 n;
varying vec2 texturePosition;

vec3 rotate(vec3 p) {
  vec3 s = sin(angles);
  vec3 c = cos(angles);
  p = vec3(p.x, p.y*c.x-p.z*s.x, p.y*s.x+p.z*c.x);
  p = vec3(p.x*c.y+p.z*s.y, p.y, -p.x*s.y+p.z*c.y);
  return vec3(p.x*c.z-p.y*s.z, p.x*s.z+p.y*c.z, p.z);
}

void main() {
  vec3 p = rotate(point);
  n = rotate(normal);
  texturePosition = uv;
  gl_Position = vec4(p.x*.5763, p.y*.6738, -p.z*.42, 1.0-p.z*.08);
}
`;
const fragmentSource = `
precision mediump float;
varying vec3 n;
varying vec2 texturePosition;
uniform float light;
uniform float wire;

void main() {
  vec3 normal = normalize(n);
  float diffuse = max(0.0, dot(normal, vec3(-.50,.70,.48)));
  float specular = pow(max(0.0, dot(normal, vec3(-.22,.34,.91))),29.0);
  float blue = pow(max(0.0, dot(normal, vec3(.75,-.22,.61))),11.0);
  float rim = pow(1.0-max(0.0,normal.z),3.0);
  float brush = sin(texturePosition.y*246.0 + sin(texturePosition.x*168.0)*.42);
  vec3 color = vec3(13.,19.,31.) + diffuse*vec3(44.,48.,63.) + specular*vec3(165.,171.,181.)
    + blue*vec3(27.,49.,119.) + rim*vec3(14.,26.,75.) + brush*vec3(5.,5.,7.);
  gl_FragColor = vec4(mix(color*light/255.,vec3(.35,.58,1.)*light,wire),1.);
}
`;

export function createOrbit(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  const shaders: WebGLShader[] = [];
  const buffers: WebGLBuffer[] = [];
  const dispose = () => {
    buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    shaders.forEach((shader) => gl.deleteShader(shader));
    gl.deleteProgram(program);
  };

  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) { dispose(); return null; }
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { dispose(); return null; }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return null; }
  gl.useProgram(program);
  const mesh = makeOrbit();
  const geometry = gl.createBuffer();
  const solid = gl.createBuffer();
  const wire = gl.createBuffer();
  for (const buffer of [geometry, solid, wire]) if (buffer) buffers.push(buffer);
  if (!geometry || !solid || !wire) { dispose(); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.vertices.flatMap(({ point, normal, uv }) => [...point, ...normal, ...uv])), gl.STATIC_DRAW);
  for (const [name, size, offset] of [['point', 3, 0], ['normal', 3, 12], ['uv', 2, 24]] as const) {
    const attribute = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 32, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, solid);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.triangles), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wire);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.edges), gl.STATIC_DRAW);
  const angles = gl.getUniformLocation(program, 'angles');
  const lightUniform = gl.getUniformLocation(program, 'light');
  const wireUniform = gl.getUniformLocation(program, 'wire');
  gl.enable(gl.DEPTH_TEST);

  // The fixed-aspect canvas matches the pre-rendered fallback projection.
  const draw = (x = 0, y = 0, z = 0, wireframe = false, light = 1) => {
    const ratio = Math.min(devicePixelRatio, 1.5);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(angles, baseRotation[0] + x, baseRotation[1] + y, baseRotation[2] + z);
    gl.uniform1f(lightUniform, light);
    gl.uniform1f(wireUniform, Number(wireframe));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wireframe ? wire : solid);
    gl.drawElements(wireframe ? gl.LINES : gl.TRIANGLES, wireframe ? mesh.edges.length : mesh.triangles.length, gl.UNSIGNED_SHORT, 0);
  };

  return { draw, dispose };
}
