import { Entity } from 'src/app/entity';
import { Command } from './command';
import { Ecs } from 'src/core/ecs';
import { Grass } from 'src/components/grass';
import { InstanceManager } from 'src/resource-manager/instance-manager';
import { MeshManager } from 'src/resource-manager/mesh-manager';

export type GrassBrush = {
  index: number;
  x: number;
  y: number;
  z: number;
};

export class GrassBrushCommand extends Command {
  private entity: Entity;
  private ecs: Ecs;
  private positions: GrassBrush[] = [];
  constructor(entity: Entity, ecs: Ecs, positions: GrassBrush[]) {
    super();
    this.entity = entity;
    this.ecs = ecs;
    this.positions = positions;
  }
  override execute(): void {
    const grass = this.ecs.getComponent<Grass>(this.entity, 'Grass');
    if (!grass) return;
    const mesh = MeshManager.getMesh(grass.meshId);
    if (!mesh) throw new Error('Could not get mesh ' + grass.meshId);
    const instanceData = mesh.vertexArray.instanceBuffer.instanceData;
    for (const position of this.positions) {
      instanceData[position.index + 0] = position.x;
      instanceData[position.index + 1] = position.y;
      instanceData[position.index + 2] = position.z;
    }
  }

  override undo(): void {
    const grass = this.ecs.getComponent<Grass>(this.entity, 'Grass');
    if (!grass) return;
    const mesh = MeshManager.getMesh(grass.meshId);
    if (!mesh) throw new Error('Could not get mesh ' + grass.meshId);
    const instanceData = mesh.vertexArray.instanceBuffer.instanceData;
    for (const position of this.positions) {
      instanceData[position.index + 0] = 0;
      instanceData[position.index + 1] = 0;
      instanceData[position.index + 2] = 0;
      grass.index -= 3;
      grass.amount--;
    }
  }
}
