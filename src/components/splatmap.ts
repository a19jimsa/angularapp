import { Component } from './component';

export class Splatmap extends Component {
  override type: string = 'Splatmap';
  textureId: string;
  size: number;
  dirty: boolean = true;
  layers: number = -1;
  constructor(textureId: string, size: number) {
    super();
    this.textureId = textureId;
    this.size = size;
  }
}
