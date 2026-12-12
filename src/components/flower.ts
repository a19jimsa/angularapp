import { Component } from './component';

export class Flower extends Component {
  override type: string = 'Flower';
  instanceId: string;
  stride: number;
  maxAmount: number;
  amount: number;
  constructor(instanceId: string, maxAmount: number, stride: number) {
    super();
    this.instanceId = instanceId;
    //XYZ layer
    this.stride = stride;
    this.maxAmount = maxAmount;
    this.amount = 0;
  }
}
