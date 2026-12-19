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
  VAO: WebGLVertexArrayObject;

  constructor(path: string, vertices: Float32Array, indices: Uint16Array) {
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

    this.unbind();
    this.bufferLayout = new BufferLayout();
    this.instanceBuffer = InstanceBuffer.create();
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

  bindInstanceBuffer() {
    if (!this.instanceBuffer) throw new Error('Instance buffer is not set');
    const gl = Renderer.getGL;
    this.instanceBuffer.buffer = gl.createBuffer();
    this.bind();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer.buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      this.instanceBuffer.instanceData,
      gl.DYNAMIC_DRAW,
    );
    this.unbind();
  }

  //Bind all bufferlayout inclusive instances to that buffer
  bindBuffer() {
    const gl = Renderer.getGL;
    this.bind();
    for (const element of this.bufferLayout.elements) {
      gl.enableVertexAttribArray(element.location);
      {
        gl.vertexAttribPointer(
          element.location,
          element.count,
          element.type,
          element.normalized,
          this.bufferLayout.stride,
          element.offset,
        );
        if (element.isInstanced) {
          gl.vertexAttribDivisor(element.location, 1);
        } else {
          gl.vertexAttribDivisor(element.location, 0);
        }
      }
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
