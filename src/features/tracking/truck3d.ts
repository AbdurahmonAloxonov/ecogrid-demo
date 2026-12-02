import { MercatorCoordinate, type CustomLayerInterface, type CustomRenderMethodInput, type Map as MapLibre } from 'maplibre-gl'
import { ACESFilmicToneMapping, AmbientLight, Box3, Camera, CanvasTexture, DirectionalLight, Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, SRGBColorSpace, Texture, Vector3, WebGLRenderer } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { TrackingSnapshot } from '../../lib/data/tracking'
import { threeDimensionalVehicleIds, TRUCK_3D_ZOOM, type TrackingLayers } from './mapLayers'

const MODEL_URL = '/models/rear-loader-truck.glb'
const MAX_DETAILED_TRUCKS = 1

function contactShadow(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(64, 64, 12, 64, 64, 62)
  gradient.addColorStop(0, 'rgba(0, 0, 0, .55)')
  gradient.addColorStop(.56, 'rgba(0, 0, 0, .26)')
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

export class Truck3DLayer implements CustomLayerInterface {
  id = 'ecogrid-trucks-3d'
  type = 'custom' as const
  renderingMode = '3d' as const
  private renderer: WebGLRenderer | null = null
  private scene = new Scene()
  private camera = new Camera()
  private template: Group | null = null
  private trucks: Group[] = []
  private shadowGeometry: PlaneGeometry | null = null
  private shadowMaterial: MeshBasicMaterial | null = null
  private environment: Texture | null = null
  private snapshot: TrackingSnapshot | null = null
  private selectedId: string | null = null
  private filters: TrackingLayers | null = null
  private enabled = true
  private removed = false
  private loading = false
  error: string | null = null

  get ready() { return this.template !== null }

  constructor(private map: MapLibre) {
    this.scene.add(new AmbientLight(0xc5d6e7, 1.65))
    const sun = new DirectionalLight(0xfff3e4, 2.35)
    sun.position.set(-.55, -.75, 1.8)
    this.scene.add(sun)
    const sky = new DirectionalLight(0x9fcaed, 1.15)
    sky.position.set(.8, .35, 1.1)
    this.scene.add(sky)
  }

  onAdd(_map: MapLibre, gl: WebGLRenderingContext | WebGL2RenderingContext) {
    this.renderer = new WebGLRenderer({ canvas: this.map.getCanvas(), context: gl, antialias: false })
    this.renderer.autoClear = false
    this.renderer.outputColorSpace = SRGBColorSpace
    this.renderer.toneMapping = ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.25
    const pmrem = new PMREMGenerator(this.renderer)
    const room = new RoomEnvironment()
    this.environment = pmrem.fromScene(room, .04).texture
    this.scene.environment = this.environment
    this.scene.environmentIntensity = .85
    room.dispose()
    pmrem.dispose()
  }

  private loadModel() {
    this.loading = true
    new GLTFLoader().loadAsync(MODEL_URL)
      .then(({ scene }) => {
        if (this.removed) return
        // The licensed model is Y-up, faces +Z, and measures 9.14 m long.
        // Center its horizontal footprint and put its lowest geometry on the road.
        const bounds = new Box3().setFromObject(scene)
        const center = bounds.getCenter(new Vector3())
        scene.position.set(-center.x, -bounds.min.y, -center.z)
        const template = new Group()
        template.rotation.x = Math.PI / 2
        template.add(scene)
        this.template = template
        this.shadowGeometry = new PlaneGeometry(3.8, 10.4)
        this.shadowMaterial = new MeshBasicMaterial({ map: contactShadow(), transparent: true, depthWrite: false, opacity: .72, polygonOffset: true, polygonOffsetFactor: -1 })
        this.trucks = Array.from({ length: MAX_DETAILED_TRUCKS }, () => {
          const truck = new Group()
          const shadow = new Mesh(this.shadowGeometry!, this.shadowMaterial!)
          shadow.position.z = .035
          truck.add(shadow, template.clone(true))
          this.scene.add(truck)
          return truck
        })
        this.map.triggerRepaint()
      })
      .catch((error) => { if (!this.removed) { this.error = String(error); window.dispatchEvent(new CustomEvent('ecogrid-truck-model-error', { detail: this.error })) } })
  }

  update(snapshot: TrackingSnapshot, selectedId: string | null, filters: TrackingLayers, enabled: boolean) {
    this.snapshot = snapshot
    this.selectedId = selectedId
    this.filters = filters
    this.enabled = enabled
    this.map.triggerRepaint()
  }

  render(_gl: WebGLRenderingContext | WebGL2RenderingContext, options: CustomRenderMethodInput) {
    if (this.enabled && this.map.getZoom() >= TRUCK_3D_ZOOM && !this.template && !this.loading) this.loadModel()
    if (!this.renderer || !this.snapshot || !this.filters || !this.enabled || this.map.getZoom() < TRUCK_3D_ZOOM || !this.template) {
      this.trucks.forEach((truck) => { truck.visible = false })
      return
    }
    const ids = threeDimensionalVehicleIds(this.map, this.snapshot, this.selectedId, this.filters)
    const origin = MercatorCoordinate.fromLngLat(this.map.getCenter(), 0)
    this.trucks.forEach((truck, index) => {
      const vehicle = this.snapshot!.vehicles.find((item) => item.id === ids[index])
      truck.visible = !!vehicle
      if (!vehicle) return
      const coordinate = MercatorCoordinate.fromLngLat(vehicle.position, 0)
      const scale = coordinate.meterInMercatorCoordinateUnits()
      truck.position.set(coordinate.x - origin.x, coordinate.y - origin.y, coordinate.z)
      // +Z in the GLB becomes geographic north after the Y-up conversion.
      // Telemetry bearing is clockwise from north; map Y grows southward.
      truck.rotation.set(0, 0, vehicle.bearing * Math.PI / 180)
      truck.scale.setScalar(scale)
    })
    // Keep meter-scale geometry close to zero in the GPU's float32 coordinates.
    // Without a camera-relative origin the model breaks apart above zoom 20.
    this.camera.projectionMatrix = new Matrix4().fromArray(options.defaultProjectionData.mainMatrix)
      .multiply(new Matrix4().makeTranslation(origin.x, origin.y, 0))
    this.renderer.resetState()
    this.renderer.render(this.scene, this.camera)
    this.renderer.resetState()
  }

  onRemove() {
    this.removed = true
    this.trucks.forEach((truck) => this.scene.remove(truck))
    this.trucks = []
    this.template?.traverse((object) => {
      if (!(object instanceof Mesh)) return
      object.geometry.dispose()
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        Object.values(material).forEach((value) => { if (value instanceof Texture) value.dispose() })
        material.dispose()
      }
    })
    this.template = null
    this.shadowGeometry?.dispose()
    this.shadowMaterial?.map?.dispose()
    this.shadowMaterial?.dispose()
    this.environment?.dispose()
    this.environment = null
    this.renderer?.dispose()
    this.renderer = null
  }
}
