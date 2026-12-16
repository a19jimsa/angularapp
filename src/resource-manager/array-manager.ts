interface Instance {
  id: string;
  path: string;
  count: number;
  stride: number;
  type: typeof Float32Array | typeof Uint8ClampedArray;
  instanceData: Float32Array | Uint8ClampedArray;
}

export class ArrayManager {
  public static arrays: Map<string, Instance> = new Map();
  static get(value: string) {
    return this.arrays.get(value);
  }
  static has(value: string) {
    return this.arrays.has(value);
  }

  public static createInstance(
    key: string,
    amount: number,
    stride: number,
    type: typeof Float32Array | typeof Uint8ClampedArray,
  ) {
    const positions = new type(amount * stride);
    const instance = {
      id: key,
      path: 'Instance/' + key + '.bin',
      stride: stride,
      count: amount,
      type: type,
      instanceData: positions,
    };
    this.arrays.set(key, instance);
    return positions;
  }

  public static getInstances(key: string): Instance {
    const array = this.arrays.get(key);
    if (!array) throw new Error('Could not get array with key ' + key);
    return array;
  }
}
