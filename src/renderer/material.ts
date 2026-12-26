export enum BlendMode {
  Opaque = 'Opaque',
  AlphaBlend = 'Alpha Blend',
  Additive = 'Additive',
  Multiply = 'Multiply',
  Screen = 'Screen',
  AlphaMask = 'Alpha Mask',
  Premultiplied = 'Premultiplied',
}

export const BlendModeLabels: Record<BlendMode, string> = {
  [BlendMode.Opaque]: 'Opaque',
  [BlendMode.Additive]: 'Additive',
  [BlendMode.Multiply]: 'Multiply',
  [BlendMode.Screen]: 'Screen',
  [BlendMode.Premultiplied]: 'Premultiplied Alpha',
  [BlendMode.AlphaMask]: 'Alpha Mask',
  [BlendMode.AlphaBlend]: 'Alpha Blend',
};

export enum UniformType {
  Float,
  Int,
  Vec2,
  Vec3,
  Vec4,
  Mat3,
  Mat4,
  Sampler2D,
}

export interface UniformValue {
  component: string;
  type: UniformType;
  property: string;
}

export class Material {
  id: string;
  depthWrite = true;
  blendMode: BlendMode = BlendMode.Opaque;
  uniforms: Map<string, UniformValue> = new Map();
  textures: Map<string, string | null> = new Map();

  constructor(id: string) {
    this.id = id;
  }
}
