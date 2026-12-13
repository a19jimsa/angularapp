import { Ecs } from '../core/ecs';
import { Surface } from 'src/components/surface';
import { PerspectiveCamera } from 'src/renderer/perspective-camera';
import { Splatmap } from 'src/components/splatmap';
import { mat4, vec2, vec3, vec4 } from 'gl-matrix';
import { AnimatedTexture } from 'src/components/animatedTexture';
import { Transform3D } from 'src/components/transform3D';
import { Water } from 'src/components/water';
import { Terrain } from 'src/components/terrain';
import { Pivot } from 'src/components/pivot';
import { ShaderManager } from 'src/resource-manager/shader-manager';
import { Light } from 'src/components/light';
import { Entity } from 'src/app/entity';
import { Renderer } from 'src/renderer/renderer';
import { Grass } from 'src/components/grass';
import { MeshManager } from 'src/resource-manager/mesh-manager';
import { TextureManager } from 'src/resource-manager/texture-manager';
import { BrushImage } from 'src/components/brush-image';
import { BufferLayout } from 'src/renderer/buffer';
import { Model } from 'src/renderer/model';
import { ShaderDataType, ShaderType } from 'src/renderer/shader-data-type';
import { VertexArray } from 'src/renderer/vertex-array';
import { ParticleEmitter } from 'src/particles/particle-emitter';
import { TrailRenderer } from 'src/components/trail-renderer';
import { Tree } from 'src/components/tree';
import { MeshRenderer } from 'src/components/mesh-renderer';
import { MaterialManager } from 'src/resource-manager/material-manager';
import { Target, Texture } from 'src/renderer/texture';
import { ArrayManager } from 'src/resource-manager/array-manager';

export class RenderSystem {
  private camera: PerspectiveCamera;
  private loading: boolean = true;

  constructor() {
    this.camera = Renderer.getCamera();
    this.setupSkybox();
  }

  private async setupSkybox() {
    const top = await TextureManager.loadImage(
      '/assets/textures/skybox/right.bmp',
    );
    const right = await TextureManager.loadImage(
      '/assets/textures/skybox/left.bmp',
    );
    const left = await TextureManager.loadImage(
      '/assets/textures/skybox/top.bmp',
    );
    const bottom = await TextureManager.loadImage(
      '/assets/textures/skybox/bottom.bmp',
    );
    const front = await TextureManager.loadImage(
      '/assets/textures/skybox/front.bmp',
    );
    const back = await TextureManager.loadImage(
      '/assets/textures/skybox/back.bmp',
    );

    const texture = new Texture(
      'skybox',
      [top, right, left, bottom, front, back],
      Target.TEXTURE_CUBE_MAP,
      top.width,
      top.height,
      'u_skybox',
      false,
      [top.src, right.src, left.src, bottom.src, front.src, back.src],
    );
    TextureManager.addTexture(texture);
    TextureManager.bindCubemap(texture);

    const bufferLayout = new BufferLayout();
    bufferLayout.add(
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );

    const model = new Model();
    model.addSkybox();
    model.changeBufferLayout(bufferLayout);
    const vao = new VertexArray(
      new Float32Array(model.vertices),
      new Uint16Array(model.indices),
    );
    MeshManager.addMesh(model, 'skybox');
    this.loading = false;
  }

  // private drawBatch() {
  //   this.batches.forEach((sprites, key) => {
  //     this.batch.begin();
  //     for (const sprite of sprites) {
  //       this.batch.addQuads(
  //         sprite.sprite.width * sprite.position.scale[0],
  //         sprite.sprite.height * sprite.position.scale[1],
  //         0,
  //         vec2.fromValues(1, 1),
  //         0,
  //         0,
  //         sprite.sprite.width * sprite.position.scale[0],
  //         sprite.sprite.height * sprite.position.scale[1],
  //         sprite.position.position[0],
  //         sprite.position.position[1],
  //         sprite.position.position[2],
  //         sprite.sprite.width * sprite.position.scale[0],
  //         sprite.sprite.height * sprite.position.scale[1],
  //         sprite.position.position[2],
  //       );
  //     }
  //     this.batch.end(this.camera, key);
  //   });
  //   this.batches.clear();
  // }

  private getLightSources(ecs: Ecs): Entity | null {
    let light: Entity | null = null;
    for (const entity of ecs.getEntities()) {
      light = ecs.getComponent<Light>(entity, 'Light');
      const transform3D = ecs.getComponent<Transform3D>(entity, 'Transform3D');
      if (light && transform3D) {
        return entity;
      }
    }
    return light;
  }

  public update(ecs: Ecs) {
    if (this.loading) return;
    Renderer.begin();
    const skyboxShader = ShaderManager.getShader('skybox');
    if (!skyboxShader) return;
    skyboxShader.bind();
    const matrix = mat4.create();
    mat4.copy(matrix, this.camera.getViewMatrix());
    matrix[12] = 0;
    matrix[13] = 0;
    matrix[14] = 0;
    const perspectiveMatrix = mat4.create();
    mat4.multiply(perspectiveMatrix, this.camera.getProjectionMatrix(), matrix);
    skyboxShader.setUniformMat4('u_matrix', perspectiveMatrix);
    const texture = TextureManager.getTexture('skybox');
    if (!texture) throw new Error('Could not get texture ' + texture);
    skyboxShader.setUniform(
      0,
      texture.UniformName,
      texture.Texture,
      texture.Target,
    );
    const vao = MeshManager.getMesh('skybox');
    if (vao) {
      Renderer.drawSkybox(vao);
    }
    skyboxShader.unbind();

    const cameraMatrix = mat4.invert(
      mat4.create(),
      this.camera.getViewMatrix(),
    );
    const cameraPos = vec3.fromValues(
      cameraMatrix[12],
      cameraMatrix[13],
      cameraMatrix[14],
    );

    const lightEntity = this.getLightSources(ecs);
    let light = null;
    let lightPos = null;
    if (lightEntity) {
      light = ecs.getComponent<Light>(lightEntity, 'Light');
      lightPos = ecs.getComponent<Transform3D>(lightEntity, 'Transform3D');
    }

    for (const entity of ecs.getEntities()) {
      const splatmap = ecs.getComponent<Splatmap>(entity, 'Splatmap');
      const grass = ecs.getComponent<Grass>(entity, 'Grass');
      const tree = ecs.getComponent<Tree>(entity, 'Tree');
      const animatedTexture = ecs.getComponent<AnimatedTexture>(
        entity,
        'AnimatedTexture',
      );
      const water = ecs.getComponent<Water>(entity, 'Water');
      const terrain = ecs.getComponent<Terrain>(entity, 'Terrain');
      const pivot = ecs.getComponent<Pivot>(entity, 'Pivot');
      const transform3D = ecs.getComponent<Transform3D>(entity, 'Transform3D');
      const surface = ecs.getComponent<Surface>(entity, 'Surface');
      const modelMatrix = mat4.create();

      //Render starts here ish...
      const meshRenderer = ecs.getComponent<MeshRenderer>(
        entity,
        'MeshRenderer',
      );
      if (meshRenderer) {
        if (meshRenderer.dirty) {
          const mesh = MeshManager.getMesh(meshRenderer.meshId);
          if (!mesh)
            throw new Error('Could not get mesh' + meshRenderer.meshId);
          //Maybe erased bug where no shader was in use! Probably!
          MeshManager.updateMesh(mesh);
          this.updateNormals(mesh);
          meshRenderer.dirty = false;
        }
        if (splatmap) {
          const texture = TextureManager.getTexture(splatmap.splatmapId);
          if (!texture)
            throw new Error('Could not get texture of ' + splatmap.splatmapId);
          const coords = ArrayManager.getCoords(splatmap.splatmapId);
          if (splatmap.dirty) {
            texture.updateTexture(coords);
            splatmap.dirty = false;
          }
        }

        // if (pivot && transform3D) {
        //   const pivotShader = ShaderManager.getShader('debug');
        //   pivotShader.bind();
        //   pivotShader.setUniformMat4(
        //     'u_matrix',
        //     this.camera.getViewProjectionMatrix(),
        //   );
        //   mat4.translate(modelMatrix, modelMatrix, transform3D.position);
        //   pivotShader.setUniformMat4('u_model', modelMatrix);
        //   const vao = MeshManager.getMesh('pivot');
        //   if (!vao) continue;
        //   Renderer.drawLines(vao);
        //   pivotShader.unbind();
        // }
        const shader = ShaderManager.getShader(meshRenderer.shaderId);
        if (!shader)
          throw new Error('Could not get shader ' + meshRenderer.shaderId);
        shader.bind();
        shader.setUniformMat4(
          'u_matrix',
          this.camera.getViewProjectionMatrix(),
        );
        shader.setVec3('u_cameraPos', cameraPos);
        shader.setFloat('u_time', performance.now());

        if (light && lightPos) {
          shader.setVec3('light.position', lightPos.position);
          shader.setVec3('light.ambient', light.ambient);
          shader.setVec3('light.diffuse', light.diffuse);
          shader.setVec3('light.direction', light.direction);
        }

        if (surface) {
          shader.setVec3('material.ambient', surface.ambient);
          shader.setVec3('material.diffuse', surface.diffuse);
          shader.setVec3('material.specular', surface.specular);
          shader.setFloat('material.shininess', surface.shininess);
        }

        if (terrain) {
          shader.setFloat('u_tiling', terrain.tiling);
          shader.setFloat('u_fogPower', terrain.fogPower);
          shader.setVec4('u_colors', terrain.colors);
          shader.setVec3('u_fogColor', terrain.fogColor);
        }

        if (animatedTexture) {
          shader.setFloat('u_animationSpeed', animatedTexture.speed);
        }

        if (splatmap) {
          const brushImage = ecs.getComponent<BrushImage>(entity, 'BrushImage');
          if (brushImage) {
            shader.setVec2('u_brushUV', brushImage.UV);
            shader.setFloat('u_brushLayer', brushImage.layer);
            shader.setFloat('u_brushSize', brushImage.size);
          }
        }

        if (transform3D) {
          mat4.translate(modelMatrix, modelMatrix, transform3D.position);
          mat4.rotateX(modelMatrix, modelMatrix, transform3D.rotation[0]);
          mat4.rotateY(modelMatrix, modelMatrix, transform3D.rotation[1]);
          mat4.rotateZ(modelMatrix, modelMatrix, transform3D.rotation[2]);
          mat4.scale(modelMatrix, modelMatrix, transform3D.scale);
          shader.setUniformMat4('u_model', modelMatrix);
        }

        if (water) {
          shader.setFloat('u_displacmentScale', water.displacement);
          shader.setFloat('u_tiling', water.tiling);
          shader.setFloat('u_flowSpeed', water.flowSpeed);
          shader.setVec3('u_color', water.color);
        }

        let slot = 0;
        for (const textureId of meshRenderer.textureIds) {
          const texture = TextureManager.getTexture(textureId);
          if (!texture) throw new Error('Could not get texture ' + texture);
          shader.setUniform(
            slot,
            texture.UniformName,
            texture.Texture,
            texture.Target,
          );
          slot++;
        }
        const mesh = MeshManager.getMesh(meshRenderer.meshId);
        if (!mesh) throw new Error('Could not get mesh' + meshRenderer.meshId);
        Renderer.drawIndexed(mesh);
        shader.unbind();
      }

      if (grass) {
        const shader = ShaderManager.getShader('grass');
        if (!shader) continue;
        shader.bind();
        shader.setUniformMat4(
          'u_matrix',
          this.camera.getViewProjectionMatrix(),
        );
        shader.setUniformMat4('u_model', modelMatrix);
        shader.setFloat('u_time', performance.now() * 0.01);
        shader.setVec3('u_cameraPos', cameraPos);
        if (light && lightPos) {
          shader.setVec3('light.position', lightPos.position);
          shader.setVec3('light.ambient', light.ambient);
          shader.setVec3('light.diffuse', light.diffuse);
          shader.setVec3('light.direction', light.direction);
        }
        if (surface) {
          shader.setVec3('material.ambient', surface.ambient);
          shader.setVec3('material.diffuse', surface.diffuse);
          shader.setVec3('material.specular', surface.specular);
          shader.setFloat('material.shininess', surface.shininess);
        }

        const mesh = MeshManager.getMesh(grass.meshId);
        if (!mesh) {
          console.log('Could not get vertex array' + grass.meshId);
          continue;
        }
        const positions = ArrayManager.getInstances(grass.instanceId);
        const material = MaterialManager.get(meshRenderer.materialId);
        Renderer.drawInstancing(mesh, material, positions, grass.amount);
        shader.unbind();
      }
      if (tree && terrain) {
        const shader = ShaderManager.getShader('tree');
        if (!shader) continue;
        shader.bind();
        shader.setUniformMat4(
          'u_matrix',
          this.camera.getViewProjectionMatrix(),
        );
        shader.setUniformMat4('u_model', modelMatrix);
        shader.setFloat('u_fogPower', terrain.fogPower);
        shader.setVec3(
          'u_fogColor',
          vec3.fromValues(
            terrain.fogColor[0],
            terrain.fogColor[1],
            terrain.fogColor[2],
          ),
        );
        shader.setVec3('u_cameraPos', cameraPos);
        const texture = TextureManager.getTexture(tree.textureId);
        if (!texture) throw new Error('Could not get texture ' + texture);
        shader.setUniform(
          0,
          texture.UniformName,
          texture.Texture,
          texture.Target,
        );
        const mesh = MeshManager.getMesh(tree.meshId);
        if (!mesh) {
          console.log('Could not get vertex array' + tree.meshId);
          break;
        }
        const treePositions = ArrayManager.getInstances(tree.positionsId);
        const material = MaterialManager.get(meshRenderer.materialId);
        Renderer.drawInstancing(mesh, material, treePositions, tree.amount);
        shader.unbind();
      }

      const trailRenderer = ecs.getComponent<TrailRenderer>(
        entity,
        'TrailRenderer',
      );
      if (trailRenderer) {
        const shader = ShaderManager.getShader('trail');
        if (!shader) throw new Error('Could not get shader trail');
        shader.bind();
        shader.setUniformMat4(
          'u_matrix',
          this.camera.getViewProjectionMatrix(),
        );
        const mesh = MeshManager.getMesh(trailRenderer.meshId);
        if (!mesh) throw new Error('Mesh is not trail' + trailRenderer.meshId);
        Renderer.drawStrip(mesh);
        shader.unbind();
      }

      //Render particles
      const particleEmitter = ecs.getComponent<ParticleEmitter>(
        entity,
        'ParticleEmitter',
      );

      if (!particleEmitter) continue;
      const particleEmitterShader = ShaderManager.getShader(
        particleEmitter.shaderId,
      );
      if (!particleEmitterShader)
        throw new Error('Could not get shader ' + particleEmitter.shaderId);
      particleEmitterShader.bind();
      if (transform3D) {
        particleEmitterShader.setVec3(
          'u_rotation',
          vec3.fromValues(
            transform3D.rotation[0],
            transform3D.rotation[1],
            transform3D.rotation[2],
          ),
        );
      }
      particleEmitterShader.setUniformMat4(
        'u_matrix',
        this.camera.getViewProjectionMatrix(),
      );
      particleEmitterShader.setFloat('u_time', performance.now() * 0.001);
      particleEmitterShader.setVec2('u_speed', particleEmitter.speed);
      particleEmitterShader.setVec3(
        'u_scale',
        particleEmitter.particleProp.scale,
      );
      particleEmitterShader.setVec3(
        'u_color',
        particleEmitter.particleProp.color,
      );
      let slot = 0;
      particleEmitterShader.setUniform(
        slot,
        particleEmitter.particleProp.scaleCurveX.UniformName,
        particleEmitter.particleProp.scaleCurveX.Texture,
        particleEmitter.particleProp.scaleCurveX.Target,
      );
      slot++;
      particleEmitterShader.setUniform(
        slot,
        particleEmitter.particleProp.scaleCurveY.UniformName,
        particleEmitter.particleProp.scaleCurveY.Texture,
        particleEmitter.particleProp.scaleCurveY.Target,
      );
      slot++;
      particleEmitterShader.setUniform(
        slot,
        particleEmitter.particleProp.scaleCurveZ.UniformName,
        particleEmitter.particleProp.scaleCurveZ.Texture,
        particleEmitter.particleProp.scaleCurveZ.Target,
      );
      slot++;
      particleEmitterShader.setUniform(
        slot,
        particleEmitter.particleProp.colorCurve.UniformName,
        particleEmitter.particleProp.colorCurve.Texture,
        particleEmitter.particleProp.colorCurve.Target,
      );
      slot++;
      particleEmitterShader.setUniform(
        slot,
        particleEmitter.particleProp.opacityCurve.UniformName,
        particleEmitter.particleProp.opacityCurve.Texture,
        particleEmitter.particleProp.opacityCurve.Target,
      );
      slot++;
      particleEmitterShader.setUniform(
        slot,
        particleEmitter.particleProp.displacement.UniformName,
        particleEmitter.particleProp.displacement.Texture,
        particleEmitter.particleProp.displacement.Target,
      );
      slot++;
      for (const textureid of particleEmitter.textureIds) {
        const texture = TextureManager.getTexture(textureid);
        if (!texture) continue;
        particleEmitterShader.setUniform(
          slot,
          texture.UniformName,
          texture.Texture,
          texture.Target,
        );
        slot++;
      }
      const mesh = MeshManager.getMesh(particleEmitter.meshId);
      if (!mesh) throw Error('Could not get mesh ' + particleEmitter.meshId);
      const material = MaterialManager.get(particleEmitter.materialId);
      if (!material)
        throw new Error('Could not get material ' + particleEmitter.materialId);
      //Do not like this, but for now
      Renderer.drawInstancing(
        mesh,
        material,
        particleEmitter.particles,
        particleEmitter.aliveCount,
      );
      particleEmitterShader.unbind();
    }
  }

  private updateNormals(vertexArray: VertexArray): void {
    const vertices = vertexArray.vertexBuffer.vertices;
    const indices = vertexArray.indexBuffer.indices;
    // Steg 1: Initiera alla normals till 0
    for (let i = 0; i < vertices.length / 8; i++) {
      vertices[i * 8 + 5] = 0;
      vertices[i * 8 + 6] = 0;
      vertices[i * 8 + 7] = 0;
    }
    //Stride 8 xyzuvnormals(3)
    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i];
      const i1 = indices[i + 1];
      const i2 = indices[i + 2];

      const v0 = vertices[i0 * 8];
      const v1 = vertices[i0 * 8 + 1];
      const v2 = vertices[i0 * 8 + 2];

      const v3 = vertices[i1 * 8];
      const v4 = vertices[i1 * 8 + 1];
      const v5 = vertices[i1 * 8 + 2];

      const v6 = vertices[i2 * 8];
      const v7 = vertices[i2 * 8 + 1];
      const v8 = vertices[i2 * 8 + 2];

      const triangleA = vec3.fromValues(v0, v1, v2);
      const triangleB = vec3.fromValues(v3, v4, v5);
      const triangleC = vec3.fromValues(v6, v7, v8);

      const edge = vec3.create();
      vec3.subtract(edge, triangleB, triangleA);
      const edge1 = vec3.create();
      vec3.subtract(edge1, triangleC, triangleA);

      const normal = vec3.create();
      vec3.cross(normal, edge, edge1);
      vec3.normalize(normal, normal);
      // Skriv normalen till varje vertex i triangeln (flat shading)
      for (const idx of [i0, i1, i2]) {
        vertices[idx * 8 + 5] += normal[0];
        vertices[idx * 8 + 6] += normal[1];
        vertices[idx * 8 + 7] += normal[2];
      }
    }
    // Steg 3: Normalisera normals för varje vertex
    for (let i = 0; i < vertices.length / 8; i++) {
      const nx = vertices[i * 8 + 5];
      const ny = vertices[i * 8 + 6];
      const nz = vertices[i * 8 + 7];

      const normal = vec3.fromValues(nx, ny, nz);
      vec3.normalize(normal, normal);

      vertices[i * 8 + 5] = normal[0];
      vertices[i * 8 + 6] = normal[1];
      vertices[i * 8 + 7] = normal[2];
    }
  }
}
