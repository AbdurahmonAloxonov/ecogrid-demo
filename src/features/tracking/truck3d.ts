import { MercatorCoordinate, type CustomLayerInterface, type CustomRenderMethodInput, type Map as MapLibre } from 'maplibre-gl'
import { AmbientLight, Camera, DirectionalLight, Group, Matrix4, Mesh, Scene, Texture, WebGLRenderer } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { TrackingSnapshot } from '../../lib/data/tracking'
import type { TrackingLayers } from './mapLayers'

const CLOSE_ZOOM = 16
const DETAILED_ZOOM = 17.25
const MAX_TRUCKS = 30

export class Truck3DLayer implements CustomLayerInterface {
  id = 'ecogrid-trucks-3d'
  type = 'custom' as const
  renderingMode = '3d' as const
  private renderer: WebGLRenderer | null = null
  private scene = new Scene()
  private camera = new Camera()
  private templates: Group[] = []
  private trucks: Group[] = []
  private snapshot: TrackingSnapshot | null = null
  private selectedId: string | null = null
  private filters: TrackingLayers | null = null
  private enabled = true
  error: string | null = null
  private ktx2: KTX2Loader | null = null
  private removed = false

  get ready() { return this.templates.length === 2 }

  constructor(private map: MapLibre) {
    this.scene.add(new AmbientLight(0xd6e5ff, 2.2))
    const sun = new DirectionalLight(0xffffff, 2.8)
    sun.position.set(-0.4, -0.8, 1.5)
    this.scene.add(sun)
  }

  onAdd(_map: MapLibre, gl: WebGLRenderingContext | WebGL2RenderingContext) {
    this.renderer = new WebGLRenderer({ canvas: this.map.getCanvas(), context: gl, antialias: false })
    this.renderer.autoClear = false
    const loader = new GLTFLoader()
    this.ktx2 = new KTX2Loader().setTranscoderPath('/models/basis/').detectSupport(this.renderer)
    loader.setKTX2Loader(this.ktx2)
    loader.setMeshoptDecoder(MeshoptDecoder)
    Promise.all(['/models/garbage-truck-lod2.glb', '/models/garbage-truck-lod1.glb'].map((url) => loader.loadAsync(url)))
      .then((assets) => {
        if (this.removed) return
        this.templates = assets.map(({ scene }) => scene)
        // Clones retain shared geometry, textures and materials. At most 30 are drawn.
        this.trucks = Array.from({ length: MAX_TRUCKS }, (_, index) => {
          const truck = new Group()
          truck.add(this.templates[0]!.clone(true), this.templates[1]!.clone(true))
          truck.children[0]!.visible = true
          truck.children[1]!.visible = false
          truck.userData.slot = index
          this.scene.add(truck)
          return truck
        })
        this.map.triggerRepaint()
      })
      .catch((error) => { this.error = String(error); window.dispatchEvent(new CustomEvent('ecogrid-truck-model-error', { detail: this.error })) })
  }

  update(snapshot: TrackingSnapshot, selectedId: string | null, filters: TrackingLayers, enabled: boolean) {
    this.snapshot = snapshot
    this.selectedId = selectedId
    this.filters = filters
    this.enabled = enabled
    this.map.triggerRepaint()
  }

  render(_gl: WebGLRenderingContext | WebGL2RenderingContext, options: CustomRenderMethodInput) {
    if (!this.renderer || !this.snapshot || !this.filters || !this.enabled || this.map.getZoom() < CLOSE_ZOOM || !this.templates.length) {
      this.trucks.forEach((truck) => { truck.visible = false })
      return
    }
    const bounds = this.map.getBounds()
    const visible = this.snapshot.vehicles.filter((vehicle) => this.filters!.vehicles && this.filters!.statuses.includes(vehicle.status) && bounds.contains(vehicle.position))
    visible.sort((a, b) => Number(b.id === this.selectedId) - Number(a.id === this.selectedId))
    const detailed = this.map.getZoom() >= DETAILED_ZOOM
    this.trucks.forEach((truck, index) => {
      const vehicle = visible[index]
      truck.visible = !!vehicle
      if (!vehicle) return
      const geo = MercatorCoordinate.fromLngLat(vehicle.position, 0)
      const scale = geo.meterInMercatorCoordinateUnits()
      truck.position.set(geo.x, geo.y, geo.z)
      truck.rotation.set(0, 0, Math.PI - vehicle.bearing * Math.PI / 180)
      truck.scale.setScalar(scale)
      // The GLB is Y up and its cab faces -Z. Reorient it into map coordinates.
      truck.children.forEach((model, lod) => {
        model.rotation.x = Math.PI / 2
        model.visible = lod === (detailed && vehicle.id === this.selectedId ? 1 : 0)
      })
    })
    this.camera.projectionMatrix = new Matrix4().fromArray(options.defaultProjectionData.mainMatrix)
    this.renderer.resetState()
    this.renderer.render(this.scene, this.camera)
    this.renderer.resetState()
  }

  onRemove() {
    this.removed = true
    this.trucks.forEach((truck) => this.scene.remove(truck))
    this.trucks = []
    this.templates.forEach((template) => template.traverse((object) => {
      if (!(object instanceof Mesh)) return
      object.geometry.dispose()
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        Object.values(material).forEach((value) => { if (value instanceof Texture) value.dispose() })
        material.dispose()
      }
    }))
    this.templates = []
    this.renderer?.dispose()
    this.ktx2?.dispose()
    this.ktx2 = null
    this.renderer = null
  }
}

export const TRUCK_3D_ZOOM = CLOSE_ZOOM
