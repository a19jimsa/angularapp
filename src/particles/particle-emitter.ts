import { Component } from 'src/components/component';
import { ParticleProp } from './particle';
import { vec2, vec3 } from 'gl-matrix';
import { MathUtils } from 'src/Utils/MathUtils';
import { BlendMode, Material } from 'src/renderer/material';
import { Models } from 'src/app/map-editor/map-editor.component';

export interface SpawnShape {
  type: string;
  offset: vec3;
  scale: vec3;
  spawnPosition(): vec3;
}

export class RingShape implements SpawnShape {
  type: string = 'Ring';
  offset: vec3 = vec3.fromValues(0, 0, 0);
  scale: vec3 = vec3.fromValues(0, 0, 0);
  radius: number = 0;
  height: number = 0;
  innerRadius: number = 0;

  spawnPosition() {
    const angle = Math.random() * Math.PI * 2;

    const r = this.radius + (Math.random() - 0.5) * 10;

    this.offset[0] = Math.cos(angle) * r;
    this.offset[1] = 0;
    this.offset[2] = Math.sin(angle) * r;
    return this.offset;
  }
}

export class PointShape implements SpawnShape {
  type: string = 'Point';
  offset: vec3 = vec3.fromValues(0, 0, 0);
  scale: vec3 = vec3.fromValues(1, 1, 1);
  spawnPosition() {
    return this.offset;
  }
}

export class BoxShape implements SpawnShape {
  type: string = 'Box';
  offset: vec3 = vec3.fromValues(0, 0, 0);
  scale: vec3 = vec3.fromValues(0, 0, 0);
  width: number = 0;
  height: number = 0;
  depth: number = 0;
  spawnPosition(): vec3 {
    this.offset[0] = MathUtils.random(0, this.width);

    this.offset[1] = MathUtils.random(0, this.height);

    this.offset[2] = MathUtils.random(0, this.depth);

    return this.offset;
  }
}

export enum SubEmitterMode {
  OnSpawn = 'On Spawn',
  OnDeath = 'On Death',
  OnCollision = 'On Collision',
  Always = 'Always',
}

export class ParticleEmitter extends Component {
  override type: string = 'ParticleEmitter';
  shaderId: string;
  meshId: string;
  materialId: string;
  textureIds: string[];
  poolIndex: number = 1;
  amount: number;
  aliveCount: number = 0;
  spawnRate: number = 0.5;
  spawnAccumulator: number = 0;
  timer: number = 0;
  speed: vec2 = vec2.fromValues(0, 0);
  shape: SpawnShape = new PointShape();
  explosiveness: number = 0;
  emitting: boolean = true;
  oneShot: boolean = false;
  tiling: vec2 = vec2.create();
  depthWrite: boolean = true;
  models: Models;
  mode: SubEmitterMode = SubEmitterMode.Always;
  blendMode: BlendMode = BlendMode.AlphaBlend;
  maxParticles: number;
  particlePropid: string;
  particleInstanceId: string;

  subEmitter: ParticleEmitter | null;

  constructor(
    shaderId: string,
    meshId: string,
    materialId: string,
    textureIds: string[],
    particlePropid: string,
    particleInstanceId: string,
  ) {
    super();
    this.maxParticles = 10000;
    this.models = Models.Quad;
    this.emitting = true;
    this.meshId = meshId;
    this.shaderId = shaderId;
    this.materialId = materialId;
    this.textureIds = textureIds;
    this.particlePropid = particlePropid;
    this.particleInstanceId = particleInstanceId;
    this.amount = 1;
    this.subEmitter = null;
  }
}
