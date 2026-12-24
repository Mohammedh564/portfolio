/* Each leaf is a small rectangular solid on a twisted, closed spine.
   Rotation and deformation stay on the GPU. The surface is one draw call. */
const vertex = `
precision highp float;
attribute vec3 aCorner;
attribute float aLeaf;
attribute vec3 aNormal;
uniform vec3 uPose;
uniform vec2 uFrame;
varying vec3 vUv;
varying vec3 vColor;
varying float vEdge;
const float TAU = 6.28318530718;
mat2 rot(float a) {
  float c=cos(a), s=sin(a);
  return mat2(c,s,-s,c);
}
void main(){
  float t=aLeaf*TAU;
  float wave=uPose.z;
  float twist=1.5*t+0.42+wave;
  vec3 radial=vec3(cos(t),sin(t),0.);
  vec3 tangent=vec3(-sin(t),cos(t),0.);
  vec3 axis=vec3(0.,0.,1.);
  vec3 center=radial*(1.26+.095*cos(3.*t+.1))+axis*.34*sin(2.*t+.65);
  vec3 U=radial*cos(twist)+axis*sin(twist);
  vec3 V=-radial*sin(twist)+axis*cos(twist);
  vec3 p=center+U*aCorner.x*(.82+.09*cos(3.*t)) + V*aCorner.y*.44+tangent*.017*aCorner.z;
  vec3 n=U*aNormal.x+V*aNormal.y+tangent*aNormal.z;
  p.yz=rot(-.66+uPose.y)*p.yz; n.yz=rot(-.66+uPose.y)*n.yz;
  p.xz=rot(.25+uPose.x)*p.xz; n.xz=rot(.25+uPose.x)*n.xz;
  p.xy=rot(.36)*p.xy; n.xy=rot(.36)*n.xy;
  vec3 sun=normalize(vec3(-.52,.84,.58));
  float key=max(0.,dot(n,sun));
  float fill=max(0.,dot(n,normalize(vec3(.9,.05,.42))));
  float rim=pow(1.-abs(n.z),2.);
  float val=.64+.54*key+.24*fill+.12*rim;
  vec3 ivory=vec3(1.,.986,.945);
  vec3 paint=vec3(1.62,.37,.045);
  vColor=val*(aLeaf>.698 && aLeaf<.749 ? paint : ivory);
  vEdge=abs(aNormal.z);
  vUv=aCorner;
  float scale=1./(1.-p.z*.055);
  gl_Position=vec4((p.xy)*scale*uFrame,-p.z*.2,1.);
}`
const fragment = `
precision highp float;
varying vec3 vUv;
varying vec3 vColor;
varying float vEdge;
void main(){
  float border=min((1.-abs(vUv.x))*1.9,1.-abs(vUv.y));
  float ao=.04+.96*exp(-border*5.0);
  vec3 color=vColor*mix(1.,ao,vEdge);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  gl_FragColor=vec4(color+(grain-.5)*.034,1.);
}`

function leaves(count: number) {
  const data: number[] = []
  for (let i = 0; i < count; i++) {
    for (let axis = 0; axis < 3; axis++)
      for (const side of [-1, 1]) {
        const normal = [0, 0, 0]
        normal[axis] = side
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          const corner = normal.slice()
          corner[(axis + 1) % 3] = side * u
          corner[(axis + 2) % 3] = v
          data.push(...corner, i / count, ...normal)
        }
      }
  }
  return new Float32Array(data)
}

export function createSculpture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    antialias: true,
    alpha: true,
    depth: true,
    powerPreference: 'low-power',
  })
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  const mesh = leaves(132)
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW)
  for (const [name, size, offset] of [
    ['aCorner', 3, 0],
    ['aLeaf', 1, 3],
    ['aNormal', 3, 4],
  ] as const) {
    const idx = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(idx)
    gl.vertexAttribPointer(idx, size, gl.FLOAT, false, 28, offset * 4)
  }
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  const pose = gl.getUniformLocation(program, 'uPose')
  const frame = gl.getUniformLocation(program, 'uFrame')
  return {
    draw(x: number, y: number, z: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform3f(pose, x, y, z)
      gl.uniform2f(frame, 0.407, 0.407)
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 7)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}
