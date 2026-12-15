import { vec3, vec4 } from 'gl-matrix';
import { Component } from './component';

export class Terrain extends Component {
  override type: string = 'Terrain';
  textureId: string;
  tiling: number = 0.1;
  fogPower: number = 10.0;
  fogColor: vec3 = vec3.fromValues(0, 0, 0);
  dirty = false;
  width: number;
  depth: number;
  height: number;
  size: number;
  colors: vec4 = vec4.fromValues(0, 1, 2, 3);

  constructor(
    textureId: string,
    width: number,
    depth: number,
    height: number,
    size: number,
  ) {
    super();
    this.textureId = textureId;
    this.width = width;
    this.depth = depth;
    this.height = height;
    this.size = size;
  }
}
