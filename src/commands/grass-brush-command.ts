import { Entity } from 'src/app/entity';
import { Command } from './command';
import { Ecs } from 'src/core/ecs';
import { Grass } from 'src/components/grass';
import { ArrayManager } from 'src/resource-manager/array-manager';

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
    const positions = ArrayManager.getInstances(grass.instanceId);
    for (const position of this.positions) {
      positions.instanceData[position.index + 0] = position.x;
      positions.instanceData[position.index + 1] = position.y;
      positions.instanceData[position.index + 2] = position.z;
    }
  }

  override undo(): void {
    const grass = this.ecs.getComponent<Grass>(this.entity, 'Grass');
    const positions = ArrayManager.getInstances(grass.instanceId);
    if (!grass) return;
    for (const position of this.positions) {
      positions.instanceData[position.index + 0] = 0;
      positions.instanceData[position.index + 1] = 0;
      positions.instanceData[position.index + 2] = 0;
      grass.index -= 3;
      grass.amount--;
    }
  }
}
