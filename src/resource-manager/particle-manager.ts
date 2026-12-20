import { ParticleProp } from 'src/particles/particle';
import { Manager } from './manager';

interface ParticleData {
  positionsX: Float32Array;
  positionsY: Float32Array;
  positionsZ: Float32Array;

  velocityX: Float32Array;
  velocityY: Float32Array;
  velocityZ: Float32Array;

  rotationX: Float32Array;
  rotationY: Float32Array;
  rotationZ: Float32Array;

  age: Float32Array;
  lifetime: Float32Array;
  active: Uint8Array;
}

export class ParticleManager extends Manager {
  private static particleProps: Map<string, ParticleProp> = new Map();
  private static particleInstances: Map<string, ParticleData> = new Map();

  public static createParticleProp(id: string) {
    const particleProp = new ParticleProp(id);
    this.particleProps.set(id, particleProp);
    console.log('Created particle prop with id' + id);
  }

  public static getParticleProp(id: string) {
    const particleProp = this.particleProps.get(id);
    if (!particleProp)
      throw new Error('Could not get particle prop with id ' + id);
    return particleProp;
  }

  public static createParticleInstance(
    instanceId: string,
    amountOfInstances: number,
  ) {
    const particles: ParticleData = {
      positionsX: new Float32Array(amountOfInstances),
      positionsY: new Float32Array(amountOfInstances),
      positionsZ: new Float32Array(amountOfInstances),

      velocityX: new Float32Array(amountOfInstances),
      velocityY: new Float32Array(amountOfInstances),
      velocityZ: new Float32Array(amountOfInstances),

      rotationX: new Float32Array(amountOfInstances),
      rotationY: new Float32Array(amountOfInstances),
      rotationZ: new Float32Array(amountOfInstances),

      age: new Float32Array(amountOfInstances),
      lifetime: new Float32Array(amountOfInstances),
      active: new Uint8Array(amountOfInstances),
    };
    this.particleInstances.set(instanceId, particles);
    console.log('Created particle instance with id' + instanceId);
  }

  public static getParticleInstance(instanceId: string) {
    const instances = this.particleInstances.get(instanceId);
    if (!instances)
      throw new Error(
        'Could not get particle instance of instance id ' + instanceId,
      );
    return instances;
  }
}
