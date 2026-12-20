import { Renderer } from 'src/renderer/renderer';
import {
  BufferLayout,
  IndexBuffer,
  InstanceBuffer,
  VertexBuffer,
} from './buffer';

//VAO
export class VertexArray {
  path: string;
  vertexBuffer: VertexBuffer;
  indexBuffer: IndexBuffer;
  instanceBuffer: InstanceBuffer;
  bufferLayout: BufferLayout;
  instanceBufferLayout: BufferLayout;
  VAO: WebGLVertexArrayObject;

  constructor(path: string, vertices: Float32Array, indices: Uint16Array) {
    this.bufferLayout = new BufferLayout();
    this.instanceBufferLayout = new BufferLayout();
    this.path = path;
    const gl = Renderer.getGL;
    this.VAO = gl.createVertexArray();
    this.bind();

    //VBO
    this.vertexBuffer = VertexBuffer.create(vertices);
    if (!this.vertexBuffer.buffer) {
      console.error('Error indices');
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    //IBO
    this.indexBuffer = IndexBuffer.create(indices);
    if (!this.indexBuffer.buffer) {
      console.error('Error indices');
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer.buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    //IBO
    this.instanceBuffer = InstanceBuffer.create();
    this.instanceBuffer.instanceData = new Float32Array(10000 * 3);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer.buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      this.instanceBuffer.instanceData,
      gl.DYNAMIC_DRAW,
    );

    this.unbind();
  }

  bindVertexBuffer(vertices: number[]) {
    const gl = Renderer.getGL;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  }

  bindIndicesBuffer(indices: number[]) {
    const gl = Renderer.getGL;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.vertexBuffer.buffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
  }

  bindBuffer() {
    const gl = Renderer.getGL;
    this.bind();

    for (const element of this.bufferLayout.elements) {
      gl.enableVertexAttribArray(element.location);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer.buffer);

      gl.vertexAttribPointer(
        element.location,
        element.count,
        element.type,
        element.normalized,
        this.bufferLayout.stride,
        element.offset,
      );

      gl.vertexAttribDivisor(element.location, element.isInstanced ? 1 : 0);
    }

    this.unbind();
  }

  bindInstanceBuffer() {
    const gl = Renderer.getGL;
    this.bind();
    for (const element of this.bufferLayout.elements) {
      if (!element.isInstanced) continue;
      gl.enableVertexAttribArray(element.location);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer.buffer);
      gl.vertexAttribPointer(
        element.location,
        element.count,
        element.type,
        element.normalized,
        this.instanceBufferLayout.stride,
        0,
      );
      gl.vertexAttribDivisor(element.location, 1);
      console.log(element);
    }
    this.unbind();
  }

  bind() {
    const gl = Renderer.getGL;
    gl.bindVertexArray(this.VAO);
  }

  unbind() {
    const gl = Renderer.getGL;
    gl.bindVertexArray(null);
  }

  static create(vertices: Float32Array, indices: Uint16Array) {
    return new VertexArray('', vertices, indices);
  }
}
