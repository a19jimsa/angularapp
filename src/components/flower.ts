import { Component } from './component';

export class Flower extends Component {
  override type: string = 'Flower';
  instanceId: string;
  maxAmount: number;
  amount: number;
  constructor(instanceId: string, maxAmount: number) {
    super();
    this.instanceId = instanceId;
    this.maxAmount = maxAmount;
    this.amount = 0;
  }
}
