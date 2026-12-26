import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatAccordion, MatExpansionModule } from '@angular/material/expansion';
import { FormsModule } from '@angular/forms';
import { Loader } from '../loader';
import { Bone } from 'src/components/bone';
import { Model } from 'src/renderer/model';
import { Ecs } from 'src/core/ecs';
import { MatSliderModule } from '@angular/material/slider';
import { MatRadioModule } from '@angular/material/radio';
import { Mesh } from 'src/components/mesh';
import { Surface } from 'src/components/surface';
import { BlendMode, Material, UniformType } from 'src/renderer/material';
import { RenderSystem } from 'src/systems/render-system';
import { BrushSystem } from 'src/systems/brush-system';
import { Splatmap } from 'src/components/splatmap';
import { AnimatedTexture } from 'src/components/animatedTexture';
import { MatSelectModule } from '@angular/material/select';
import { Entity } from '../entity';
import { Name } from 'src/components/name';
import { Transform3D } from 'src/components/transform3D';
import { AnimationSystem } from 'src/systems/animation-system';
import { Skeleton } from 'src/components/skeleton';
import { ResourceManager } from 'src/core/resource-manager';
import { MatDialog } from '@angular/material/dialog';
import { CreateEntityDialogComponent } from '../create-entity-dialog/create-entity-dialog.component';
import { MatMenuModule } from '@angular/material/menu';
import { Water } from 'src/components/water';
import { Terrain } from 'src/components/terrain';
import { Component as ECSComponent } from 'src/components/component';
import { ControllerSystem } from 'src/systems/controller-system';
import { MovementSystem } from 'src/systems/movement-system';
import { Controlable } from 'src/components/controlable';
import { Player } from 'src/components/player';
import { ShaderManager } from 'src/resource-manager/shader-manager';
import { MouseHandler } from 'src/core/mouse-handler';
import { vec3 } from 'gl-matrix';
import { Light } from 'src/components/light';
import { Renderer } from 'src/renderer/renderer';
import { PerspectiveCamera } from 'src/renderer/perspective-camera';
import { MeshManager } from 'src/resource-manager/mesh-manager';
import { Keyboard } from 'src/core/keyboard';
import { Grass } from 'src/components/grass';
import { CommandManager } from 'src/resource-manager/command-manager';
import { BatchRenderable } from 'src/components/batch-renderable';
import { MatToolbarModule } from '@angular/material/toolbar';
import { SceneManager, TextureFile } from 'src/scene/scene-manager';
import { HttpClient } from '@angular/common/http';
import { BrushImage } from 'src/components/brush-image';
import { BrushImageComponent } from '../brush-image/brush-image.component';
import {
  BoxShape,
  ParticleEmitter,
  PointShape,
  RingShape,
  SpawnShape,
  SubEmitterMode,
} from 'src/particles/particle-emitter';
import { ParticleEmitterSystem } from 'src/systems/particle-emitter-system';
import { Animation } from 'src/components/animation';
import { AnimationPlayer, Keyframe, Track } from 'src/core/animation-player';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragEnd,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { AnimationPlayerSystem } from 'src/systems/animation-player-system';
import { AnimationPlayerManager } from 'src/resource-manager/animation-player-manager';
import { TrailRenderer } from 'src/components/trail-renderer';
import { TrailRendererSystem } from 'src/systems/trail-renderer-system';
import { Tree } from 'src/components/tree';
import { GradientCreatorComponent } from '../gradient-creator/gradient-creator.component';
import { AssetManager } from 'src/resource-manager/asset-manager';
import { TextureManager } from 'src/resource-manager/texture-manager';
import { Flower } from 'src/components/flower';
import { MeshRenderer } from 'src/components/mesh-renderer';
import { Target, Texture } from 'src/renderer/texture';
import { MaterialManager } from 'src/resource-manager/material-manager';
import { EditorMoveSystem } from 'src/systems/editor-move-system';
import { Pivot } from 'src/components/pivot';
import { InstanceManager } from 'src/resource-manager/instance-manager';
import { ParticleManager } from 'src/resource-manager/particle-manager';
import { ShaderDataType, ShaderType } from 'src/renderer/shader-data-type';
type IsSelected = {
  select: boolean;
  element: number;
};

enum Mode {
  Edit = 0,
  Game = 1,
  Object = 2,
  Pivot = 3,
}

export type Mouse = {
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  deltaX: number;
  deltaY: number;
  dir: vec3;
  dragging: boolean;
  pressed: boolean;
  isDown: boolean;
  isUp: boolean;
  clicked: boolean;
  moving: boolean;
  released: boolean;
  isSelected: IsSelected;
  scrollDeltaY: number;
  lastScrollDeltaY: number;
};

export enum Tools {
  Splatmap,
  Heightmap,
}

export enum TerrainBrushes {
  Height,
  Splat,
  Grass,
  Tree,
  Erosion,
  Flower,
  Flattening,
}

export type Asset = {
  name: string;
  src: string;
};

export type Brush = {
  radius: number;
  strength: number;
  color: Colors;
  alpha: number;
  image: HTMLImageElement;
  type: TerrainBrushes;
  entity: Entity;
  negative: boolean;
  fallOff: number;
  imageName: string;
  textureSlot: number;
  scale: number;
};

export enum Models {
  Quad = 'Quad',
  Sphere = 'Sphere',
  Lightning = 'Lightning',
  RingMesh = 'Ring Mesh',
  Spiral = 'Spiral',
  Cone = 'Cone',
  Cylinder = 'Cylinder',
}

export enum Colors {
  Red = 'Red',
  Green = 'Green',
  Blue = 'Blue',
  Alpha = 'Alpha',
}

export const ModelLabels: Record<Models, string> = {
  [Models.Quad]: 'Quad',
  [Models.Sphere]: 'Sphere',
  [Models.Lightning]: 'Lightning',
  [Models.RingMesh]: 'Ring Mesh',
  [Models.Spiral]: 'Spiral',
  [Models.Cone]: 'Cone',
  [Models.Cylinder]: 'Cylinder',
};

@Component({
  selector: 'app-map-editor',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatAccordion,
    MatExpansionModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    MatSliderModule,
    MatRadioModule,
    MatSelectModule,
    MatMenuModule,
    MatToolbarModule,
    BrushImageComponent,
    CdkDrag,
    MatCheckboxModule,
    GradientCreatorComponent,
    CdkDropList,
  ],
  templateUrl: './map-editor.component.html',
  styleUrl: './map-editor.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapEditorComponent implements AfterViewInit, OnDestroy {
  readonly dialog = inject(MatDialog);
  http = inject(HttpClient);
  @ViewChild('canvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;
  canvas!: HTMLCanvasElement;
  width: number = 0;
  height: number = 0;
  mouseHandler!: MouseHandler;
  keyboard = new Keyboard();
  bones: Bone[] = new Array();
  angle = 0;
  splatColor = 'red';
  tool: Tools = 0;
  ecs: Ecs;
  //All systems in editor
  renderSystem!: RenderSystem;
  brushSystem: BrushSystem = new BrushSystem();
  controllerSystem: ControllerSystem = new ControllerSystem();
  movementSystem: MovementSystem = new MovementSystem();
  animationSystem: AnimationSystem = new AnimationSystem();
  particleEmitterSystem: ParticleEmitterSystem = new ParticleEmitterSystem();
  trailSystem: TrailRendererSystem = new TrailRendererSystem();
  pivotSystem: EditorMoveSystem = new EditorMoveSystem();

  sceneObjects: Map<Name, Entity[]> = new Map<Name, Entity[]>();
  transform: Transform3D = new Transform3D(0, 0, 0);
  componentsList: ECSComponent[] = new Array();
  editorCamera: PerspectiveCamera;
  mode: Mode = 0;
  animationPlayer: AnimationPlayer;
  animationPlayerSystem: AnimationPlayerSystem = new AnimationPlayerSystem();
  position = { x: 0, y: 0 };

  spawnShapes: Set<SpawnShape>;

  mouse: Mouse = {
    x: 0,
    y: 0,
    pressed: false,
    moving: false,
    dragging: false,
    dir: vec3.fromValues(0, 0, 0),
    released: true,
    isSelected: {
      select: false,
      element: 0,
    },
    lastX: 0,
    lastY: 0,
    deltaX: 0,
    deltaY: 0,
    clicked: false,
    isDown: false,
    isUp: true,
    scrollDeltaY: 0,
    lastScrollDeltaY: 0,
  };

  gameId: number = 0;

  play: boolean = false;

  meshbrush: Brush = {
    radius: 5,
    strength: 1,
    image: new Image(),
    type: TerrainBrushes.Tree,
    color: Colors.Red,
    alpha: 1,
    entity: -1,
    negative: false,
    fallOff: 0,
    imageName: '',
    textureSlot: 0,
    scale: 1,
  };

  brushImages: HTMLImageElement[] = new Array();

  models = Object.values(Models);
  blendModes = Object.values(BlendMode);
  modes = Object.values(SubEmitterMode);
  colors = Object.values(Colors);

  public loading: boolean = false;

  constructor(private cdr: ChangeDetectorRef) {
    //this.orthoCamera = new OrtographicCamera(0, 600, 600, 0);
    this.editorCamera = new PerspectiveCamera(1920, 1080);
    this.ecs = new Ecs();
    this.animationPlayer = new AnimationPlayer('Init');
    AnimationPlayerManager.animationPlayers.set('Init', this.animationPlayer);
    this.spawnShapes = new Set<SpawnShape>([
      new PointShape(),
      new RingShape(),
      new BoxShape(),
    ]);
  }

  ngOnDestroy(): void {
    ShaderManager.clear();
    cancelAnimationFrame(this.gameId);
    // WebGL cleanup
    if (Renderer.getGL) {
      const ext = Renderer.getGL.getExtension('WEBGL_lose_context');
      ext?.loseContext();
    }

    // Ta bort canvas från DOM helt
    this.canvas.remove();
  }

  get name() {
    const name = this.ecs.getComponent<Name>(this.meshbrush.entity, 'Name');
    if (name) return name.value;
    return 'randomName';
  }

  get animation() {
    const animation = this.ecs.getComponent<Animation>(
      this.meshbrush.entity,
      'Animation',
    );
    if (animation) return animation;
    return null;
  }

  get particleEmitter() {
    const emitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (emitter) return emitter;
    return null;
  }

  get particleProp() {
    const emitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (emitter) return ParticleManager.getParticleProp(emitter.particlePropid);
    return null;
  }

  get emitters() {
    const emitters: ParticleEmitter[] = new Array();
    for (const entity of this.ecs.getEntities()) {
      const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
        entity,
        'ParticleEmitter',
      );
      if (!particleEmitter) continue;
      emitters.push(particleEmitter);
    }
    return emitters;
  }

  get shaders() {
    return ShaderManager.getShaderNames();
  }

  get meshes() {
    return MeshManager.getMeshNames();
  }

  get translateX() {
    return this.transform.position[0];
  }

  get translateY() {
    return this.transform.position[1];
  }

  get translateZ() {
    return this.transform.position[2];
  }

  set translateX(value: number) {
    this.transform.position[0] = value;
  }

  set translateY(value: number) {
    this.transform.position[1] = value;
  }

  set translateZ(value: number) {
    this.transform.position[2] = value;
  }

  get scaleX() {
    return this.transform.scale[0];
  }

  get scaleY() {
    return this.transform.scale[1];
  }

  get scaleZ() {
    return this.transform.scale[2];
  }

  set scaleX(value: number) {
    this.transform.scale[0] = value;
  }

  set scaleY(value: number) {
    this.transform.scale[1] = value;
  }

  set scaleZ(value: number) {
    this.transform.scale[2] = value;
  }

  get rotateX() {
    return this.transform.rotation[0];
  }

  get rotateY() {
    return this.transform.rotation[1];
  }

  get rotateZ() {
    return this.transform.rotation[2];
  }

  set rotateX(value: number) {
    this.transform.rotation[0] = value;
  }

  set rotateY(value: number) {
    this.transform.rotation[1] = value;
  }

  set rotateZ(value: number) {
    this.transform.rotation[2] = value;
  }

  get ring() {
    const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (particleEmitter.shape instanceof RingShape) {
      return particleEmitter.shape as RingShape;
    }
    return null;
  }

  get point() {
    const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (particleEmitter.shape instanceof PointShape) {
      return particleEmitter.shape as PointShape;
    }
    return null;
  }

  get box() {
    const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (particleEmitter.shape instanceof BoxShape) {
      return particleEmitter.shape as BoxShape;
    }
    return null;
  }

  get water(): Water | null {
    const water = this.ecs.getComponent<Water>(this.meshbrush.entity, 'Water');
    if (water) return water;
    return null;
  }

  get animatedTexture(): AnimatedTexture | null {
    const animatedTexture = this.ecs.getComponent<AnimatedTexture>(
      this.meshbrush.entity,
      'AnimatedTexture',
    );
    if (animatedTexture) return animatedTexture;
    return null;
  }

  get terrain(): Terrain | null {
    const terrain = this.ecs.getComponent<Terrain>(
      this.meshbrush.entity,
      'Terrain',
    );
    if (terrain) return terrain;
    return null;
  }

  get surface(): Surface | null {
    const surface = this.ecs.getComponent<Surface>(
      this.meshbrush.entity,
      'Surface',
    );
    if (surface) return surface;
    return null;
  }

  get mesh(): Mesh | null {
    const mesh = this.ecs.getComponent<Mesh>(this.meshbrush.entity, 'Mesh');
    if (mesh) return mesh;
    return null;
  }

  get grass(): Grass | null {
    const grass = this.ecs.getComponent<Grass>(this.meshbrush.entity, 'Grass');
    if (grass) return grass;
    return null;
  }

  get tree(): Tree | null {
    const tree = this.ecs.getComponent<Tree>(this.meshbrush.entity, 'Tree');
    if (tree) return tree;
    return null;
  }

  get light(): Light | null {
    const light = this.ecs.getComponent<Light>(this.meshbrush.entity, 'Light');
    if (light) return light;
    return null;
  }

  get splatmap(): Splatmap | null {
    const splatmap = this.ecs.getComponent<Splatmap>(
      this.meshbrush.entity,
      'Splatmap',
    );
    if (splatmap) return splatmap;
    return null;
  }

  get assets() {
    return AssetManager.getAssets();
  }

  get asset() {
    return AssetManager.getAssets().values();
  }

  get getEditMode(): Mode {
    return Mode.Edit;
  }

  get getPivotMode(): Mode {
    return Mode.Pivot;
  }

  get getGameMode(): Mode {
    return Mode.Game;
  }
  get getObjectMode(): Mode {
    return Mode.Object;
  }

  get particleTexture(): Texture[] {
    const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (!particleEmitter) return [];
    const textures: Texture[] = Array();
    for (const textureid of particleEmitter.textureIds) {
      const texture = TextureManager.getTexture(textureid);
      if (!texture) throw new Error('Could not get texture ' + texture);
      textures.push(texture);
    }
    return textures;
  }

  get meshRenderer() {
    const meshRenderer = this.ecs.getComponent<MeshRenderer>(
      this.meshbrush.entity,
      'MeshRenderer',
    );
    if (!meshRenderer) return null;
    return meshRenderer;
  }

  setBrushTextureSlot(image: string) {
    this.meshbrush.imageName = image;
  }

  async ngAfterViewInit() {
    //Must do this first! INIT canvas! after viewinit
    this.canvas = this.canvasRef.nativeElement;
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.mouseHandler = new MouseHandler(this.canvas);
    Renderer.create(this.canvas, this.editorCamera);
    await Loader.loadAllBones();
    await ResourceManager.loadAllAnimations();
    await this.loadAllShaders();
    await this.loadAllbrushes();
    //IS notr doing antyhting feyat
    await this.loadAllTextures();
    this.setupMaterial();

    // console.log(AssetManager.getTexture())

    this.bones = Loader.getBones('skeleton');
    this.renderSystem = new RenderSystem();

    await this.init();
  }

  setupMaterial() {
    const material = new Material('terrain');
    material.uniforms.set('u_tiling', {
      type: UniformType.Float,
      property: 'tiling',
      component: 'Terrain',
    });
    material.uniforms.set('u_fogPower', {
      type: UniformType.Float,
      property: 'fogPower',
      component: 'Terrain',
    });
    material.uniforms.set('u_colors', {
      type: UniformType.Vec4,
      property: 'colors',
      component: 'Terrain',
    });
    material.uniforms.set('u_fogColor', {
      type: UniformType.Vec3,
      property: 'fogColor',
      component: 'Terrain',
    });
    MaterialManager.add(material);

    const waterMaterial = new Material('water');
    waterMaterial.uniforms.set('u_displacementScale', {
      type: UniformType.Float,
      property: 'displacement',
      component: 'Water',
    });
    waterMaterial.uniforms.set('u_tiling', {
      type: UniformType.Float,
      property: 'tiling',
      component: 'Water',
    });
    waterMaterial.uniforms.set('u_flowSpeed', {
      type: UniformType.Float,
      property: 'flowSpeed',
      component: 'Water',
    });
    waterMaterial.uniforms.set('u_color', {
      type: UniformType.Vec3,
      property: 'color',
      component: 'Water',
    });
    MaterialManager.add(waterMaterial);

    const surfaceMaterial = new Material('surface');
    surfaceMaterial.uniforms.set('material.ambient', {
      type: UniformType.Vec3,
      property: 'ambient',
      component: 'Surface',
    });
    surfaceMaterial.uniforms.set('material.diffuse', {
      type: UniformType.Vec3,
      property: 'diffuse',
      component: 'Surface',
    });
    surfaceMaterial.uniforms.set('material.specular', {
      type: UniformType.Vec3,
      property: 'specular',
      component: 'Surface',
    });
    surfaceMaterial.uniforms.set('material.shininess', {
      type: UniformType.Float,
      property: 'shininess',
      component: 'Surface',
    });
    MaterialManager.add(surfaceMaterial);

    const lightMaterial = new Material('light');
    lightMaterial.uniforms.set('light.ambient', {
      type: UniformType.Vec3,
      property: 'ambient',
      component: 'Light',
    });
    lightMaterial.uniforms.set('light.diffuse', {
      type: UniformType.Vec3,
      property: 'diffuse',
      component: 'Light',
    });
    lightMaterial.uniforms.set('light.specular', {
      type: UniformType.Vec3,
      property: 'specular',
      component: 'Light',
    });
    lightMaterial.uniforms.set('light.direction', {
      type: UniformType.Float,
      property: 'direction',
      component: 'Light',
    });
    MaterialManager.add(lightMaterial);
  }

  async loadAllShaders() {
    await ShaderManager.load(
      'batch',
      'assets/shaders/batch2d_vertex.txt',
      'assets/shaders/batch2d_fragment.txt',
    );

    await ShaderManager.load(
      'skybox',
      'assets/shaders/skybox_vertex.txt',
      'assets/shaders/skybox_fragment.txt',
    );
    await ShaderManager.load(
      'basic',
      'assets/shaders/basic_vertex.txt',
      'assets/shaders/basic_fragment.txt',
    );
    await ShaderManager.load(
      'terrain',
      'assets/shaders/image_vertex.txt',
      'assets/shaders/image_fragment.txt',
    );
    await ShaderManager.load(
      'water',
      'assets/shaders/water_vertex.txt',
      'assets/shaders/water_fragment.txt',
    );
    await ShaderManager.load(
      'debug',
      'assets/shaders/debug_vertex.txt',
      'assets/shaders/debug_fragment.txt',
    );
    await ShaderManager.load(
      'fire',
      'assets/shaders/fire_vertex.txt',
      'assets/shaders/fire_fragment.txt',
    );
    await ShaderManager.load(
      'heal',
      'assets/shaders/heal_vertex.txt',
      'assets/shaders/heal_fragment.txt',
    );
    await ShaderManager.load(
      'lightning',
      'assets/shaders/lightning_vertex.txt',
      'assets/shaders/lightning_fragment.txt',
    );
    await ShaderManager.load(
      'portal',
      'assets/shaders/portal_vertex.txt',
      'assets/shaders/portal_fragment.txt',
    );
    await ShaderManager.load(
      'tornado',
      'assets/shaders/tornado_vertex.txt',
      'assets/shaders/tornado_fragment.txt',
    );
    await ShaderManager.load(
      'aura',
      'assets/shaders/aura_vertex.txt',
      'assets/shaders/aura_fragment.txt',
    );
    await ShaderManager.load(
      'vfx',
      'assets/shaders/vfx_vertex.txt',
      'assets/shaders/vfx_fragment.txt',
    );
    await ShaderManager.load(
      'fire_vfx',
      'assets/shaders/fire_vfx_vertex.txt',
      'assets/shaders/fire_vfx_fragment.txt',
    );
    await ShaderManager.load(
      'beam',
      'assets/shaders/beam_vertex.txt',
      'assets/shaders/beam_fragment.txt',
    );

    await ShaderManager.load(
      'wave',
      'assets/shaders/wave_vertex.txt',
      'assets/shaders/wave_fragment.txt',
    );
    await ShaderManager.load(
      'wind',
      'assets/shaders/wind_vertex.txt',
      'assets/shaders/wind_fragment.txt',
    );

    await ShaderManager.load(
      'trail',
      'assets/shaders/trail_vertex.txt',
      'assets/shaders/trail_fragment.txt',
    );

    await ShaderManager.load(
      'tree',
      'assets/shaders/tree_vertex.txt',
      'assets/shaders/tree_fragment.txt',
    );

    await ShaderManager.load(
      'framebuffer',
      'assets/shaders/framebuffer_vertex.txt',
      'assets/shaders/framebuffer_fragment.txt',
    );

    //Grass
    await ShaderManager.load(
      'grass',
      'assets/shaders/grass_vertex.txt',
      'assets/shaders/grass_fragment.txt',
    );
  }

  async loadAllTextures() {
    const coords = new Uint8ClampedArray(128 * 128 * 4);
    for (let i = 0; i < coords.length; i += 4) {
      coords[i] = 255;
    }
    const blob = await SceneManager.convertCoordsToImage(coords, 128, 128);
    const image = new Image();
    const url = URL.createObjectURL(blob);
    image.src = url;
    await image.decode();
    URL.revokeObjectURL(url);
    const terrainTexture = new Texture(
      'terrain',
      [image],
      Target.TEXTURE_2D_ARRAY,
      128,
      128,
      'u_textures',
      true,
      ['assets/terrain/terrain.png'],
    );
    TextureManager.addTexture(terrainTexture);
    TextureManager.bindTexture(terrainTexture);
    const texture = new Texture(
      'splatmap',
      coords,
      Target.TEXTURE_2D,
      128,
      128,
      'u_splatmap',
      false,
      ['assets/splatmap/splatmap.bin'],
    );
    TextureManager.addTexture(texture);
    TextureManager.bindTexture(texture);
  }

  changeActiveEntity(entity: Entity) {
    this.ecs.addComponent<Pivot>(entity, new Pivot());
    const model = new Model();
    model.addPivot();
    MeshManager.addMesh(model, 'pivot');
    const transform = this.ecs.getComponent<Transform3D>(entity, 'Transform3D');
    this.meshbrush.entity = entity;
    if (!transform) return;
    this.transform = transform;
    this.getToolbarComponents();
  }

  //Add array for all brushes in textureslot, going to be much more nicer to change brush image in future.
  changeBrushImage(index: number) {
    this.meshbrush.image = this.brushImages[index];
    const brushImage = this.ecs.getComponent<BrushImage>(
      this.meshbrush.entity,
      'BrushImage',
    );
    if (brushImage) {
      brushImage.layer = index;
    }
  }

  changeTool(name: string) {
    const toolMap: Record<string, TerrainBrushes> = {
      grass: TerrainBrushes.Grass,
      tree: TerrainBrushes.Tree,
      height: TerrainBrushes.Height,
      splat: TerrainBrushes.Splat,
      erosion: TerrainBrushes.Erosion,
      flower: TerrainBrushes.Flower,
      flattening: TerrainBrushes.Flattening,
    };

    this.meshbrush.type = toolMap[name];
  }

  addToScene() {
    this.openDialog();
  }

  async loadAllbrushes() {
    const smokeBrushImage = await AssetManager.loadImage(
      'assets/brushes/mountain_brush_002.jpg',
    );

    const starBrushImage = await AssetManager.loadImage(
      'assets/brushes/smoke_brush.jpg',
    );

    const terrainBrushImage = await AssetManager.loadImage(
      'assets/brushes/terrain_brush.jpg',
    );

    const roundBrushImage = await AssetManager.loadImage(
      'assets/brushes/round_brush_001.jpg',
    );

    const mountainBrushImage0 = await AssetManager.loadImage(
      'assets/brushes/mountain_brush.jpg',
    );

    const mountainBrushImage1 = await AssetManager.loadImage(
      'assets/brushes/mountain_brush_001.jpg',
    );

    const textureImage = await AssetManager.loadImage(
      'assets/brushes/texture_brush.jpg',
    );

    const textureArray = new Texture(
      'brushes',
      [
        smokeBrushImage,
        starBrushImage,
        terrainBrushImage,
        roundBrushImage,
        textureImage,
        mountainBrushImage0,
        mountainBrushImage1,
      ],
      Target.TEXTURE_2D_ARRAY,
      smokeBrushImage.width,
      smokeBrushImage.height,
      'u_brushes',
      false,
      [
        smokeBrushImage.src,
        starBrushImage.src,
        terrainBrushImage.src,
        roundBrushImage.src,
        textureImage.src,
        mountainBrushImage0.src,
        mountainBrushImage1.src,
      ],
    );
    TextureManager.addTexture(textureArray);
    TextureManager.bindTexture(textureArray);

    const circle = await AssetManager.loadImage('assets/textures/circle.png');
    const circle2 = await AssetManager.loadImage(
      'assets/textures/circle_02.png',
    );
    const mountaintexture2 = await AssetManager.loadImage(
      'assets/textures/mountain_001.png',
    );
    const mountaintexture3 = await AssetManager.loadImage(
      'assets/textures/mountain_002.png',
    );
    const mountaintexture4 = await AssetManager.loadImage(
      'assets/textures/mountain_003.png',
    );
    const texture1 = await AssetManager.loadImage('assets/textures/grass.jpg');
    const texture2 = await AssetManager.loadImage(
      'assets/textures/mountain.jpg',
    );
    const perlin = await AssetManager.loadImage('assets/textures/perlin.png');
    const texture3 = await AssetManager.loadImage('assets/textures/snow.jpg');
    const texture4 = await AssetManager.loadImage('assets/textures/sand.jpg');
    const texture5 = await AssetManager.loadImage(
      'assets/textures/sand_01.jpg',
    );
    const texture6 = await AssetManager.loadImage(
      'assets/textures/sand_02.jpg',
    );

    const texture7 = await AssetManager.loadImage(
      'assets/textures/ground_01.jpg',
    );

    const texture8 = await AssetManager.loadImage('assets/textures/stone.jpg');

    const texture9 = await AssetManager.loadImage(
      'assets/textures/T_Noise_HU85k.png',
    );

    const texture11 = await AssetManager.loadImage(
      'assets/textures/fire-noise-add.jpg',
    );

    const texture12 = await AssetManager.loadImage(
      'assets/textures/fire-noise-sub.jpg',
    );

    const texture13 = await AssetManager.loadImage(
      'assets/textures/fire-noise.jpg',
    );

    const mountaintexture = await AssetManager.loadImage(
      'assets/textures/marble_rock_01.jpg',
    );

    const mountainNormal = await AssetManager.loadImage(
      'assets/textures/marble_rock_01_normal.jpg',
    );

    const brus = await AssetManager.loadImage('assets/textures/brus.png');

    const ambientOcclusion = await AssetManager.loadImage(
      'assets/textures/marble_rock_01_ao_1k.jpg',
    );

    const pebbles = await AssetManager.loadImage(
      'assets/textures/dry_river_pebbles_diff_1k.jpg',
    );

    const pebblesAO = await AssetManager.loadImage(
      'assets/textures/dry_river_pebbles_ao_1k.jpg',
    );

    const goldMountain = await AssetManager.loadImage(
      'assets/textures/mountains.png',
    );
    const sand = await AssetManager.loadImage('assets/textures/sand.jpg');
    const mosaik = await AssetManager.loadImage('assets/textures/mosaik.png');

    this.brushImages.push(
      ...[
        smokeBrushImage,
        starBrushImage,
        terrainBrushImage,
        roundBrushImage,
        textureImage,
        mountainBrushImage0,
        mountainBrushImage1,
      ],
    );

    //Init brushimage to brush
    this.meshbrush.image = smokeBrushImage;

    const waterTexture = await AssetManager.loadImage(
      'assets/textures/water_normal_01.jpg',
    );

    const tree6 = await AssetManager.loadImage('/assets/trees/tree_006.png');
    const tree8 = await AssetManager.loadImage('/assets/trees/tree_008.png');

    const flower1 = await AssetManager.loadImage(
      '/assets/textures/flowers_001.png',
    );

    const bush1 = await AssetManager.loadImage('/assets/bushes/bushes2.png');
    const bush2 = await AssetManager.loadImage('/assets/bushes/bushes3.png');

    const lightning = await AssetManager.loadImage(
      '/assets/textures/lightning.jpg',
    );

    const healing = await AssetManager.loadImage(
      '/assets/textures/healing.jpg',
    );
    const healing1 = await AssetManager.loadImage(
      '/assets/textures/heal_shade.jpg',
    );

    const eraseCurve = await AssetManager.loadImage(
      '/assets/textures/erase.jpg',
    );

    const fireImage = await AssetManager.loadImage(
      '/assets/textures/fire_vfx.jpg',
    );

    const wave = await AssetManager.loadImage(
      '/assets/textures/expansive_wave.jpg',
    );

    const wind001Image = await AssetManager.loadImage(
      '/assets/textures/wind_001.png',
    );

    const tree1 = await AssetManager.loadImage('/assets/trees/tree_004.png');
  }

  async init() {
    //Add all entities with names to the scene list to display them in the scene list
    this.createTerrain();
    this.createLightSource();
    this.createParticleEmitter();
    for (const entity of this.ecs.getEntities()) {
      const name = this.ecs.getComponent<Name>(entity, 'Name');
      if (!name) continue;
      if (this.sceneObjects.has(name)) {
        this.sceneObjects.get(name)!.push(entity); // lägg till i listan
      } else {
        this.sceneObjects.set(name, [entity]); // skapa ny lista
      }
    }
    this.cdr.detectChanges();
    this.loop();
  }

  protected createCharacter() {
    const entity = this.ecs.createEntity();
    this.ecs.addComponent<Transform3D>(entity, new Transform3D(0, 0, 0));

    const playerSkeleton = new Skeleton(
      '/assets/textures/frogman.png',
      'frogAnimations',
    );
    playerSkeleton.bones = Loader.getBones('skeleton');
    this.ecs.addComponent<Skeleton>(entity, playerSkeleton);
    this.ecs.addComponent<Controlable>(entity, new Controlable());
    this.ecs.addComponent<Player>(entity, new Player());
    this.ecs.addComponent<BatchRenderable>(entity, new BatchRenderable(20));
  }

  createFrog() {
    const entity = this.ecs.createEntity();
    this.ecs.addComponent<Name>(entity, new Name('Frogman'));
    this.ecs.addComponent<Transform3D>(entity, new Transform3D(0, 0, 0));
    const playerSkeleton = new Skeleton(
      '/assets/textures/frog-enemy.png',
      'frogAnimations',
    );
    playerSkeleton.bones = Loader.getBones('frogman');
    const skeleton = this.ecs.addComponent<Skeleton>(entity, playerSkeleton);
    this.ecs.addComponent<BatchRenderable>(entity, new BatchRenderable(10));
  }

  public getSceneObjectName(entity: Entity) {
    const name = this.ecs.getComponent<Name>(entity, 'Name');
    if (!name) return 'No name';
    return this.ecs.getComponent<Name>(entity, 'Name').value;
  }

  protected createTerrain() {
    const newEntity = this.ecs.createEntity();
    const size = 128;
    const width = 250;
    const depth = 250;
    const height = 250;

    const model = new Model();
    model.addPlane(50, width, depth);
    const terrainMesh = MeshManager.addMesh(model, 'terrain' + newEntity);
    MeshManager.addBufferElement(
      terrainMesh.meshId,
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );
    MeshManager.addBufferElement(
      terrainMesh.meshId,
      1,
      ShaderDataType.GetType(ShaderType.Float),
      2,
      false,
      false,
    );
    MeshManager.addBufferElement(
      terrainMesh.meshId,
      2,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );
    MeshManager.bindMesh(terrainMesh.meshId);

    this.ecs.addComponent<Name>(newEntity, new Name('Terrain ' + newEntity));
    const transform = this.ecs.addComponent<Transform3D>(
      newEntity,
      new Transform3D(0, 0, 0),
    );

    this.ecs.addComponent<Terrain>(
      newEntity,
      new Terrain('terrain', width, depth, height, size),
    );
    this.ecs.addComponent<Splatmap>(newEntity, new Splatmap('splatmap', size));
    const grassId = 'grass' + newEntity;
    const grassAmount = 10000;

    this.ecs.addComponent<Grass>(
      newEntity,
      new Grass(grassAmount, grassId, 'terrain' + newEntity, 'grass'),
    );
    this.ecs.addComponent<Flower>(
      newEntity,
      new Flower('flowerId' + newEntity, 10000),
    );

    const tree = this.ecs.addComponent<Tree>(
      newEntity,
      new Tree(
        10000,
        'tree' + newEntity,
        'terrain' + newEntity,
        'tree' + newEntity,
        'trees',
      ),
    );
    if (!tree) throw new Error('Could not get tree ' + tree);

    //Tree
    const treeModel = new Model();
    treeModel.addQuad(10, 10);
    const treeMesh = MeshManager.addMesh(treeModel, tree.meshId);
    MeshManager.addBufferElement(
      treeMesh.meshId,
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );
    MeshManager.addBufferElement(
      treeMesh.meshId,
      1,
      ShaderDataType.GetType(ShaderType.Float),
      1,
      false,
      false,
    );
    MeshManager.addBufferElement(
      treeMesh.meshId,
      2,
      ShaderDataType.GetType(ShaderType.Float),
      1,
      false,
      false,
    );
    MeshManager.addBufferElement(
      treeMesh.meshId,
      3,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.addBufferElement(
      treeMesh.meshId,
      4,
      ShaderDataType.GetType(ShaderType.Float),
      1,
      false,
      true,
    );
    MeshManager.bindMesh(treeMesh.meshId);

    this.ecs.addComponent<Flower>(
      newEntity,
      new Flower('flowerId' + newEntity, 10000),
    );

    this.ecs.addComponent<Surface>(newEntity, new Surface());

    const textureIds: string[] = ['splatmap', 'brushes', 'terrain'];
    this.ecs.addComponent<MeshRenderer>(
      newEntity,
      new MeshRenderer(terrainMesh.meshId, textureIds, 'terrain', 'terrain'),
    );

    const grassModel = new Model();
    grassModel.addGrass();
    const grassMesh = MeshManager.addMesh(grassModel, 'grass' + newEntity);
    MeshManager.addBufferElement(
      grassMesh.meshId,
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );
    MeshManager.addBufferElement(
      grassMesh.meshId,
      1,
      ShaderDataType.GetType(ShaderType.Float),
      2,
      false,
      false,
    );
    MeshManager.addBufferElement(
      grassMesh.meshId,
      2,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );
    MeshManager.addBufferElement(
      grassMesh.meshId,
      3,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.bindMesh(grassMesh.meshId);

    //Flower bufferlayout
    const flowerModel = new Model();
    flowerModel.addQuad(10, 10);
    const flowerMesh = MeshManager.addMesh(flowerModel, 'flowers' + newEntity);
    MeshManager.addBufferElement(
      flowerMesh.meshId,
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.addBufferElement(
      flowerMesh.meshId,
      1,
      ShaderDataType.GetType(ShaderType.Float),
      2,
      false,
      true,
    );
    MeshManager.addBufferElement(
      flowerMesh.meshId,
      2,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.addBufferElement(
      flowerMesh.meshId,
      3,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.addBufferElement(
      flowerMesh.meshId,
      4,
      ShaderDataType.GetType(ShaderType.Float),
      1,
      false,
      true,
    );
    MeshManager.addBufferElement(
      flowerMesh.meshId,
      5,
      ShaderDataType.GetType(ShaderType.Float),
      1,
      false,
      true,
    );
    MeshManager.bindMesh(flowerMesh.meshId);
    TextureManager.dirty = true;
  }

  // private makeTerrainSeamless(mesh: Mesh) {
  //   let newValue: number[] = [];
  //   for (let i = 0; i < mesh.verties.length; i += 8 * 101) {
  //     newValue.push(mesh.vertices[i + 1]);
  //   }
  //   let index = 0;
  //   for (let i = 0; i < mesh.vertices.length; i += 8 * 101) {
  //     mesh.vertices[i + 100 * 8 + 1] = newValue[index];
  //     index++;
  //   }
  // }

  getToolbarComponents() {
    const list = [];
    const entity = this.meshbrush.entity;
    const components = this.ecs.getComponents(entity);
    if (components.length === 0) return;
    for (const component of components) {
      list.push(component);
    }
    this.componentsList = list;
  }

  createLightSource() {
    const model = new Model();
    model.addCube();
    //Tree
    const entity = this.ecs.createEntity();
    this.ecs.addComponent<Name>(entity, new Name('Light'));
    this.ecs.addComponent<Transform3D>(entity, new Transform3D(0, 0, 0));
    this.ecs.addComponent<Light>(entity, new Light());
    const mesh = MeshManager.addMesh(model, 'light' + entity);
    MeshManager.addBufferElement(
      mesh.meshId,
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      false,
    );
    this.ecs.addComponent<MeshRenderer>(
      entity,
      new MeshRenderer(mesh.meshId, [], 'light', 'basic'),
    );
    MeshManager.bindMesh(mesh.meshId);
  }

  protected async createWater() {
    const width = 250;
    const height = 250;
    const entity = this.ecs.createEntity();
    const model = new Model();
    //Change later in runtime with some parameters in UI
    model.addPlane(1, width, height);
    const mesh = MeshManager.addMesh(model, 'water' + entity);
    //Add all components
    this.ecs.addComponent<Transform3D>(entity, new Transform3D(0, 0, 0));
    this.ecs.addComponent<Name>(entity, new Name('Water'));
    this.ecs.addComponent<AnimatedTexture>(entity, new AnimatedTexture());
    this.ecs.addComponent<Water>(entity, new Water());
    this.ecs.addComponent<Surface>(entity, new Surface());
    this.ecs.addComponent<MeshRenderer>(
      entity,
      new MeshRenderer(mesh.meshId, ['water'], 'water' + entity, 'water'),
    );
    MeshManager.bindMesh(mesh.meshId);
  }

  loop() {
    //FPS
    if (!this.loading) {
      //console.log(Math.floor(performance.now() / 1000));
      if (this.play) {
        this.gameMode();
      } else {
        this.input();
        this.update();
      }

      this.draw();
    }
    this.gameId = requestAnimationFrame(() => this.loop());
  }

  private input() {
    this.mouse.x = this.mouseHandler.getMousePosition[0];
    this.mouse.y = this.mouseHandler.getMousePosition[1];

    if (this.mouseHandler.getIsMouseDown) {
      this.mouse.pressed = true;
      this.mouse.released = false;
    } else {
      this.mouse.pressed = false;
      this.mouse.released = true;
      this.mouse.isSelected = { select: false, element: -1 };
    }

    if (this.mouse.pressed && !this.mouse.isDown) {
      console.log('Is down');
      CommandManager.beginBatch();
      this.mouse.clicked = true;
      this.mouse.isDown = true;
    } else {
      this.mouse.clicked = false;
    }

    if (this.mouse.released && this.mouse.isDown) {
      console.log('Released');
      this.mouse.isDown = false;
      CommandManager.endBatch();
    }

    if (
      this.keyboard.isKeyPressed('Control') &&
      this.keyboard.isKeyPressed('z')
    ) {
      console.log('Undo');
      CommandManager.undo();
    }

    //Dragging
    if (
      this.mouse.pressed &&
      (Math.floor(this.mouse.lastX) !== Math.floor(this.mouse.x) ||
        Math.floor(this.mouse.lastY) !== Math.floor(this.mouse.y))
    ) {
      this.mouse.dragging = true;
      this.mouse.deltaX = this.mouse.lastX - this.mouse.x;
      this.mouse.deltaY = this.mouse.lastY - this.mouse.y;
    } else {
      this.mouse.dragging = false;
      this.mouse.deltaX = 0;
      this.mouse.deltaY = 0;
    }
    this.mouse.lastX = this.mouse.x;
    this.mouse.lastY = this.mouse.y;
    this.cameraMovement();
  }

  update() {
    if (this.mouse.dragging || this.mouse.clicked) {
      this.brushSystem.update(this.meshbrush, this.ecs, this.mouse);
      //this.pivotSystem.update(this.ecs, this.mouse);
    }
    this.animationPlayerSystem.update(this.ecs);
    this.particleEmitterSystem.update(this.ecs);
    this.trailSystem.update(this.ecs);
    if (this.animationPlayer.playing) {
      this.updateAnimationPlayer();
    }
  }

  draw() {
    this.renderSystem.update(this.ecs);
  }

  openDialog() {
    const dialogRef = this.dialog.open(CreateEntityDialogComponent, {
      width: '250px',
    });
    dialogRef.afterClosed().subscribe((result) => {
      console.log('Dialog reesult ' + result);
    });
  }

  // saveEntity() {
  //   const blob = new Blob(
  //     [JSON.stringify(this.ecs.getComponents(this.meshbrush.entity))],
  //     {
  //       type: 'application/json',
  //     }
  //   );
  //   const url = URL.createObjectURL(blob);

  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = 'world';
  //   a.click();

  //   URL.revokeObjectURL(url); // Städa upp
  // }

  loadEntity() {}

  editorMode() {}

  pivotMode() {}

  gameMode() {
    this.controllerSystem.update(this.ecs);
    // this.movementSystem.update(this.ecs);
  }

  togglePlay() {
    this.play = !this.play;
  }

  private cameraMovement() {
    const speed = 1;
    let moveX = 0;
    let moveY = 0;
    let moveZ = 0;
    let rotateX = 0;
    let rotateY = 0;
    let rotateZ = 0;

    if (this.keyboard.isKeyPressed('w')) moveZ += speed;
    if (this.keyboard.isKeyPressed('s')) moveZ -= speed;

    if (this.keyboard.isKeyPressed('d')) moveX += speed;
    if (this.keyboard.isKeyPressed('a')) moveX -= speed;

    // Flyga upp/ner med space/shift om du vill
    if (this.keyboard.isKeyPressed(' ')) moveY += speed / 2;
    if (this.keyboard.isKeyPressed('Shift')) moveY -= speed / 2;

    if (this.keyboard.isKeyPressed('e')) rotateX += speed;
    if (this.keyboard.isKeyPressed('q')) rotateX -= speed;

    // if (this.keyboard.isKeyPressed('x')) rotateY += speed;
    // if (this.keyboard.isKeyPressed('z')) rotateY -= speed;

    if (this.keyboard.isKeyPressed('Escape')) {
      this.editorCamera.resetCamera();
    }

    if (this.mouseHandler.scrollY < 0) {
      rotateY -= speed;
      this.mouse.lastScrollDeltaY = this.mouseHandler.scrollY;
      this.mouseHandler.scrollY = 0;
    } else if (this.mouseHandler.scrollY > 0) {
      rotateY += speed;
      this.mouse.lastScrollDeltaY = this.mouseHandler.scrollY;
      this.mouseHandler.scrollY = 0;
    }

    // Uppdatera kameran (om något ändrats)
    if (moveX !== 0 || moveY !== 0 || moveZ !== 0) {
      this.editorCamera.updatePosition(moveX, moveY, moveZ);
    }

    if (rotateX !== 0 || rotateY !== 0 || rotateZ !== 0) {
      this.editorCamera.rotate(rotateX, rotateY);
    }
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();

    reader.onload = async () => {
      const json = reader.result as string;
      const scene = JSON.parse(json);

      console.log('Loaded scene:', scene);
    };
    reader.readAsText(file);
  }

  async saveScene() {
    const scene = await SceneManager.saveScene(this.ecs);
    const formData = new FormData();

    const sceneData = {
      entities: scene.entities,
    };

    formData.append(
      'scene',
      new Blob([JSON.stringify(sceneData)], { type: 'application/json' }),
      'scene.json',
    );

    for (const [path, blob] of scene.files) {
      formData.append('files', blob, path);
    }

    return this.http
      .post('http://localhost:5217/api/scenes/', formData)
      .subscribe({
        next: (e) => console.log(e),
        error: (e) => console.error(e),
      });
  }

  async loadScene() {
    this.loading = true;
    try {
      await SceneManager.loadTextures();
      await SceneManager.loadShaders();
      await SceneManager.loadMeshes();
      await SceneManager.loadInstances();
      console.log('Loaded scene finished!');
    } catch (error) {
      console.error('Failed to load scene:', error);
    } finally {
      this.loading = false;
    }
  }

  //Load mehs from html input event
  async loadMesh(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files?.length) {
      return;
    }
    const file = input.files[0];
    const buffer = await file.arrayBuffer();
    const [vertices, indices] = await SceneManager.loadMesh(buffer);
    const meshRenderer = this.ecs.getComponent<MeshRenderer>(
      this.meshbrush.entity,
      'MeshRenderer',
    );
    if (!meshRenderer) return;
    const mesh = MeshManager.getMesh(meshRenderer.meshId);
    if (!mesh) throw new Error('Could not get mesh' + meshRenderer.meshId);
    mesh.vertexArray.vertexBuffer.vertices = vertices;
    mesh.vertexArray.indexBuffer.indices = indices;
    meshRenderer.dirty = true;
  }

  async loadObj(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files?.length) {
      return;
    }
    const file = input.files[0];
    const vertexArray = await SceneManager.loadObj(file);
    const meshRenderer = this.ecs.getComponent<MeshRenderer>(
      this.meshbrush.entity,
      'MeshRenderer',
    );
    if (!meshRenderer) return;
    const mesh = MeshManager.getMesh(meshRenderer.meshId);
    if (!mesh) throw new Error('Could not get mesh' + meshRenderer.meshId);
    mesh.vertexArray.vertexBuffer.vertices = new Float32Array(
      vertexArray.vertices,
    );
    mesh.vertexArray.indexBuffer.indices = new Uint16Array(vertexArray.indices);
    MeshManager.updateMesh(mesh.vertexArray);
  }

  async loadParticleMesh(event: Event, particleEmitter: ParticleEmitter) {
    const input = event.target as HTMLInputElement;

    if (!input.files?.length) {
      return;
    }
    const file = input.files[0];
    const vertexArray = await SceneManager.loadObj(file);
    const mesh = MeshManager.getMesh(particleEmitter.meshId);
    if (!mesh) return;
    mesh.vertexArray.vertexBuffer.vertices = new Float32Array(
      vertexArray.vertices,
    );
    mesh.vertexArray.indexBuffer.indices = new Uint16Array(vertexArray.indices);
    MeshManager.updateMesh(mesh.vertexArray);
  }

  changeMode(mode: Mode) {
    this.mode = mode;
  }

  openFolder() {
    throw new Error('Method not implemented.');
  }

  async createParticleEmitter() {
    const entity = this.ecs.createEntity();
    this.ecs.addComponent<Name>(entity, new Name('Particle System ' + entity));
    const model = new Model();
    //Change later in runtime with some parameters in UI
    model.addQuad(1, 1);
    const mesh = MeshManager.addMesh(model, 'particleEmitter' + entity);
    MeshManager.addBufferElement(
      mesh.meshId,
      0,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.addBufferElement(
      mesh.meshId,
      1,
      ShaderDataType.GetType(ShaderType.Float),
      1,
      false,
      true,
    );
    MeshManager.addBufferElement(
      mesh.meshId,
      2,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.addBufferElement(
      mesh.meshId,
      3,
      ShaderDataType.GetType(ShaderType.Float),
      3,
      false,
      true,
    );
    MeshManager.bindMesh(mesh.meshId);
    this.ecs.addComponent<Transform3D>(entity, new Transform3D(0, 0, 0));
    //Renderer stuff not ECS. ParticleEmitter just holds strings.
    const textureIds = [
      'particleTextures' + entity,
      'particleTexture' + entity,
    ];
    const particleEmitter = this.ecs.addComponent<ParticleEmitter>(
      entity,
      new ParticleEmitter(
        'wave',
        'particleEmitter' + entity,
        'material' + entity,
        textureIds,
        'particles' + entity,
        'particles' + entity,
      ),
    );
    if (!particleEmitter) throw Error('Could not create particle emitter!');
    //Add new render material per particle emitter
    const image = AssetManager.getAsset('circle.png');
    if (!image) throw new Error('Could not get Asset');
    const textureArray = new Texture(
      'particleTextures' + entity,
      [image],
      Target.TEXTURE_2D_ARRAY,
      image.width,
      image.height,
      'u_textures',
      true,
      [image.src],
    );
    TextureManager.addTexture(textureArray);
    TextureManager.bindTexture(textureArray);
    const size = 128;
    const rgba = 4;
    const imageData = new Uint8ClampedArray(size * size * rgba);
    const texture = new Texture(
      'particleTexture' + entity,
      imageData,
      Target.TEXTURE_2D,
      size,
      size,
      'u_texture',
      false,
      ['assets/particleTexture.png'],
    );
    TextureManager.addTexture(texture);
    TextureManager.bindTexture(texture);
    ParticleManager.createParticleProp(particleEmitter.particlePropid);
    const particleProp = ParticleManager.getParticleProp(
      particleEmitter.particlePropid,
    );
    const scaleX = particleProp.scaleCurveX;
    const scaleY = particleProp.scaleCurveY;
    const scaleZ = particleProp.scaleCurveZ;
    const opacity = particleProp.opacityCurve;
    const color = particleProp.colorCurve;
    const displacement = particleProp.displacement;
    //Bind all textures of particle Emitter
    TextureManager.addTexture(scaleX);
    TextureManager.addTexture(scaleY);
    TextureManager.addTexture(scaleZ);
    TextureManager.addTexture(opacity);
    TextureManager.addTexture(color);
    TextureManager.addTexture(displacement);
    TextureManager.bindTexture(scaleX);
    TextureManager.bindTexture(scaleY);
    TextureManager.bindTexture(scaleZ);
    TextureManager.bindTexture(opacity);
    TextureManager.bindTexture(color);
    TextureManager.bindTexture(displacement);
    ParticleManager.createParticleInstance(
      particleEmitter.particleInstanceId,
      particleEmitter.maxParticles,
    );
  }

  changeParticleShader(shaderId: string) {
    const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    const meshRenderer = this.ecs.getComponent<MeshRenderer>(
      this.meshbrush.entity,
      'MeshRenderer',
    );
    if (!meshRenderer || !particleEmitter) return;
    particleEmitter.shaderId = shaderId;
  }

  changeParticleMesh() {
    const emitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (!emitter) return;
    const mesh = MeshManager.getMesh(emitter.meshId);
    if (!mesh) return;
    const model = new Model();
    switch (emitter.models) {
      case Models.Quad:
        model.addQuad(1, 1);
        break;
      case Models.Sphere:
        model.addSphere(10, 10, 1);
        break;
      case Models.Lightning:
        model.addLightning(10, 10, 20);
        break;
      case Models.RingMesh:
        model.addRingMesh(1, 10, 10);
        break;
      case Models.Spiral:
        model.addSpiral(50, 5, 1, 5);
        break;
      case Models.Cone:
        model.addCone();
        break;
      case Models.Cylinder:
        model.addCylinder();
        break;
    }
    mesh.vertexArray.vertexBuffer.vertices = new Float32Array(model.vertices);
    mesh.vertexArray.indexBuffer.indices = new Uint16Array(model.indices);
    MeshManager.updateMesh(mesh.vertexArray);
  }

  addAnimationToComponent() {
    this.ecs.addComponent<Animation>(
      this.meshbrush.entity,
      new Animation('Init'),
    );
  }

  addTrack(componentID: string, property: string, item: any) {
    const track = this.animationPlayer.tracks.find(
      (e) =>
        e.componentID === componentID &&
        e.entity === this.meshbrush.entity &&
        e.property === property,
    );
    if (track) {
      if (
        property === 'position' ||
        property === 'rotation' ||
        property === 'scale'
      ) {
        track.keyframes.push({ value: { ...item[property] }, time: 0 });
      } else {
        track.keyframes.push({ value: item[property], time: 0 });
      }
    } else {
      const component = this.ecs.getComponent(
        this.meshbrush.entity,
        componentID,
      );
      this.animationPlayer.tracks.push(
        new Track(componentID, property, this.meshbrush.entity, component),
      );
    }
  }

  togglePlayAnimation() {
    this.animationPlayer.playing = !this.animationPlayer.playing;
  }

  onDropped(
    event: CdkDragEnd,
    keyframe: Keyframe<vec3 | boolean | number>,
    index: number,
  ) {
    const x = event.source.getFreeDragPosition().x;
    const width = this.timeline.nativeElement.clientWidth;
    const zoom = this.animationPlayer.zoom;
    const amount = zoom / 10;
    const position = (x * amount) / width;
    keyframe.time = position;
  }

  setLoopedTime(event: CdkDragEnd) {
    const x = event.source.getFreeDragPosition().x;
    const width = this.timeline.nativeElement.clientWidth;
    const zoom = this.animationPlayer.zoom;
    const amount = zoom / 10;
    const position = (x * amount) / width;
    this.animationPlayer.loopedTime = position;
  }

  @ViewChild('cursor')
  cursor!: ElementRef<HTMLDivElement>;
  @ViewChild('timeline')
  timeline!: ElementRef<HTMLDivElement>;
  updateAnimationPlayer() {
    const currentTime = this.animationPlayer.loopedTime;
    const width = this.timeline.nativeElement.clientWidth;
    const zoom = this.animationPlayer.zoom;
    const amount = zoom / 10;
    const position = (width / amount) * currentTime;

    this.position = { x: position, y: 0 };
    this.cdr.detectChanges();
  }

  subEmitter(subEmitter: ParticleEmitter) {
    const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
      this.meshbrush.entity,
      'ParticleEmitter',
    );
    if (!particleEmitter) return;
    particleEmitter.subEmitter = subEmitter;
  }

  addTrailRendererComponent() {
    const model = new Model();
    model.vertices = new Array(30000);
    MeshManager.addMesh(model, 'trail');
    this.ecs.addComponent<TrailRenderer>(
      this.meshbrush.entity,
      new TrailRenderer('trail'),
    );
  }

  @ViewChild('colorBox')
  colorBox!: ElementRef<HTMLDivElement>;
  animationPlayerZoom() {
    const width = this.timeline.nativeElement.clientWidth;
    const zoom = this.animationPlayer.zoom;
    const time = this.animationPlayer.lifetime;
    const amount = zoom / 10;
    const colorWidth = (width / amount) * time;
    this.colorBox.nativeElement.style.width = colorWidth + 'px';
    this.animationPlayer.timelines = [];
    for (let i = 0; i < amount; i++) {
      const boxWidth = width / amount;
      this.animationPlayer.timelines.push({
        width: boxWidth,
        value: i,
        position: boxWidth * i,
      });
    }
  }

  onRemove(track: Track<any>, $index: number) {
    track.keyframes.splice($index, 1);
  }

  resetAllParticles() {
    for (const entity of this.ecs.getEntities()) {
      const particleEmitter = this.ecs.getComponent<ParticleEmitter>(
        entity,
        'ParticleEmitter',
      );
      if (!particleEmitter) continue;
      const particles = ParticleManager.getParticleInstance(
        particleEmitter.particleInstanceId,
      );
      particles.active.fill(0);
      particleEmitter.spawnAccumulator = 0;
    }
  }

  async drop(
    event: CdkDragDrop<string[], any, HTMLImageElement>,
    texture: Texture,
  ) {
    if (event.previousContainer === event.container) {
      await this.reorderTexture(event, texture);
    } else {
      await this.addTexture(event, texture);
    }
  }

  sortEntity(event: CdkDragDrop<string[]>) {
    const entities = Array.from(this.ecs.getEntities());
    moveItemInArray(entities, event.previousIndex, event.currentIndex);
    this.ecs.Entities = new Set(entities);
  }

  removeEntity(enity: Entity) {
    this.ecs.removeEntity(enity);
  }

  private async reorderTexture(event: CdkDragDrop<string[]>, texture: Texture) {
    moveItemInArray(
      event.container.data,
      event.previousIndex,
      event.currentIndex,
    );
    if (texture.UniformName === 'u_texture') {
      const image = await TextureManager.loadImage(event.container.data[0]);
      texture.ImageData = image;
      texture.bindTexture();
    } else if (texture.UniformName === 'u_textures') {
      const images = await TextureManager.loadImages(event.container.data);
      texture.bind2DArrayTexture();
    }
  }

  private async addTexture(event: CdkDragDrop<string[]>, texture: Texture) {
    const path = event.item.data[1].src as string;
    texture.Paths.push(path);
    if (texture.UniformName === 'u_texture') {
      const image = await TextureManager.loadImage(path);
      texture.ImageData = image;
      texture.bindTexture();
    } else if (texture.UniformName === 'u_textures') {
      const images = await TextureManager.loadImages(texture.Paths);
      texture.bind2DArrayTexture();
    }
  }

  public async removeTexture(texture: Texture, path: string) {
    const paths = texture.Paths.filter((e) => e !== path);
    texture.Paths = paths;
    if (texture.UniformName === 'u_textures') {
      const images = await TextureManager.loadImages(paths);
      texture.bind2DArrayTexture();
    }
  }
}
