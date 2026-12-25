import { PerspectiveCamera } from './perspective-camera';
import { VertexArray } from './vertex-array';
import { OrtographicCamera } from './orthographic-camera';
import { BlendMode, Material } from './material';
import { Target, Texture } from './texture';
import { ShaderManager } from 'src/resource-manager/shader-manager';
import { mat4 } from 'gl-matrix';
import { MaterialManager } from 'src/resource-manager/material-manager';
import { MeshManager } from 'src/resource-manager/mesh-manager';

export class Renderer {
  private static gl: WebGL2RenderingContext;
  private static canvas: HTMLCanvasElement;
  private static camera: PerspectiveCamera;
  private static readonly positionPixel = new Float32Array(4);
  private static readonly uvPixel = new Float32Array(4);
  private static framebuffer: Texture;

  static create(canvas: HTMLCanvasElement, camera: PerspectiveCamera) {
    const gl = canvas.getContext('webgl2');
    if (!gl) throw new Error('Webgl2 Not supported');
    Renderer.gl = gl;
    Renderer.canvas = canvas;
    this.camera = camera;
    Renderer.setupGL();
    this.framebuffer = new Texture(
      'framebuffer',
      [],
      Target.TEXTURE_2D,
      Renderer.getWidth(),
      Renderer.getHeight(),
      'u_framebuffer',
      false,
      [],
    );
    this.framebuffer.createFramebuffer();
  }

  public static getHeight() {
    return this.canvas.height;
  }

  public static getWidth() {
    return this.canvas.width;
  }

  public static getCamera() {
    return this.camera;
  }

  public static get getGL() {
    if (!this.gl) throw new Error('GL is not set');
    return Renderer.gl;
  }

  public static drawInstancing(meshId: string, materialId: string) {
    const material = MaterialManager.get(materialId);
    const mesh = MeshManager.getMesh(meshId);
    if (!material)
      throw new Error('Could not get mesh with material id' + materialId);
    if (!mesh) throw new Error('Could not get mesh with mesh id' + meshId);
    const gl = Renderer.getGL;
    mesh.vertexArray.bind();
    const instanceBuffer = mesh.vertexArray.instanceBuffer.buffer;
    if (!instanceBuffer)
      throw new Error('Could not get instance buffer ' + instanceBuffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      0,
      mesh.vertexArray.instanceBuffer.instanceData.subarray(
        0,
        mesh.vertexArray.instanceBuffer.instanceCount *
          mesh.vertexArray.instanceBufferLayout.count,
      ),
    );
    //Must be true on 3d mesh otherwise, back vertex draws over closer.
    gl.depthMask(material.depthWrite);
    switch (material.blendMode) {
      case BlendMode.Opaque:
        gl.disable(gl.BLEND);
        break;
      case BlendMode.AlphaBlend:
        gl.enable(gl.BLEND);
        gl.depthMask(material.depthWrite);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        break;
      case BlendMode.Additive:
        gl.enable(gl.BLEND);
        gl.depthMask(material.depthWrite);
        gl.blendFunc(gl.ONE, gl.ONE);
        break;
    }
    gl.cullFace(gl.FRONT);
    gl.drawElementsInstanced(
      gl.TRIANGLES,
      mesh.vertexArray.indexBuffer.getCount(),
      gl.UNSIGNED_SHORT,
      0,
      mesh.vertexArray.instanceBuffer.instanceCount,
    );
    gl.cullFace(gl.BACK);
    gl.drawElementsInstanced(
      gl.TRIANGLES,
      mesh.vertexArray.indexBuffer.getCount(),
      gl.UNSIGNED_SHORT,
      0,
      mesh.vertexArray.instanceBuffer.instanceCount,
    );
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    mesh.vertexArray.unbind();
  }

  private static setupGL() {
    const gl = Renderer.gl;
    Renderer.canvas.width = 1920;
    Renderer.canvas.height = 1080;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS); // eller LEQUAL
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.frontFace(gl.CCW);
  }

  static begin() {
    this.gl.clearColor(0, 0, 0, 1);

    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
  }

  static drawIndexed(vertexArray: VertexArray) {
    vertexArray.bind();
    const count = vertexArray.indexBuffer.getCount();
    this.gl.drawElements(this.gl.TRIANGLES, count, this.gl.UNSIGNED_SHORT, 0);
    vertexArray.unbind();
  }

  static drawStrip(vertexArray: VertexArray) {
    const gl = this.gl;
    vertexArray.bind();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexArray.vertexBuffer.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertexArray.vertexBuffer.vertices);
    gl.disable(gl.CULL_FACE);
    gl.drawArrays(
      gl.TRIANGLE_STRIP,
      0,
      vertexArray.vertexBuffer.vertices.length / 3,
    );
    gl.enable(gl.CULL_FACE);
    vertexArray.unbind();
  }

  static drawLines(vertexArray: VertexArray) {
    vertexArray.bind();
    this.gl.drawElements(
      this.gl.LINES,
      vertexArray.indexBuffer.getCount(),
      this.gl.UNSIGNED_SHORT,
      0,
    );
    vertexArray.unbind();
  }

  static end(camera: PerspectiveCamera | OrtographicCamera) {}

  public static drawSkybox(vao: VertexArray) {
    const gl = this.gl;
    gl.depthMask(false);
    gl.depthFunc(gl.LEQUAL);
    vao.bind();
    gl.drawArrays(gl.TRIANGLES, 0, 36);
    vao.unbind();
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.colorMask(true, true, true, true);
  }

  public static updateMesh(vao: VertexArray) {
    const gl = Renderer.getGL;
    if (!vao.VAO) throw new Error('Could not get VAO');
    vao.bind();
    const buffer = vao.vertexBuffer.buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vao.vertexBuffer.vertices);
    vao.unbind();
  }

  public static drawToFrameBuffer(
    mouseX: number,
    mouseY: number,
    mesh: VertexArray,
    matrix: mat4,
  ) {
    const gl = Renderer.getGL;
    const frameBuffer = this.framebuffer.WebGlFramebuffer;
    if (!frameBuffer) throw new Error('Framebuffer is null');

    // Bind picking-framebuffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, frameBuffer);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Använd picking-shadern
    const shader = ShaderManager.getShader('framebuffer');
    if (!shader) {
      // Återställ framebuffer
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return null;
    }
    shader.bind();

    // Skicka samma kamera- och modellmatriser
    // som din vanliga rendering använder.
    shader.setUniformMat4('u_matrix', this.camera.getViewProjectionMatrix());
    shader.setUniformMat4('u_model', matrix);

    // Rita din befintliga mesh
    Renderer.drawIndexed(mesh);

    const positionPixel = this.positionPixel;
    const uvPixel = this.uvPixel;

    // Läs position
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.readPixels(mouseX, mouseY, 1, 1, gl.RGBA, gl.FLOAT, positionPixel);

    // Läs UV
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.readPixels(mouseX, mouseY, 1, 1, gl.RGBA, gl.FLOAT, uvPixel);

    const position = {
      x: positionPixel[0],
      y: positionPixel[1],
      z: positionPixel[2],
    };

    const uv = {
      x: uvPixel[0],
      y: uvPixel[1],
    };

    console.log(position, uv);

    // Återställ framebuffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    shader.unbind();

    if (positionPixel[3] === 0) return null;

    return { position, uv };
  }
}
