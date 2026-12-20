import { Entity } from 'src/app/entity';
import { Component } from 'src/components/component';
import { Ecs } from 'src/core/ecs';
import { ParticleEmitter } from 'src/particles/particle-emitter';
import { BufferLayout } from 'src/renderer/buffer';
import { Model } from 'src/renderer/model';
import { Target, Texture } from 'src/renderer/texture';
import { InstanceManager } from 'src/resource-manager/instance-manager';
import { MeshManager } from 'src/resource-manager/mesh-manager';
import { ShaderManager } from 'src/resource-manager/shader-manager';
import { TextureManager } from 'src/resource-manager/texture-manager';

export interface GameObject {
  textures: string[];
  shaders: string[];
  instances: string[];
  meshes: string[];
}

interface SavedScene {
  entities: SavedEntity[];
  files: Map<string, Blob>;
}

interface SavedEntity {
  id: Entity;
  components: any[];
}

export interface TextureFile {
  Name: string;
  UniformName: string;
  Repeat: boolean;
  Target: number;
  Paths: string[];
  Width: number;
  Height: number;
}

export interface MeshFile {
  id: string;
  path: string;
  vertexCount: number;
  indexCount: number;
  layout: BufferLayout;
}

export interface BufferLayoutFile {
  location: number;
  type: string;
  count: number;
  offset: number;
  normalized?: boolean;
  divisor?: number;
}

export interface ShaderFile {
  id: string;
  vertex: string;
  fragment: string;
}

export interface InstanceFile {
  id: string;
  path: string;
  amount: number;
  count: number;
  vertexType: string;
  stride: number;
}

export class SceneManager {
  static async saveScene(ecs: Ecs): Promise<SavedScene> {
    const scene: SavedScene = {
      entities: [],
      files: new Map<string, Blob>(),
    };
    for (const entity of ecs.getEntities()) {
      const components = ecs.getComponents(entity);
      const savedEntity: SavedEntity = {
        id: entity,
        components: [],
      };
      const gameObject: GameObject = {
        shaders: [],
        instances: [],
        textures: [],
        meshes: [],
      };
      for (const component of components) {
        await this.saveEffects(scene, component, gameObject);
        const savedComponent = this.saveComponent(component);
        savedEntity.components.push(savedComponent);
      }
      scene.entities.push(savedEntity);
    }
    //Save files
    await this.saveTextures(scene);
    await this.saveShaders(scene);
    await this.saveMeshes(scene);
    this.saveInstances(scene);
    //Save lookup tables
    this.saveTextureFiles(scene);
    this.saveMeshFiles(scene);
    this.saveShaderFiles(scene);
    this.saveInstanceFiles(scene);
    return scene;
  }

  static async loadShaders() {
    ShaderManager.clear();
    const response = await fetch(
      'http://localhost:5217/api/scenes/Map1/file/shaders.json',
    );
    if (!response.ok) throw new Error('Could not load scene textures');
    const shaders = (await response.json()) as ShaderFile[];
    console.log(shaders);
    for (const shader of shaders) {
      const vertexRespone = await fetch(
        `http://localhost:5217/api/scenes/Map1/file?path=${encodeURIComponent(shader.vertex)}`,
      );
      const fragmentResponse = await fetch(
        `http://localhost:5217/api/scenes/Map1/file?path=${encodeURIComponent(shader.fragment)}`,
      );
      if (!vertexRespone.ok) continue;
      if (!fragmentResponse.ok) continue;
      const vertexSource = await vertexRespone.text();
      const fragmentSource = await fragmentResponse.text();
      ShaderManager.loadFromSource(
        shader.id,
        shader.vertex,
        shader.fragment,
        vertexSource,
        fragmentSource,
      );
    }
  }

  static async loadMeshes() {
    MeshManager.clear();
    const response = await fetch(
      'http://localhost:5217/api/scenes/Map1/file/meshes.json',
    );
    if (!response.ok) throw new Error('Could not load scene textures');
    const meshes = (await response.json()) as MeshFile[];
    console.log(meshes);
    for (const mesh of meshes) {
      const fileResponse = await fetch(
        `http://localhost:5217/api/scenes/Map1/file?path=${encodeURIComponent(mesh.path)}`,
      );
      if (!fileResponse.ok) continue;
      const buffer = await fileResponse.arrayBuffer();
      const loadedMesh = await this.loadMesh(buffer);
      const model = new Model();
      model.vertices = Array.from(loadedMesh[0]);
      model.indices = Array.from(loadedMesh[1]);
      MeshManager.addMesh(model, mesh.id);
    }
  }

  static async loadInstances() {
    const response = await fetch(
      'http://localhost:5217/api/scenes/Map1/file/instances.json',
    );
    if (!response.ok) throw new Error('Could not load scene textures');
    const instances = (await response.json()) as InstanceFile[];
    console.log(instances);
    for (const instance of instances) {
      const fileResponse = await fetch(
        `http://localhost:5217/api/scenes/Map1/file?path=${encodeURIComponent(instance.path)}`,
      );
      if (!fileResponse.ok) continue;
      const buffer = await fileResponse.arrayBuffer();
      let array = null;
      if (instance.vertexType === 'Float32Array') {
        array = new Float32Array(buffer);
      } else {
        array = new Uint8ClampedArray(buffer);
      }
      console.log(array);
      InstanceManager.loadInstance(
        instance.id,
        instance.amount,
        instance.path,
        instance.stride,
        instance.count,
        instance.vertexType,
        array,
      );
    }
  }

  static async loadTextures() {
    //TextureManager.clear();
    const response = await fetch(
      'http://localhost:5217/api/scenes/Map1/file/textures.json',
    );
    if (!response.ok) throw new Error('Could not load scene textures');
    const textures = (await response.json()) as TextureFile[];
    console.log(textures);
    for (const texture of textures) {
      if (texture.Target === Target.TEXTURE_2D) {
        console.log(texture.Paths[0]);
        const fileResponse = await fetch(
          `http://localhost:5217/api/scenes/Map1/file?path=${encodeURIComponent(texture.Paths[0])}`,
        );
        if (!fileResponse.ok) continue;
        if (texture.Paths[0].includes('.bin')) {
          console.log(texture.Name);
          const buffer = await fileResponse.arrayBuffer();
          console.log(buffer);
          const coords = new Uint8ClampedArray(buffer);
          console.log(coords);
          const newTexture = new Texture(
            texture.Name,
            coords,
            texture.Target,
            texture.Width,
            texture.Height,
            texture.UniformName,
            texture.Repeat,
            texture.Paths,
          );
          TextureManager.addTexture(newTexture);
          TextureManager.bindTexture(newTexture);
        } else if (texture.Paths[0].includes('.png')) {
          const blob = await fileResponse.blob();
          const image = new Image();
          const url = URL.createObjectURL(blob);
          image.src = url;
          await image.decode();
          URL.revokeObjectURL(url);
          const newTexture = new Texture(
            texture.Name,
            image,
            texture.Target,
            texture.Width,
            texture.Height,
            texture.UniformName,
            texture.Repeat,
            texture.Paths,
          );
          TextureManager.addTexture(newTexture);
          TextureManager.bindTexture(newTexture);
        }
      } else if (
        texture.Target === Target.TEXTURE_2D_ARRAY ||
        texture.Target === Target.TEXTURE_CUBE_MAP
      ) {
        const images: HTMLImageElement[] = new Array();
        for (const path of texture.Paths) {
          const fileResponse = await fetch(
            `http://localhost:5217/api/scenes/Map1/file?path=${encodeURIComponent(path)}`,
          );
          if (!fileResponse.ok) continue;
          const blob = await fileResponse.blob();
          const image = new Image();
          image.src = URL.createObjectURL(blob);
          await image.decode();

          images.push(image);
        }
        const newTexture = new Texture(
          texture.Name,
          images,
          texture.Target,
          texture.Width,
          texture.Height,
          texture.UniformName,
          texture.Repeat,
          texture.Paths,
        );
        console.log(newTexture);
        TextureManager.addTexture(newTexture);
        TextureManager.bindTexture(newTexture);
      }
    }
    console.log('Finished loading textures');
  }

  static async saveShaders(scene: SavedScene) {
    const shaders = ShaderManager.getShaders();
    for (const [key, shader] of shaders) {
      const shaders = await ShaderManager.loadShader(
        shader.vertex,
        shader.fragment,
      );
      const blob0 = new Blob([shaders[0]], { type: 'text/plain' });
      const blob1 = new Blob([shaders[1]], { type: 'text/plain' });
      scene.files.set(shader.vertex, blob0);
      scene.files.set(shader.fragment, blob1);
    }
  }

  static saveInstances(scene: SavedScene) {
    const instances = InstanceManager.arrays;
    for (const [key, instance] of instances) {
      const blob = new Blob(
        [
          instance.instanceData.buffer.slice(
            instance.instanceData.byteOffset,
            instance.instanceData.byteOffset + instance.instanceData.byteLength,
          ) as ArrayBuffer,
        ],
        {
          type: 'application/octet-stream',
        },
      );
      scene.files.set(instance.path, blob);
    }
  }

  static async saveEffects(
    scene: SavedScene,
    component: Component,
    gameObject: GameObject,
  ) {}

  static async saveTextures(scene: SavedScene) {
    const textures = TextureManager.getTextures();

    console.log('Textures found:', textures.size);

    for (const [key, texture] of textures) {
      const imageData = texture.ImageData;

      console.log('Saving texture:', key, imageData);

      if (!imageData) continue;

      if (imageData instanceof Uint8ClampedArray) {
        if (texture.Paths[0].includes('.png')) {
          const blob = await this.convertCoordsToImage(
            imageData,
            texture.Width,
            texture.Height,
          );
          scene.files.set(texture.Paths[0], blob);
        } else {
          const blob = new Blob(
            [
              imageData.buffer.slice(
                imageData.byteOffset,
                imageData.byteOffset + imageData.byteLength,
              ) as ArrayBuffer,
            ],
            { type: 'application/octet-stream' },
          );
          scene.files.set(texture.Paths[0], blob);
        }
      } else if (imageData instanceof HTMLImageElement) {
        const blob = await this.imageToBlob(imageData);

        scene.files.set(texture.Paths[0], blob);
      } else if (Array.isArray(imageData)) {
        for (let i = 0; i < imageData.length; i++) {
          const blob = await this.imageToBlob(imageData[i]);

          scene.files.set(texture.Paths[i], blob);
        }
      }
    }

    console.log('Saved textures:', scene.files.size);
  }

  static saveTextureFiles(scene: SavedScene) {
    const textures = TextureManager.getTextures();
    const textureArray: TextureFile[] = [];
    for (const [string, texture] of textures) {
      const textureFile: TextureFile = {
        Name: texture.Name,
        UniformName: texture.UniformName,
        Target: texture.Target,
        Repeat: texture.Repeat,
        Paths: texture.Paths,
        Width: texture.Width,
        Height: texture.Height,
      };
      textureArray.push(textureFile);
    }
    const blob = new Blob([JSON.stringify(textureArray)], {
      type: 'application/json',
    });
    scene.files.set('textures.json', blob);
  }

  static saveMeshFiles(scene: SavedScene) {
    const meshes = MeshManager.getAllMesh();
    const meshesArray: MeshFile[] = [];
    for (const [name, mesh] of meshes) {
      const meshFile: MeshFile = {
        id: name,
        path: mesh.vertexArray.path,
        vertexCount: mesh.vertexArray.vertexBuffer.vertices.length,
        indexCount: mesh.vertexArray.indexBuffer.getCount(),
        layout: mesh.vertexArray.bufferLayout,
      };
      meshesArray.push(meshFile);
    }
    const blob = new Blob([JSON.stringify(meshesArray)], {
      type: 'application/json',
    });
    scene.files.set('meshes.json', blob);
  }

  static saveShaderFiles(scene: SavedScene) {
    const shaders = ShaderManager.getShaders();
    const shaderArray: ShaderFile[] = [];
    for (const [name, shader] of shaders) {
      const shaderFile: ShaderFile = {
        id: name,
        vertex: shader.vertex,
        fragment: shader.fragment,
      };
      shaderArray.push(shaderFile);
    }
    const blob = new Blob([JSON.stringify(shaderArray)], {
      type: 'application/json',
    });
    scene.files.set('shaders.json', blob);
  }

  static saveInstanceFiles(scene: SavedScene) {
    const instances = InstanceManager.arrays;
    const instanceArray: InstanceFile[] = [];
    for (const [name, instance] of instances) {
      const instanceFile: InstanceFile = {
        id: name,
        path: instance.path,
        amount: instance.amount,
        vertexType: instance.type,
        count: instance.count,
        stride: instance.stride,
      };
      instanceArray.push(instanceFile);
    }
    const blob = new Blob([JSON.stringify(instanceArray)], {
      type: 'application/json',
    });
    scene.files.set('instances.json', blob);
  }

  static saveComponent(component: Component) {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(component)) {
      // Spara vanliga värden
      if (
        value === null ||
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        result[key] = value;
      }
    }
    return result;
  }

  static async saveMeshes(scene: SavedScene) {
    const meshes = MeshManager.getAllMesh();
    for (const [key, mesh] of meshes) {
      // Spara vanliga filer
      const meshes = this.saveMesh(key);
      if (meshes) {
        scene.files.set(meshes.path, meshes.blob);
      }
    }
  }

  static async imageToBlob(image: HTMLImageElement): Promise<Blob> {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Could not convert image to Blob'));
        }
      }, 'image/png');
    });
  }

  static async convertCoordsToImage(
    coords: Uint8ClampedArray,
    width: number,
    height: number,
  ): Promise<Blob> {
    const canvas = document.createElement('canvas');

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');

    if (!ctx) throw Error('Could not get ctx');

    const imgData = ctx.createImageData(width, height);

    imgData.data.set(coords);

    ctx.putImageData(imgData, 0, 0);

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Could not convert image to Blob'));
        }
      }, 'image/png');
    });
  }

  static convertImageToCoords(
    image: HTMLImageElement,
  ): Promise<Uint8ClampedArray> {
    return new Promise((resolve) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, img.width, img.height);
        const coords = new Uint8ClampedArray(imgData.data.length);
        for (let i = 0; i < coords.length; i += 4) {
          coords[i + 0] = imgData.data[i + 0];
          coords[i + 1] = imgData.data[i + 1];
          coords[i + 2] = imgData.data[i + 2];
          coords[i + 3] = imgData.data[i + 3];
        }
        console.log(coords);
        resolve(coords);
      };
      //Really important
      img.src = image.src;
    });
  }

  static saveMesh(meshId: string) {
    const mesh = MeshManager.getMesh(meshId);
    if (!mesh) return null;
    const headers = 8;
    const vertexBuffer = mesh.vertexArray.vertexBuffer.vertices;
    const indexBuffer = mesh.vertexArray.indexBuffer.indices;

    // Calculate total size and create buffer
    const totalSize =
      vertexBuffer.byteLength + indexBuffer.byteLength + headers; // 8 bytes for headers (lengths)
    const buffer = new ArrayBuffer(totalSize);
    const view = new DataView(buffer);

    // Write header: lengths of each array
    view.setUint32(0, vertexBuffer.byteLength, true);
    view.setUint32(4, indexBuffer.byteLength, true);

    // Copy data into buffer
    new Float32Array(buffer, headers, vertexBuffer.length).set(vertexBuffer);
    new Uint16Array(
      buffer,
      headers + vertexBuffer.byteLength,
      indexBuffer.length,
    ).set(indexBuffer);

    const blob = new Blob([buffer], { type: 'application/octet-stream' });

    return { path: mesh.vertexArray.path, blob: blob };

    // // Create Blob and download link
    // const blob = new Blob([buffer], { type: 'application/octet-stream' });
    // const url = URL.createObjectURL(blob);
    // const link = document.createElement('a');
    // link.href = url;
    // link.download = 'mesh.bin';
    // document.body.appendChild(link);
    // link.click();
    // document.body.removeChild(link);
    // URL.revokeObjectURL(url);
  }

  static async loadMesh(
    buffer: ArrayBuffer,
  ): Promise<[Float32Array, Uint16Array]> {
    const view = new DataView(buffer);

    // Read header
    const vertexByteLength = view.getUint32(0, true);
    const indexByteLength = view.getUint32(4, true);

    // Read vertex data
    const vertexData = new Float32Array(
      buffer,
      8,
      vertexByteLength / Float32Array.BYTES_PER_ELEMENT,
    );

    // Read index data
    const indexData = new Uint16Array(
      buffer,
      8 + vertexByteLength,
      indexByteLength / Uint16Array.BYTES_PER_ELEMENT,
    );

    // If you want independent arrays instead of views into the file buffer
    const vertices = new Float32Array(vertexData);
    const indices = new Uint16Array(indexData);

    return [vertices, indices];
  }

  static async loadObj(file: File) {
    const text = await file.text();
    const lines = text.split('\n');
    const positions: number[][] = [];
    const uvs: number[][] = [];
    const normals: number[][] = [];
    const faces: number[][] = [];
    const vertices: number[] = [];
    const indices: number[] = [];
    for (const line of lines) {
      if (line.startsWith('v ')) {
        const value = line.split(' ');
        const x = Number.parseFloat(value[1]);
        const y = Number.parseFloat(value[2]);
        const z = Number.parseFloat(value[3]);
        positions.push([x, y, z]);
      }
      if (line.startsWith('vt')) {
        const value = line.split(' ');
        const x = Number.parseFloat(value[1]);
        const y = Number.parseFloat(value[2]);
        uvs.push([x, y]);
      }
      if (line.startsWith('vn')) {
        const value = line.split(' ');
        const x = Number.parseFloat(value[1]);
        const y = Number.parseFloat(value[2]);
        const z = Number.parseFloat(value[3]);
        normals.push([x, y, z]);
      }
      if (line.startsWith('f ')) {
        const values = line.split(' ');
        for (const value of values) {
          const indexes = value.split('/');
          console.log(indexes);
          if (indexes.length < 3) continue;
          const x = Number.parseFloat(indexes[0]);
          const y = Number.parseFloat(indexes[1]);
          const z = Number.parseFloat(indexes[2]);
          faces.push([x, y, z]);
        }
      }
    }
    console.log(positions);
    console.log(uvs);
    console.log(normals);
    console.log(faces);
    const indexMap = new Map<string, number>();
    const faceIndices: number[] = [];
    let i = 0;

    for (const [x, y, z] of faces) {
      const key = `${x}/${y}/${z}`;

      const index = indexMap.get(key);

      if (index === undefined) {
        vertices.push(...positions[x - 1], ...uvs[y - 1], ...normals[z - 1]);
        indexMap.set(key, i);
        indices.push(i);
        i++;
      } else {
        indices.push(index);
      }
    }
    console.log(vertices);
    console.log(indices);
    return { vertices, indices };
  }

  static saveJson(data: unknown, filename: string = 'scene.json') {
    const json = JSON.stringify(data, null, 2);

    const blob = new Blob([json], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
  }

  private static saveToBinary(coords: Uint8ClampedArray) {}
}
