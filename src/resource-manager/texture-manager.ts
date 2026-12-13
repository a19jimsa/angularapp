import { Target, Texture } from 'src/renderer/texture';
import { Manager } from './manager';
export class TextureManager extends Manager {
  private static textures = new Map<string, Texture>();
  public static dirty = false;

  public static addTexture(texture: Texture) {
    this.textures.set(texture.Name, texture);
  }

  public static async loadImages(paths: string[]) {
    const images: HTMLImageElement[] = new Array();
    for (const path of paths) {
      const image = await this.loadImage(path);
      images.push(image);
    }
    return images;
  }

  public static bindTexture(texture: Texture) {
    if (texture.Target === Target.TEXTURE_CUBE_MAP) {
      texture.bindCubemap();
    } else {
      texture.bindTexture();
    }
  }

  public static bindCubemap(texture: Texture) {
    texture.bindCubemap();
  }

  static async loadImage(path: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = (_) => resolve(image);
      image.onerror = (e) => {
        console.error(e);
        reject(new Error('Failed to load image ' + path));
      };
      image.src = path;
    });
  }

  static getNames() {
    return this.textures.keys();
  }

  static getTextures() {
    return this.textures.entries();
  }

  static getTexture(name: string) {
    const texture = this.textures.get(name);
    if (!texture) return null;
    return texture;
  }
}
