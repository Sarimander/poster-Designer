import { reactive } from 'vue'
import {
  Canvas,
  Textbox,
  FabricImage,
  Shadow,
  Group,
  ActiveSelection,
  loadSVGFromString,
  util,
  Point,
  FabricObject,
} from 'fabric'

export type ElementType = 'text' | 'shape' | 'image'
export type SelectionType = 'none' | ElementType | 'multiple'

let uid = 0
const nextId = () => `el_${Date.now()}_${uid++}`

// 序列化时需要额外保留的自定义属性
const EXTRA_PROPS = ['id', 'elementType', 'selectable', 'name']

export interface EditorState {
  zoom: number
  designWidth: number
  designHeight: number
  lockRatio: boolean
  bgMode: 'color' | 'image'
  bgColor: string
  bgImage: string
  selectionType: SelectionType
  canUndo: boolean
  canRedo: boolean
  // 每次发生持久化变更时自增，供自动保存监听
  version: number
  // 当前选中元素的属性快照（供右侧面板双向绑定）
  sel: Record<string, any>
}

export class PosterEditor {
  canvas!: Canvas
  state: EditorState = reactive({
    zoom: 1,
    designWidth: 600,
    designHeight: 800,
    lockRatio: false,
    bgMode: 'color',
    bgColor: '#ffffff',
    bgImage: '',
    selectionType: 'none',
    canUndo: false,
    canRedo: false,
    version: 0,
    sel: {},
  })

  private undoStack: string[] = []
  private redoStack: string[] = []
  private isRestoring = false
  private skipHistory = false
  // 智能对齐辅助线（画布坐标系）
  private guides: { x: number[]; y: number[] } = { x: [], y: [] }

  init(el: HTMLCanvasElement) {
    this.canvas = new Canvas(el, {
      width: this.state.designWidth,
      height: this.state.designHeight,
      backgroundColor: this.state.bgColor,
      preserveObjectStacking: true,
      selection: true,
    })
    this.applyZoom()
    this.bindEvents()
    this.setupGuides()
    this.pushHistory()
  }

  dispose() {
    this.canvas?.dispose()
    this.undoStack = []
    this.redoStack = []
  }

  // ---------- 事件绑定 ----------
  private bindEvents() {
    const c = this.canvas
    c.on('selection:created', () => this.syncSelection())
    c.on('selection:updated', () => this.syncSelection())
    c.on('selection:cleared', () => this.syncSelection())
    c.on('object:modified', () => {
      this.syncSelection()
      this.pushHistory()
    })
  }

  // ---------- 选中同步 ----------
  syncSelection() {
    const active = this.canvas.getActiveObjects()
    if (active.length === 0) {
      this.state.selectionType = 'none'
      return
    }
    if (active.length > 1) {
      this.state.selectionType = 'multiple'
      return
    }
    const obj = active[0] as any
    const type = (obj.elementType as ElementType) || 'shape'
    this.state.selectionType = type
    const sh: Shadow | null = obj.shadow || null
    // 原地更新 sel，保持引用稳定，确保子面板响应式生效
    Object.assign(this.state.sel, {
      type,
      fill: obj.fill,
      opacity: obj.opacity ?? 1,
      text: obj.text,
      fontFamily: obj.fontFamily,
      fontSize: obj.fontSize,
      fontWeight: obj.fontWeight,
      fontStyle: obj.fontStyle,
      underline: obj.underline,
      linethrough: obj.linethrough,
      textAlign: obj.textAlign,
      charSpacing: obj.charSpacing ?? 0,
      lineHeight: obj.lineHeight ?? 1.16,
      stroke: obj.stroke || '#000000',
      strokeWidth: obj.strokeWidth || 0,
      strokeEnabled: !!(obj.stroke && obj.strokeWidth),
      shadowEnabled: !!sh,
      shadowColor: sh?.color || '#000000',
      shadowBlur: sh?.blur ?? 8,
      shadowOffsetX: sh?.offsetX ?? 4,
      shadowOffsetY: sh?.offsetY ?? 4,
      angle: Math.round(obj.angle || 0),
    })
  }

  private activeObject(): any {
    return this.canvas.getActiveObject()
  }

  // 设置当前选中元素的某个属性
  set(key: string, value: any) {
    const obj = this.activeObject()
    if (!obj) return
    obj.set(key, value)
    this.state.sel[key] = value
    this.canvas.requestRenderAll()
  }

  setShadow(partial: Partial<{ enabled: boolean; color: string; blur: number; offsetX: number; offsetY: number }>) {
    const obj = this.activeObject()
    if (!obj) return
    const s = this.state.sel
    Object.assign(s, partial)
    if (s.shadowEnabled) {
      obj.set(
        'shadow',
        new Shadow({
          color: s.shadowColor,
          blur: s.shadowBlur,
          offsetX: s.shadowOffsetX,
          offsetY: s.shadowOffsetY,
        }),
      )
    } else {
      obj.set('shadow', null)
    }
    this.canvas.requestRenderAll()
  }

  setStroke(partial: Partial<{ enabled: boolean; color: string; width: number }>) {
    const obj = this.activeObject()
    if (!obj) return
    const s = this.state.sel
    if (partial.enabled !== undefined) s.strokeEnabled = partial.enabled
    if (partial.color !== undefined) s.stroke = partial.color
    if (partial.width !== undefined) s.strokeWidth = partial.width
    if (s.strokeEnabled) {
      obj.set('stroke', s.stroke)
      obj.set('strokeWidth', s.strokeWidth || 1)
    } else {
      obj.set('strokeWidth', 0)
    }
    this.canvas.requestRenderAll()
  }

  commit() {
    this.pushHistory()
  }

  // ---------- 添加元素 ----------
  addText() {
    const t = new Textbox('双击编辑文字', {
      left: this.state.designWidth / 2,
      top: this.state.designHeight / 2,
      originX: 'center',
      originY: 'center',
      width: 240,
      fontSize: 32,
      fill: '#111111',
      fontFamily: 'sans-serif',
      textAlign: 'center',
    })
    this.tag(t, 'text')
    this.add(t)
  }

  async addShape(svg: string) {
    const { objects, options } = await loadSVGFromString(svg)
    const valid = objects.filter((o): o is FabricObject => !!o)
    const group = util.groupSVGElements(valid as any, options) as FabricObject
    group.scaleToWidth(140)
    group.set({
      left: this.state.designWidth / 2,
      top: this.state.designHeight / 2,
      originX: 'center',
      originY: 'center',
    })
    this.tag(group, 'shape')
    this.add(group)
  }

  async addImage(url: string) {
    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' })
    const maxW = this.state.designWidth * 0.6
    if (img.width && img.width > maxW) img.scaleToWidth(maxW)
    img.set({
      left: this.state.designWidth / 2,
      top: this.state.designHeight / 2,
      originX: 'center',
      originY: 'center',
    })
    this.tag(img, 'image')
    this.add(img)
  }

  async replaceActiveImage(url: string) {
    const obj = this.activeObject()
    if (!obj || obj.elementType !== 'image') return
    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' })
    img.set({
      left: obj.left,
      top: obj.top,
      originX: obj.originX,
      originY: obj.originY,
      angle: obj.angle,
      scaleX: (obj.width! * obj.scaleX!) / img.width!,
      scaleY: (obj.height! * obj.scaleY!) / img.height!,
    })
    this.tag(img, 'image')
    this.canvas.remove(obj)
    this.add(img)
  }

  private tag(obj: FabricObject, type: ElementType) {
    ;(obj as any).id = nextId()
    ;(obj as any).elementType = type
  }

  private add(obj: FabricObject) {
    this.canvas.add(obj)
    this.canvas.setActiveObject(obj)
    this.canvas.requestRenderAll()
    this.syncSelection()
    this.pushHistory()
  }

  deleteActive() {
    const objs = this.canvas.getActiveObjects()
    if (!objs.length) return
    objs.forEach((o) => this.canvas.remove(o))
    this.canvas.discardActiveObject()
    this.canvas.requestRenderAll()
    this.syncSelection()
    this.pushHistory()
  }

  // ---------- 图层 ----------
  layer(action: 'up' | 'down' | 'top' | 'bottom') {
    const obj = this.activeObject()
    if (!obj) return
    if (action === 'up') this.canvas.bringObjectForward(obj)
    if (action === 'down') this.canvas.sendObjectBackwards(obj)
    if (action === 'top') this.canvas.bringObjectToFront(obj)
    if (action === 'bottom') this.canvas.sendObjectToBack(obj)
    this.canvas.requestRenderAll()
    this.pushHistory()
  }

  // ---------- 排版对齐 ----------
  align(action: 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom') {
    const obj = this.activeObject()
    if (!obj) return
    const w = this.state.designWidth
    const h = this.state.designHeight
    const b = obj.getBoundingRect()
    switch (action) {
      case 'left':
        obj.set('left', obj.left! - b.left)
        break
      case 'center-h':
        obj.set('left', obj.left! + (w - b.width) / 2 - b.left)
        break
      case 'right':
        obj.set('left', obj.left! + (w - b.width - b.left))
        break
      case 'top':
        obj.set('top', obj.top! - b.top)
        break
      case 'center-v':
        obj.set('top', obj.top! + (h - b.height) / 2 - b.top)
        break
      case 'bottom':
        obj.set('top', obj.top! + (h - b.height - b.top))
        break
    }
    obj.setCoords()
    this.canvas.requestRenderAll()
    this.pushHistory()
  }

  // ---------- 缩放显示 ----------
  setZoom(zoom: number) {
    this.state.zoom = Math.min(3, Math.max(0.1, zoom))
    this.applyZoom()
  }

  private applyZoom() {
    const z = this.state.zoom
    this.canvas.setDimensions({
      width: this.state.designWidth * z,
      height: this.state.designHeight * z,
    })
    this.canvas.setZoom(z)
    this.canvas.requestRenderAll()
  }

  // ---------- 画布尺寸 ----------
  setCanvasSize(width: number, height: number) {
    this.state.designWidth = Math.max(50, Math.round(width))
    this.state.designHeight = Math.max(50, Math.round(height))
    this.applyZoom()
    this.pushHistory()
  }

  // ---------- 背景 ----------
  setBgColor(color: string) {
    this.state.bgMode = 'color'
    this.state.bgColor = color
    this.state.bgImage = ''
    this.canvas.backgroundImage = undefined
    this.canvas.backgroundColor = color
    this.canvas.requestRenderAll()
    this.pushHistory()
  }

  async setBgImage(url: string) {
    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' })
    img.set({
      scaleX: this.state.designWidth / img.width!,
      scaleY: this.state.designHeight / img.height!,
    })
    this.state.bgMode = 'image'
    this.state.bgImage = url
    this.canvas.backgroundImage = img
    this.canvas.requestRenderAll()
    this.pushHistory()
  }

  resetBackground() {
    this.setCanvasSize(600, 800)
    this.state.lockRatio = false
    this.setBgColor('#ffffff')
  }

  // ---------- 历史记录 ----------
  private serialize(): string {
    const json = this.canvas.toJSON()
    ;(json as any).__meta = {
      designWidth: this.state.designWidth,
      designHeight: this.state.designHeight,
      bgMode: this.state.bgMode,
      bgColor: this.state.bgColor,
      bgImage: this.state.bgImage,
    }
    return JSON.stringify(json)
  }

  toJSON(): string {
    return this.serialize()
  }

  private pushHistory() {
    if (this.isRestoring || this.skipHistory) return
    const snap = this.serialize()
    if (this.undoStack[this.undoStack.length - 1] === snap) return
    this.undoStack.push(snap)
    if (this.undoStack.length > 60) this.undoStack.shift()
    this.redoStack = []
    this.state.version++
    this.refreshHistoryFlags()
  }

  private refreshHistoryFlags() {
    this.state.canUndo = this.undoStack.length > 1
    this.state.canRedo = this.redoStack.length > 0
  }

  async undo() {
    if (this.undoStack.length <= 1) return
    const current = this.undoStack.pop()!
    this.redoStack.push(current)
    await this.restore(this.undoStack[this.undoStack.length - 1])
    this.state.version++
    this.refreshHistoryFlags()
  }

  async redo() {
    if (!this.redoStack.length) return
    const snap = this.redoStack.pop()!
    this.undoStack.push(snap)
    await this.restore(snap)
    this.state.version++
    this.refreshHistoryFlags()
  }

  private async restore(snap: string) {
    this.isRestoring = true
    const data = JSON.parse(snap)
    const meta = data.__meta || {}
    await this.canvas.loadFromJSON(data)
    if (meta.designWidth) {
      this.state.designWidth = meta.designWidth
      this.state.designHeight = meta.designHeight
      this.state.bgMode = meta.bgMode
      this.state.bgColor = meta.bgColor
      this.state.bgImage = meta.bgImage
    }
    this.applyZoom()
    this.canvas.requestRenderAll()
    this.syncSelection()
    this.isRestoring = false
  }

  // 从后端加载已保存的海报
  async loadFromData(snap: string) {
    if (!snap) return
    try {
      this.skipHistory = true
      await this.restore(snap)
      this.skipHistory = false
      this.undoStack = [this.serialize()]
      this.redoStack = []
      this.refreshHistoryFlags()
    } catch (e) {
      this.skipHistory = false
      console.error('加载海报失败', e)
    }
  }

  // ---------- 导出 ----------
  exportPNG(): string {
    const z = this.state.zoom
    this.canvas.discardActiveObject()
    this.canvas.setZoom(1)
    this.canvas.setDimensions({ width: this.state.designWidth, height: this.state.designHeight })
    this.canvas.requestRenderAll()
    const url = this.canvas.toDataURL({ format: 'png', multiplier: 2 })
    this.state.zoom = z
    this.applyZoom()
    return url
  }

  thumbnail(): string {
    try {
      const z = this.state.zoom
      this.canvas.setZoom(1)
      this.canvas.setDimensions({ width: this.state.designWidth, height: this.state.designHeight })
      const url = this.canvas.toDataURL({
        format: 'jpeg',
        quality: 0.5,
        multiplier: 200 / this.state.designWidth,
      })
      this.state.zoom = z
      this.applyZoom()
      return url
    } catch {
      return ''
    }
  }

  // ---------- 智能对齐辅助线 ----------
  private setupGuides() {
    const c = this.canvas
    const SNAP = 6

    c.on('object:moving', (e) => {
      const obj = e.target as FabricObject
      if (!obj) return
      this.guides = { x: [], y: [] }
      const W = this.state.designWidth
      const H = this.state.designHeight
      const b = obj.getBoundingRect()
      const objCx = b.left + b.width / 2
      const objCy = b.top + b.height / 2

      // 候选吸附线：画布中心、画布边缘 + 其它元素的中心与边缘
      const vLines: number[] = [W / 2, 0, W]
      const hLines: number[] = [H / 2, 0, H]
      c.getObjects().forEach((o) => {
        if (o === obj) return
        const ob = o.getBoundingRect()
        vLines.push(ob.left, ob.left + ob.width / 2, ob.left + ob.width)
        hLines.push(ob.top, ob.top + ob.height / 2, ob.top + ob.height)
      })

      // 垂直方向吸附（按对象中心）
      for (const x of vLines) {
        if (Math.abs(objCx - x) < SNAP) {
          obj.set('left', obj.left! + (x - objCx))
          this.guides.x.push(x)
          break
        }
      }
      for (const y of hLines) {
        if (Math.abs(objCy - y) < SNAP) {
          obj.set('top', obj.top! + (y - objCy))
          this.guides.y.push(y)
          break
        }
      }
    })

    c.on('object:modified', () => {
      this.guides = { x: [], y: [] }
      c.requestRenderAll()
    })
    c.on('mouse:up', () => {
      this.guides = { x: [], y: [] }
      c.requestRenderAll()
    })

    c.on('after:render', () => {
      const ctx = c.getContext()
      if (!this.guides.x.length && !this.guides.y.length) return
      const z = this.state.zoom
      ctx.save()
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      this.guides.x.forEach((x) => {
        ctx.beginPath()
        ctx.moveTo(x * z, 0)
        ctx.lineTo(x * z, this.state.designHeight * z)
        ctx.stroke()
      })
      this.guides.y.forEach((y) => {
        ctx.beginPath()
        ctx.moveTo(0, y * z)
        ctx.lineTo(this.state.designWidth * z, y * z)
        ctx.stroke()
      })
      ctx.restore()
    })
  }

  // 供右键菜单判断当前是否有选中
  hasSelection(): boolean {
    return this.canvas.getActiveObjects().length > 0
  }
}

let instance: PosterEditor | null = null
export function useEditor(): PosterEditor {
  if (!instance) instance = new PosterEditor()
  return instance
}
export function resetEditor() {
  instance?.dispose()
  instance = null
}

// 让 fabric 序列化时保留自定义属性
;(FabricObject.prototype as any).toObject = (function (toObject) {
  return function (this: any, propertiesToInclude: string[] = []) {
    return toObject.call(this, [...propertiesToInclude, ...EXTRA_PROPS])
  }
})(FabricObject.prototype.toObject)

// 避免未使用告警
void Group
void ActiveSelection
void Point
