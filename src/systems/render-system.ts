import { Ecs } from '../core/ecs';
import { PerspectiveCamera } from 'src/renderer/perspective-camera';
import { mat4, vec3 } from 'gl-matrix';
import { Transform3D } from 'src/components/transform3D';
import { ShaderManager } from 'src/resource-manager/shader-manager';
import { Light } from 'src/components/light';
import { Entity } from 'src/app/entity';
import { Renderer } from 'src/renderer/renderer';
import { MeshManager } from 'src/resource-manager/mesh-manager';
import { TextureManager } from 'src/resource-manager/texture-manager';
import { Model } from 'src/renderer/model';
import { ShaderDataType, ShaderType } from 'src/renderer/shader-data-type';
import { VertexArray } from 'src/renderer/vertex-array';
import { MeshRenderer } from 'src/components/mesh-renderer';
import { Target, Texture } from 'src/renderer/texture';
import { MaterialManager } from 'src/resource-manager/material-manager';
import { UniformType } from 'src/renderer/material';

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
    TextureManager.bindTexture(texture);

    const model = new Model();
    model.addSkybox();
    MeshManager.addMesh(model, 'skybox');
    MeshManager.addBufferElement(
      'skybox',
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );
    MeshManager.bindMesh('skybox');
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
    if (!texture) throw new Error('Could not get texture skybox');
    skyboxShader.setUniform(
      0,
      texture.UniformName,
      texture.Texture,
      texture.Target,
    );
    const mesh = MeshManager.getMesh('skybox');
    if (!mesh) throw new Error('Could not get mesh skybox');
    if (mesh) {
      Renderer.drawSkybox(mesh.vertexArray);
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
          MeshManager.updateMesh(mesh.vertexArray);
          this.updateNormals(mesh.vertexArray);
          meshRenderer.dirty = false;
        }
        const shader = ShaderManager.getShader(meshRenderer.shaderId);
        const material = MaterialManager.get(meshRenderer.materialId);
        if (!shader)
          throw new Error('Could not get shader ' + meshRenderer.shaderId);
        if (!material)
          throw new Error(
            'Could not get material with id ' + meshRenderer.materialId,
          );
        shader.bind();
        shader.setUniformMat4(
          'u_matrix',
          this.camera.getViewProjectionMatrix(),
        );
        shader.setVec3('u_cameraPos', cameraPos);
        shader.setFloat('u_time', performance.now());
        shader.setUniformMat4('u_model', modelMatrix);

        for (const [name, uniform] of material.uniforms) {
          const component = ecs.getComponent(entity, uniform.component);
          if (!component) continue;
          const value = (component as unknown as Record<string, unknown>)[
            uniform.property
          ];
          if (value === undefined) continue;
          switch (uniform.type) {
            case UniformType.Float:
              if (typeof value === 'number') {
                shader.setFloat(name, value);
              }
              break;
            case UniformType.Vec2:
              if (value instanceof Float32Array) {
                shader.setVec2(name, value);
              }
              break;

            case UniformType.Vec3:
              if (value instanceof Float32Array) {
                shader.setVec3(name, value);
              }
              break;
            case UniformType.Vec4:
              if (value instanceof Float32Array) {
                shader.setVec4(name, value);
              }
              break;
            case UniformType.Mat4:
              if (value instanceof Float32Array) {
                shader.setUniformMat4(name, value);
              }
              break;
          }
        }

        let slot = 0;
        for (const textureId of meshRenderer.textureIds) {
          const texture = TextureManager.getTexture(textureId);
          if (!texture) throw new Error('Could not get texture ' + textureId);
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
        Renderer.drawIndexed(mesh.vertexArray);
        shader.unbind();
      }

      // //Global
      // shader.setUniformMat4('u_matrix', this.camera.getViewProjectionMatrix());
      // shader.setUniformMat4('u_model', modelMatrix);
      // shader.setFloat('u_time', performance.now() * 0.01);
      // shader.setVec3('u_cameraPos', cameraPos);
      // if (light && lightPos) {
      //   shader.setVec3('light.position', lightPos.position);
      //   shader.setVec3('light.ambient', light.ambient);
      //   shader.setVec3('light.diffuse', light.diffuse);
      //   shader.setVec3('light.direction', light.direction);
      // }

      //   //Render particles
      //   const particleEmitter = ecs.getComponent<ParticleEmitter>(
      //     entity,
      //     'ParticleEmitter',
      //   );

      //   if (!particleEmitter) continue;
      //   const particleEmitterShader = ShaderManager.getShader(
      //     particleEmitter.shaderId,
      //   );
      //   if (!particleEmitterShader)
      //     throw new Error('Could not get shader ' + particleEmitter.shaderId);
      //   particleEmitterShader.bind();
      //   particleEmitterShader.setUniformMat4(
      //     'u_matrix',
      //     this.camera.getViewProjectionMatrix(),
      //   );
      //   const particleProp = ParticleManager.getParticleProp(
      //     particleEmitter.particlePropid,
      //   );
      //   particleEmitterShader.setFloat('u_time', performance.now() * 0.001);
      //   particleEmitterShader.setVec2('u_speed', particleEmitter.speed);
      //   particleEmitterShader.setVec3('u_scale', particleProp.scale);
      //   particleEmitterShader.setVec3('u_color', particleProp.color);
      //   let slot = 0;
      //   particleEmitterShader.setUniform(
      //     slot,
      //     particleProp.scaleCurveX.UniformName,
      //     particleProp.scaleCurveX.Texture,
      //     particleProp.scaleCurveX.Target,
      //   );
      //   slot++;
      //   particleEmitterShader.setUniform(
      //     slot,
      //     particleProp.scaleCurveY.UniformName,
      //     particleProp.scaleCurveY.Texture,
      //     particleProp.scaleCurveY.Target,
      //   );
      //   slot++;
      //   particleEmitterShader.setUniform(
      //     slot,
      //     particleProp.scaleCurveZ.UniformName,
      //     particleProp.scaleCurveZ.Texture,
      //     particleProp.scaleCurveZ.Target,
      //   );
      //   slot++;
      //   particleEmitterShader.setUniform(
      //     slot,
      //     particleProp.colorCurve.UniformName,
      //     particleProp.colorCurve.Texture,
      //     particleProp.colorCurve.Target,
      //   );
      //   slot++;
      //   particleEmitterShader.setUniform(
      //     slot,
      //     particleProp.opacityCurve.UniformName,
      //     particleProp.opacityCurve.Texture,
      //     particleProp.opacityCurve.Target,
      //   );
      //   slot++;
      //   particleEmitterShader.setUniform(
      //     slot,
      //     particleProp.displacement.UniformName,
      //     particleProp.displacement.Texture,
      //     particleProp.displacement.Target,
      //   );
      //   slot++;
      //   for (const textureid of particleEmitter.textureIds) {
      //     const texture = TextureManager.getTexture(textureid);
      //     if (!texture) continue;
      //     particleEmitterShader.setUniform(
      //       slot,
      //       texture.UniformName,
      //       texture.Texture,
      //       texture.Target,
      //     );
      //     slot++;
      //   }
      //   //Do not like this, but for now
      //   Renderer.drawInstancing(
      //     particleEmitter.meshId,
      //     particleEmitter.materialId,
      //   );
      //   particleEmitterShader.unbind();
      //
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
