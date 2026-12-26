import { Component } from './component';

export class Grass extends Component {
  override type: string = 'Grass';
  maxAmount: number;
  amount: number = 0;
  index: number = 0;
  meshId: string;
  materialId: string;
  shaderId: string;
  //Max grass per buffer * xyz
  constructor(
    maxAmount: number,
    meshId: string,
    materialId: string,
    shaderId: string,
  ) {
    super();
    this.maxAmount = maxAmount;
    this.meshId = meshId;
    this.materialId = materialId;
    this.shaderId = shaderId;
  }
}
