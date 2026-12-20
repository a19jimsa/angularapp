import { vec3 } from 'gl-matrix';
import { Ecs } from 'src/core/ecs';
import {
  ParticleEmitter,
  SubEmitterMode,
} from 'src/particles/particle-emitter';
import { InstanceManager } from 'src/resource-manager/instance-manager';
import { MeshManager } from 'src/resource-manager/mesh-manager';
import { ParticleManager } from 'src/resource-manager/particle-manager';
import { MathUtils } from 'src/Utils/MathUtils';

export class ParticleEmitterSystem {
  update(ecs: Ecs) {
    for (const entity of ecs.getEntities()) {
      const particleEmitter = ecs.getComponent<ParticleEmitter>(
        entity,
        'ParticleEmitter',
      );
      if (!particleEmitter) continue;
      const particles = ParticleManager.getParticleInstance(
        particleEmitter.particleInstanceId,
      );
      if (particleEmitter.subEmitter) {
        //Do not create any particles by own.
        particleEmitter.subEmitter.emitting = false;
        particleEmitter.subEmitter.oneShot = false;
        switch (particleEmitter.mode) {
          case SubEmitterMode.Always:
            for (let i = 0; i < particleEmitter.maxParticles; i++) {
              if (particles.active[i] === 0) continue;
              const position = vec3.fromValues(
                particles.positionsX[i],
                particles.positionsY[i],
                particles.positionsZ[i],
              );
              this.spawnAt(particleEmitter.subEmitter, position);
            }
            break;
          case SubEmitterMode.OnSpawn:
            break;
          case SubEmitterMode.OnCollision:
            //collision
            break;
          case SubEmitterMode.OnDeath:
            for (let i = 0; i < particleEmitter.maxParticles; i++) {
              if (particles.active[i] === 0) continue;
              if (particles.age[i] >= particles.lifetime[i]) {
                const position = vec3.fromValues(
                  particles.positionsX[i],
                  particles.positionsY[i],
                  particles.positionsZ[i],
                );
                this.spawnAt(particleEmitter.subEmitter, position);
              }
            }
            break;
        }
      }

      const particleProp = ParticleManager.getParticleProp(
        particleEmitter.particlePropid,
      );

      //Updates all particles
      for (let i = 0; i < particleEmitter.maxParticles; i++) {
        if (particles.age[i] >= particles.lifetime[i]) {
          particles.active[i] = 0;
          continue;
        }
        particles.velocityX[i] += particleProp.gravity[0];
        particles.velocityY[i] += particleProp.gravity[1];
        particles.velocityZ[i] += particleProp.gravity[2];
        particles.positionsX[i] += particles.velocityX[i];
        particles.positionsY[i] += particles.velocityY[i];
        particles.positionsZ[i] += particles.velocityZ[i];
        particles.rotationX[i] += particleProp.rotationSpeed[0];
        particles.rotationY[i] += particleProp.rotationSpeed[1];
        particles.rotationZ[i] += particleProp.rotationSpeed[2];
        particles.age[i] += 0.016;
      }

      const mesh = MeshManager.getMesh(particleEmitter.meshId);
      if (!mesh) throw Error('Must have mesh ' + particleEmitter.meshId);
      let aliveCount = 0;
      //Fill particle buffer with values
      for (let i = 0; i < particleEmitter.maxParticles; i++) {
        if (particles.active[i] === 0) continue;
        const j = aliveCount * 7;
        mesh.vertexArray.instanceBuffer.instanceData[j] =
          particles.positionsX[i];
        mesh.vertexArray.instanceBuffer.instanceData[j + 1] =
          particles.positionsY[i];
        mesh.vertexArray.instanceBuffer.instanceData[j + 2] =
          particles.positionsZ[i];
        mesh.vertexArray.instanceBuffer.instanceData[j + 3] =
          particles.age[i] / particles.lifetime[i];
        mesh.vertexArray.instanceBuffer.instanceData[j + 4] =
          particles.rotationX[i];
        mesh.vertexArray.instanceBuffer.instanceData[j + 5] =
          particles.rotationY[i];
        mesh.vertexArray.instanceBuffer.instanceData[j + 6] =
          particles.rotationZ[i];
        aliveCount++;
      }
      particleEmitter.aliveCount = aliveCount;
      if (particleEmitter.emitting) {
        this.emit(particleEmitter);
      }
    }
  }

  //Spawn from deadpool with spawninterval depending on lifetime / amount
  emit(particleEmitter: ParticleEmitter) {
    const particleProp = ParticleManager.getParticleProp(
      particleEmitter.particleInstanceId,
    );
    const amount = particleEmitter.amount;
    const spawnInterval = particleProp.lifetime / amount;
    particleEmitter.spawnAccumulator += 0.016;
    if (particleEmitter.spawnAccumulator >= spawnInterval) {
      const spawnAmount =
        Math.floor(particleEmitter.amount * particleEmitter.explosiveness) + 1;
      for (let i = 0; i < spawnAmount; i++) {
        this.spawnParticles(particleEmitter);
        particleEmitter.spawnAccumulator -= spawnInterval;
      }
      if (particleEmitter.oneShot) {
        particleEmitter.emitting = false;
      }
    }
  }

  getFreeParticles(particleEmitter: ParticleEmitter, amount: number) {
    const particles = ParticleManager.getParticleInstance(
      particleEmitter.particleInstanceId,
    );
    const freeParticles: number[] = [];
    while (freeParticles.length < amount) {
      const index = particleEmitter.poolIndex;
      if (particles.active[index] === 0) {
        freeParticles.push(index);
        console.log('Added particle index ' + index);
      }
      particleEmitter.poolIndex =
        (particleEmitter.poolIndex - 1 + particleEmitter.maxParticles) %
        particleEmitter.maxParticles;
    }
    return freeParticles;
  }

  applySpread(direction: vec3, spreadDegrees: number): vec3 {
    const spread = MathUtils.degreesToRadians(spreadDegrees);

    // slumpa vinkel inom spread
    const angle = MathUtils.random(-1, 1) * spread;

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    return vec3.fromValues(
      direction[0] * cos - direction[1] * sin,
      direction[0] * sin + direction[1] * cos,
      direction[2],
    );
  }

  spawnParticles(particleEmitter: ParticleEmitter) {
    const index = particleEmitter.poolIndex;
    const particles = ParticleManager.getParticleInstance(
      particleEmitter.particleInstanceId,
    );

    let value = 0;
    if (particles.active[index] === 0) {
      const particleProp = ParticleManager.getParticleProp(
        particleEmitter.particlePropid,
      );
      const position = particleEmitter.shape.spawnPosition();
      particles.positionsX[index] = particleProp.position[0] + position[0];
      particles.positionsY[index] = particleProp.position[1] + position[1];
      particles.positionsZ[index] = particleProp.position[2] + position[2];

      const direction = this.applySpread(
        particleProp.direction,
        particleProp.spread,
      );

      const speed = MathUtils.random(
        particleProp.velocityMin,
        particleProp.velocityMax,
      );

      particles.velocityX[index] = direction[0] * speed;
      particles.velocityY[index] = direction[1] * speed;
      particles.velocityZ[index] = direction[2] * speed;

      particles.active[index] = 1;
      particles.age[index] = 0;
      particles.lifetime[index] =
        particleProp.lifetime *
        (1 + (Math.random() * 2 - 1) * particleProp.lifetimeRandomness);
      particles.rotationX[index] = MathUtils.degreesToRadians(
        MathUtils.random(particleProp.minRotationX, particleProp.maxRotationX),
      );
      particles.rotationY[index] = MathUtils.degreesToRadians(
        MathUtils.random(particleProp.minRotationY, particleProp.maxRotationY),
      );
      particles.rotationZ[index] = MathUtils.degreesToRadians(
        MathUtils.random(particleProp.minRotationZ, particleProp.maxRotationZ),
      );

      value++;
    }
    particleEmitter.poolIndex =
      (particleEmitter.poolIndex - 1 + particleEmitter.maxParticles) %
      particleEmitter.maxParticles;
    return value;
  }

  spawnAt(subEmitter: ParticleEmitter, position: vec3) {
    const spawnAmount =
      Math.floor(subEmitter.amount * subEmitter.explosiveness) + 1;
    console.log(position);
    const particleProp = ParticleManager.getParticleProp(
      subEmitter.particlePropid,
    );
    particleProp.position = vec3.clone(position);
    for (let i = 0; i < spawnAmount; i++) {
      this.spawnParticles(subEmitter);
    }
  }
}
