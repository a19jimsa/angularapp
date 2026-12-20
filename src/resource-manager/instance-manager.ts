interface Instance {
  id: string;
  path: string;
  amount: number;
  count: number;
  stride: number;
  type: string;
  instanceData: Float32Array | Uint8ClampedArray;
}

export class InstanceManager {
  public static arrays: Map<string, Instance> = new Map();

  static get(value: string) {
    return this.arrays.get(value);
  }
  static has(value: string) {
    return this.arrays.has(value);
  }

  public static loadInstance(
    key: string,
    amount: number,
    path: string,
    stride: number,
    count: number,
    type: string,
    instanceData: Float32Array | Uint8ClampedArray,
  ) {
    const instance = {
      id: key,
      amount: amount,
      path: path,
      stride: stride,
      count: count,
      type: type,
      instanceData: instanceData,
    };
    this.arrays.set(key, instance);
  }

  public static createInstance(
    key: string,
    amount: number,
    stride: number,
    type: typeof Float32Array,
  ) {
    const instanceData = new type(amount * stride);
    const instance = {
      id: key,
      path: 'Instance/' + key + '.bin',
      stride: stride,
      amount: amount,
      count: amount,
      type: type.name,
      instanceData: instanceData,
    };
    this.arrays.set(key, instance);
  }

  public static getInstances(key: string): Instance {
    const array = this.arrays.get(key);
    if (!array) throw new Error('Could not get array with key ' + key);
    return array;
  }
}
