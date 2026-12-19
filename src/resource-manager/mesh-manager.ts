import { Model } from 'src/renderer/model';
import { Renderer } from 'src/renderer/renderer';
import { VertexArray } from 'src/renderer/vertex-array';

interface MeshData {
  meshId: string;
  vertexArray: VertexArray;
  instanceId: string;
}

export class MeshManager {
  private static vertexArrays = new Map<string, MeshData>();

  public static bindMesh(meshId: string) {
    const mesh = this.vertexArrays.get(meshId);
    if (!mesh) throw new Error('Could not get mesh with mesh id' + meshId);
    mesh.vertexArray.bindBuffer();
  }

  public static addMesh(model: Model, meshName: string): MeshData {
    const mesh = this.vertexArrays.get(meshName);
    if (mesh) {
      return mesh;
    }
    const vertexArray = VertexArray.create(
      new Float32Array(model.vertices),
      new Uint16Array(model.indices),
    );
    vertexArray.path = 'Meshes/' + meshName + '.bin';
    const newMesh: MeshData = {
      meshId: meshName,
      vertexArray,
      instanceId: '',
    };
    this.vertexArrays.set(meshName, newMesh);
    console.log('Added mesh ' + meshName);
    return newMesh;
  }

  public static addBufferElement(
    meshId: string,
    type: GLenum,
    count: number,
    normalized: boolean,
    instanced: boolean,
  ) {
    const mesh = this.getMesh(meshId);
    if (!mesh) throw new Error('Could not get mesh with meshId ' + meshId);
    mesh.vertexArray.bufferLayout.add(type, count, normalized, instanced);
  }

  public static addInstanceBuffer(meshId: string, amountOfInstances: number) {
    const mesh = this.getMesh(meshId);
    if (!mesh) throw new Error('Could not get mesh ' + meshId);
    //Add instances * count of values
    mesh.vertexArray.instanceBuffer.instanceData = new Float32Array(
      amountOfInstances * mesh.vertexArray.bufferLayout.instanceCount,
    );
    mesh.vertexArray.bindInstanceBuffer();
    console.log('Added instance buffer to ' + mesh);
  }

  public static getMesh(index: string) {
    return this.vertexArrays.get(index);
  }

  public static updateMesh(mesh: VertexArray) {
    const gl = Renderer.getGL;
    gl.bindVertexArray(mesh.VAO);
    // VBO
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertexBuffer.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertexBuffer.vertices, gl.STATIC_DRAW);
    // IBO
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer.buffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      mesh.indexBuffer.indices,
      gl.STATIC_DRAW,
    );
    gl.bindVertexArray(null);
  }

  public static getAllMesh() {
    return this.vertexArrays;
  }

  public static getMeshNames() {
    return Array.from(this.vertexArrays.keys());
  }

  public static clear() {
    this.vertexArrays.clear();
  }
}
