import { Component } from './component';

export class MeshRenderer extends Component {
  override type: string = 'MeshRenderer';
  meshId: string;
  textureIds: string[];
  materialId: string;
  shaderId: string;
  dirty: boolean = false;

  constructor(
    meshId: string,
    textureIds: string[],
    materialId: string,
    shaderId: string,
  ) {
    super();
    this.meshId = meshId;
    this.textureIds = textureIds;
    this.materialId = materialId;
    this.shaderId = shaderId;
  }
}
