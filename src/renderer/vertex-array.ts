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

    //Instance buffer
    this.instanceBuffer = InstanceBuffer.create();
    if (!this.instanceBuffer.buffer) {
      console.error('Error instance buffer not set');
    }

    this.unbind();
    this.bufferLayout = new BufferLayout();
    this.instanceBufferLayout = new BufferLayout();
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

  addInstanceBuffer(instanceBuffer: Float32Array) {
    const gl = Renderer.getGL;
    gl.bindVertexArray(this.VAO);
    //Instance VBO
    this.instanceBuffer.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, instanceBuffer, gl.DYNAMIC_DRAW);
    for (const element of this.instanceBufferLayout.elements) {
      gl.enableVertexAttribArray(element.location);
      {
        gl.vertexAttribPointer(
          element.location,
          element.count,
          element.type,
          element.normalized,
          this.instanceBufferLayout.stride,
          element.offset,
        );
        gl.vertexAttribDivisor(element.location, 1);
      }
    }
    this.unbind();
  }

  addBuffer(vbl: BufferLayout) {
    const gl = Renderer.getGL;
    this.bind();
    for (const element of vbl.elements) {
      gl.enableVertexAttribArray(element.location);
      {
        gl.vertexAttribPointer(
          element.location,
          element.count,
          element.type,
          element.normalized,
          vbl.stride,
          element.offset,
        );
        gl.vertexAttribDivisor(element.location, 0);
      }
    }
    this.unbind();
    this.bufferLayout = vbl;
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
