// 形状素材库，以 SVG 字符串形式提供，分为「基础」「节日」「其它」三类。
export interface ShapeItem {
  id: string
  name: string
  svg: string
}

export interface ShapeCategory {
  key: string
  label: string
  items: ShapeItem[]
}

const c = '#ef4444'

export const shapeCategories: ShapeCategory[] = [
  {
    key: 'basic',
    label: '基础',
    items: [
      { id: 'rect', name: '矩形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="20" width="80" height="60" fill="${c}"/></svg>` },
      { id: 'circle', name: '圆形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="40" fill="${c}"/></svg>` },
      { id: 'triangle', name: '三角形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,12 90,88 10,88" fill="${c}"/></svg>` },
      { id: 'star', name: '五角星', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,5 61,38 96,38 68,59 79,92 50,72 21,92 32,59 4,38 39,38" fill="${c}"/></svg>` },
      { id: 'heart', name: '心形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 88 C10 60 10 25 32 22 C42 21 50 30 50 36 C50 30 58 21 68 22 C90 25 90 60 50 88 Z" fill="${c}"/></svg>` },
      { id: 'pentagon', name: '五边形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,8 92,40 76,90 24,90 8,40" fill="${c}"/></svg>` },
      { id: 'hexagon', name: '六边形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="25,10 75,10 95,50 75,90 25,90 5,50" fill="${c}"/></svg>` },
      { id: 'line', name: '直线', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="46" width="88" height="8" rx="4" fill="${c}"/></svg>` },
      { id: 'rounded', name: '圆角矩形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="22" width="80" height="56" rx="14" fill="${c}"/></svg>` },
      { id: 'diamond', name: '菱形', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,8 92,50 50,92 8,50" fill="${c}"/></svg>` },
    ],
  },
  {
    key: 'festival',
    label: '节日',
    items: [
      { id: 'lantern', name: '灯笼', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="46" y="4" width="8" height="12" fill="#b45309"/><ellipse cx="50" cy="52" rx="34" ry="30" fill="${c}"/><rect x="30" y="20" width="40" height="8" rx="3" fill="#f59e0b"/><rect x="30" y="76" width="40" height="8" rx="3" fill="#f59e0b"/><line x1="50" y1="84" x2="50" y2="96" stroke="#f59e0b" stroke-width="3"/></svg>` },
      { id: 'firework', name: '烟花', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g stroke="${c}" stroke-width="4" stroke-linecap="round"><line x1="50" y1="50" x2="50" y2="12"/><line x1="50" y1="50" x2="88" y2="50"/><line x1="50" y1="50" x2="50" y2="88"/><line x1="50" y1="50" x2="12" y2="50"/><line x1="50" y1="50" x2="77" y2="23"/><line x1="50" y1="50" x2="23" y2="23"/><line x1="50" y1="50" x2="77" y2="77"/><line x1="50" y1="50" x2="23" y2="77"/></g></svg>` },
      { id: 'gift', name: '礼物', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="40" width="64" height="48" fill="${c}"/><rect x="14" y="30" width="72" height="14" fill="#f59e0b"/><rect x="44" y="30" width="12" height="58" fill="#fbbf24"/></svg>` },
      { id: 'bell', name: '铃铛', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 16 C32 16 28 36 28 56 L20 72 L80 72 L72 56 C72 36 68 16 50 16 Z" fill="#f59e0b"/><circle cx="50" cy="82" r="7" fill="#f59e0b"/></svg>` },
      { id: 'flag', name: '旗帜', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="22" y="10" width="5" height="80" fill="#78350f"/><path d="M27 14 L86 22 L27 44 Z" fill="${c}"/></svg>` },
      { id: 'cloud', name: '祥云', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M25 65 a16 16 0 0 1 4-31 a20 20 0 0 1 38-4 a15 15 0 0 1 7 35 Z" fill="${c}"/></svg>` },
    ],
  },
  {
    key: 'other',
    label: '其它',
    items: [
      { id: 'arrow', name: '箭头', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="10,40 60,40 60,25 90,50 60,75 60,60 10,60" fill="${c}"/></svg>` },
      { id: 'speech', name: '对话框', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M12 18 H88 V70 H40 L24 86 V70 H12 Z" fill="${c}"/></svg>` },
      { id: 'badge', name: '徽章', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="42" r="30" fill="${c}"/><polygon points="38,66 50,90 62,66" fill="#b91c1c"/></svg>` },
      { id: 'cross', name: '十字', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="40" y="12" width="20" height="76" fill="${c}"/><rect x="12" y="40" width="76" height="20" fill="${c}"/></svg>` },
      { id: 'ring', name: '圆环', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="36" fill="none" stroke="${c}" stroke-width="14"/></svg>` },
      { id: 'plus', name: '加号', svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="44" y="18" width="12" height="64" rx="6" fill="${c}"/><rect x="18" y="44" width="64" height="12" rx="6" fill="${c}"/></svg>` },
    ],
  },
]
