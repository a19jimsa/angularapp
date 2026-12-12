import { Component } from './component';

export class Splatmap extends Component {
  override type: string = 'Splatmap';
  splatmapId: string;
  size: number;
  dirty: boolean = true;
  layers: number = -1;
  constructor(splatmapId: string, size: number) {
    super();
    this.splatmapId = splatmapId;
    this.size = size;
  }
}
