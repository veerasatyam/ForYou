import { Component, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import World from './World'
import Overlay from './ui/Overlay'
import { REEL, CODE, SCENE_H } from './night/tod'
import { CodeEditor } from './night/CodeEditor'
import { ReelOverlay } from './night/Reel'
import { useValley } from './store'

// ?q=low | medium | high | ultra. Auto-tune for mobile and software WebGL renderers.
function detectQuality() {
  const param = new URLSearchParams(window.location.search).get('q')
  if (param) return param
  if (typeof window === 'undefined') return 'medium'
  if (window.innerWidth < 768) return 'medium'
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    const dbg = gl?.getExtension('WEBGL_debug_renderer_info')
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : ''
    if (/swiftshader|llvmpipe|software|angle.*basic/i.test(renderer)) return 'low'
  } catch { /* ignore */ }
  return 'high'
}
const quality = detectQuality()

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="fallback">
          <h1>For You</h1>
          <p>WebGL is required to bloom this interactive 3D garden. Please open in a modern browser with hardware acceleration enabled.</p>
          <a className="pill" href="./flower2.py">View original script ↗</a>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const mode = useValley((s) => s.mode)
  return (
    <div className="app-shell" data-theme={mode}>
      <ErrorBoundary>
        <div style={CODE ? { position: 'fixed', left: 0, top: 0, width: '100%', height: SCENE_H } : { position: 'fixed', inset: 0 }}>
          <Canvas
            frameloop={REEL ? 'never' : 'always'}
            shadows
            dpr={[1, quality === 'low' ? 1.25 : 1.75]}
            gl={{ preserveDrawingBuffer: REEL, antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
            camera={{ fov: CODE ? 48 : 55, near: 0.05, far: 2000, position: [2, 5, 16] }}
          >
            <Suspense fallback={null}>
              <World quality={quality} />
            </Suspense>
          </Canvas>
        </div>
      </ErrorBoundary>
      {CODE && <><style>{'html,body,#root{background:#000 !important}'}</style><CodeEditor /></>}
      {REEL ? <ReelOverlay /> : <Overlay />}
    </div>
  )
}
