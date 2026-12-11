'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { stepSpring, type Spring } from './engine'
import { GlassLayer, type GlassOptics } from './glass-layer'
import { CRYSTAL_PILL_OPTICS, CRYSTAL_TRACK_OPTICS } from './presets'

export type GlassSegmentedOption<T extends string> = {
  value: T
  label: ReactNode
  icon?: ReactNode
  'aria-label'?: string
}

export type GlassSegmentedControlProps<T extends string> = {
  options: readonly GlassSegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  ariaLabel: string
  /** CSS selector of ancestor backdrop sampled for refraction (e.g. '.scene'). */
  backdrop?: string
  /** CSS selector of sibling glass/controls excluded from sampling (e.g. '.scene-controls'). */
  except?: string
  /** Repaint backdrop continuously when underlying photography fades/scrolls/animates. */
  live?: boolean
  trackOptics?: GlassOptics
  pillOptics?: GlassOptics
  className?: string
  style?: CSSProperties
}

const GLIDE_SPRING = { omega: 15, zeta: 0.68 }

/**
 * Permanently crystal-clear liquid glass segmented control.
 *
 * Unlike GlassLens (which collapses back onto a flat CSS [data-glass-highlight] when settled),
 * BOTH the outer capsule and the active sliding pill remain genuine refracting WebGL2 glass at rest
 * and glide between options via a real damped spring with velocity-coupled liquid droplet stretch.
 */
export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  backdrop,
  except,
  live = true,
  trackOptics = CRYSTAL_TRACK_OPTICS,
  pillOptics = CRYSTAL_PILL_OPTICS,
  className = '',
  style,
}: GlassSegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  const posSpring = useRef<Spring>({ x: 0, v: 0 })
  const widthSpring = useRef<Spring>({ x: 0, v: 0 })
  const targetRef = useRef({ x: 0, width: 0 })
  const initializedRef = useRef(false)
  const rafRef = useRef(0)
  const prevValueRef = useRef(value)
  const [pulseCount, setPulseCount] = useState(0)

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )

  const applyThumb = (x: number, width: number, velocity: number) => {
    const thumb = thumbRef.current
    if (!thumb || width <= 0) return
    const stretch = Math.min(0.14, Math.abs(velocity) / 2800)
    const sx = 1 + stretch
    const sy = 1 + stretch * 0.8
    thumb.style.width = `${width.toFixed(2)}px`
    thumb.style.transform =
      stretch > 0.002
        ? `translate3d(${x.toFixed(2)}px, 0, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
        : `translate3d(${x.toFixed(2)}px, 0, 0)`
    thumb.dispatchEvent(new Event('glass-measure'))
  }

  const measureSelected = () => {
    const activeBtn = buttonRefs.current[selectedIndex]
    if (!activeBtn) return false
    const nextX = activeBtn.offsetLeft
    const nextWidth = activeBtn.offsetWidth
    if (nextWidth <= 0) return false
    targetRef.current = { x: nextX, width: nextWidth }
    return true
  }

  useLayoutEffect(() => {
    if (!measureSelected()) return
    const { x, width } = targetRef.current
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (!initializedRef.current || reduced) {
      initializedRef.current = true
      posSpring.current = { x, v: 0 }
      widthSpring.current = { x: width, v: 0 }
      applyThumb(x, width, 0)
      return
    }

    if (prevValueRef.current !== value) {
      prevValueRef.current = value
      setPulseCount((count) => count + 1)
    }

    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 1 / 240), 1 / 30)
      last = now
      const movingX = stepSpring(posSpring.current, targetRef.current.x, GLIDE_SPRING, dt)
      const movingW = stepSpring(widthSpring.current, targetRef.current.width, GLIDE_SPRING, dt)
      applyThumb(posSpring.current.x, widthSpring.current.x, posSpring.current.v)
      if (movingX || movingW) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = 0
        posSpring.current = { x: targetRef.current.x, v: 0 }
        widthSpring.current = { x: targetRef.current.width, v: 0 }
        applyThumb(targetRef.current.x, targetRef.current.width, 0)
      }
    }

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(tick)
    }
  }, [selectedIndex, value, options.length])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const ro = new ResizeObserver(() => {
      if (!measureSelected()) return
      if (!rafRef.current) {
        posSpring.current = { x: targetRef.current.x, v: 0 }
        widthSpring.current = { x: targetRef.current.width, v: 0 }
        applyThumb(targetRef.current.x, targetRef.current.width, 0)
      }
    })
    ro.observe(container)
    return () => {
      ro.disconnect()
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [selectedIndex])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next = -1
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (selectedIndex + 1) % options.length
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (selectedIndex - 1 + options.length) % options.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = options.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    const targetOption = options[next]
    if (!targetOption) return
    onChange(targetOption.value)
    buttonRefs.current[next]?.focus()
  }

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={ariaLabel}
      data-glass-host=""
      onKeyDown={handleKeyDown}
      className={className}
      style={{
        position: 'relative',
        isolation: 'isolate',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        padding: 4,
        borderRadius: 999,
        background: 'rgba(18, 28, 22, 0.56)',
        boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.24)',
        ...style,
      }}
    >
      <GlassLayer
        material="clear"
        backdrop={backdrop}
        except={except}
        live={live}
        tint={0.14}
        blur={1.2}
        swell={false}
        optics={trackOptics}
      />

      {/* Crystal-clear refracting active pill that remains transparent glass at rest and during glide */}
      <div
        ref={thumbRef}
        aria-hidden
        data-glass-host=""
        data-glass-skip=""
        style={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: 0,
          borderRadius: 999,
          pointerEvents: 'none',
          zIndex: 1,
          background: 'rgba(255, 255, 255, 0.14)',
          boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.45)',
          transformOrigin: 'center center',
        }}
      >
        <GlassLayer
          material="clear"
          backdrop={backdrop}
          except={except}
          live={live}
          tint={0.08}
          blur={0}
          swell={false}
          pulse={pulseCount}
          pulseHold={0.22}
          optics={pillOptics}
        />
      </div>

      {options.map((option, index) => {
        const selected = index === selectedIndex
        return (
          <button
            key={option.value}
            ref={(node) => {
              buttonRefs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option['aria-label']}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              height: 40,
              minWidth: 64,
              paddingInline: 14,
              border: 0,
              background: 'transparent',
              borderRadius: 999,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: selected ? 650 : 560,
              letterSpacing: '-0.01em',
              color: selected ? '#ffffff' : 'rgba(255, 255, 255, 0.74)',
              textShadow: '0 1px 8px rgba(0, 0, 0, 0.48)',
              transition: 'color 180ms ease',
              userSelect: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default GlassSegmentedControl
