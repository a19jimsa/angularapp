import { vec3 } from 'gl-matrix';
import { Target, Texture } from 'src/renderer/texture';

export class ParticleProp {
  id: string;
  position: vec3 = vec3.fromValues(250, 0, 480);
  angleMin: number = 0;
  angleMax: number = 0;
  velocity: vec3 = vec3.fromValues(0, 0, 0);
  direction: vec3 = vec3.fromValues(0, 0, 0);
  angularVelocity: vec3 = vec3.fromValues(0, 0, 0);
  spread: number = 45;
  initialVelocityMin: number = 0;
  initialVelocityMax: number = 0;
  gravity: vec3 = vec3.fromValues(0, 0, 0);
  color: vec3 = vec3.fromValues(0, 0, 0);
  rotation: vec3 = vec3.fromValues(0, 0, 0);

  scaleCurveX: Texture;
  scaleCurveY: Texture;
  scaleCurveZ: Texture;
  opacityCurve: Texture;
  colorCurve: Texture;
  displacement: Texture;

  minRotationX: number = 0;
  maxRotationX: number = 0;
  minRotationY: number = 0;
  maxRotationY: number = 0;
  minRotationZ: number = 0;
  maxRotationZ: number = 0;

  scale: vec3 = vec3.fromValues(1, 1, 1);
  rotationSpeed: vec3 = vec3.fromValues(0, 0, 0);
  velocityMin: number = 0;
  velocityMax: number = 0;
  lifetime: number = 1;
  lifetimeRandomness: number = 0;
  emissionOffset: vec3 = vec3.fromValues(1, 1, 1);
  emissionScale: vec3 = vec3.fromValues(0, 0, 0);
  constructor(id: string) {
    this.id = id;
    this.scaleCurveX = new Texture(
      'scaleX',
      new Uint8ClampedArray(256 * 4).fill(255),
      Target.TEXTURE_2D,
      256,
      1,
      'u_scaleX',
      false,
      ['particleEmitter/' + id + '/scaleX.png'],
    );
    this.scaleCurveY = new Texture(
      'scaleY',
      new Uint8ClampedArray(256 * 4).fill(255),
      Target.TEXTURE_2D,
      256,
      1,
      'u_scaleY',
      false,
      ['particleEmitter/' + id + '/scaleY.png'],
    );
    this.scaleCurveZ = new Texture(
      'scaleZ',
      new Uint8ClampedArray(256 * 4).fill(255),
      Target.TEXTURE_2D,
      256,
      1,
      'u_scaleZ',
      false,
      ['particleEmitter/' + id + '/scaleZ.png'],
    );
    this.opacityCurve = new Texture(
      'opacityCurve',
      new Uint8ClampedArray(256 * 4).fill(255),
      Target.TEXTURE_2D,
      256,
      1,
      'u_opacityCurve',
      false,
      ['particleEmitter/' + id + '/opacityCurve.png'],
    );
    this.colorCurve = new Texture(
      'colorCurve',
      new Uint8ClampedArray(256 * 4).fill(255),
      Target.TEXTURE_2D,
      256,
      1,
      'u_colorCurve',
      false,
      ['particleEmitter/' + id + '/colorCurve.png'],
    );
    this.displacement = new Texture(
      'displacement',
      new Uint8ClampedArray(256 * 4).fill(255),
      Target.TEXTURE_2D,
      256,
      1,
      'u_displacement',
      false,
      ['particleEmitter/' + id + '/displacement.png'],
    );
  }
}
