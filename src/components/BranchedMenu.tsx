import { isValidElement, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'

export interface BranchedMenuChild {
  value: string
  label: string
  note?: string
  icon?: ReactNode | IconSvgElement
}

export interface BranchedMenuItem {
  label: string
  value?: string
  children?: BranchedMenuChild[]
  icon?: ReactNode | IconSvgElement
}

interface BranchedMenuProps {
  items: BranchedMenuItem[]
  defaultOpen?: number | number[]
  defaultActive?: string
  onSelect?: (value: string, item: BranchedMenuChild | BranchedMenuItem) => void
  color?: string
  accentColor?: string
  lineColor?: string
  rowHeight?: number
  indent?: number
  trunk?: number
  radius?: number
  lineWidth?: number
  drawDuration?: number
  foldDuration?: number
  className?: string
}

const PAD = 5
const MARK = 18
const toSet = (open: number | number[]) => new Set(Array.isArray(open) ? open : open >= 0 ? [open] : [])
const renderIcon = (icon: ReactNode | IconSvgElement) => isValidElement(icon)
  ? icon
  : <HugeiconsIcon icon={icon as IconSvgElement} size={18} strokeWidth={1.7} />

export default function BranchedMenu({
  items,
  defaultOpen = 0,
  defaultActive = '',
  onSelect,
  color = '#EEF5F0',
  accentColor = '#70D17A',
  lineColor = '#29493D',
  rowHeight = 52,
  indent = 54,
  trunk = 15,
  radius = 11,
  lineWidth = 1.5,
  drawDuration = 420,
  foldDuration = 320,
  className = '',
}: BranchedMenuProps) {
  const [open, setOpen] = useState<Set<number>>(() => toSet(defaultOpen))
  const [active, setActive] = useState(() => defaultActive || items.find((_, i) => toSet(defaultOpen).has(i))?.children?.[0]?.value || '')
  const navRef = useRef<HTMLElement>(null)
  const heads = useRef<(HTMLButtonElement | null)[]>([])
  const markerRef = useRef<HTMLSpanElement>(null)

  const activeSection = items.findIndex(item => item.children?.some(child => child.value === active))
  const markerShown = activeSection >= 0 && open.has(activeSection)

  useLayoutEffect(() => {
    const marker = markerRef.current
    const head = heads.current[activeSection]
    if (!marker) return
    if (markerShown && head) marker.style.top = `${head.offsetTop + (head.offsetHeight - MARK) / 2}px`
    marker.toggleAttribute('data-on', Boolean(markerShown && head))
  }, [activeSection, markerShown, items])

  const select = (value: string, item: BranchedMenuChild | BranchedMenuItem) => {
    setActive(value)
    onSelect?.(value, item)
  }
  const toggle = (index: number) => setOpen(previous => {
    const next = new Set(previous)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    return next
  })

  const curve = Math.min(radius, rowHeight / 2 - 2)
  const endX = indent - 10
  const rowY = (index: number) => PAD + index * rowHeight + rowHeight / 2
  const branch = (index: number) => `M ${trunk} ${rowY(index) - curve} A ${curve} ${curve} 0 0 0 ${trunk + curve} ${rowY(index)} H ${endX}`
  const reach = (index: number) => `M ${trunk} 0 V ${rowY(index) - curve} A ${curve} ${curve} 0 0 0 ${trunk + curve} ${rowY(index)} H ${endX}`
  const length = (index: number) => rowY(index) - curve + (Math.PI * curve) / 2 + (endX - trunk - curve)

  return (
    <nav
      ref={navRef}
      className={`branch-menu ${className}`}
      aria-label="Sitemap navigation"
      style={{
        '--bm-color': color,
        '--bm-accent': accentColor,
        '--bm-line': lineColor,
        '--bm-row': `${rowHeight}px`,
        '--bm-indent': `${indent}px`,
        '--bm-fold': `${foldDuration}ms`,
        '--bm-draw': `${drawDuration}ms`,
        '--bm-line-width': lineWidth,
      } as CSSProperties}
    >
      <span ref={markerRef} className="branch-marker" aria-hidden="true" />
      {items.map((item, index) => {
        const children = item.children
        const isOpen = children ? open.has(index) : false
        const leafValue = item.value || item.label
        const bodyHeight = children ? PAD * 2 + children.length * rowHeight : 0
        return (
          <section className="branch-section" data-open={isOpen ? '' : undefined} key={leafValue}>
            <button
              ref={element => { heads.current[index] = element }}
              type="button"
              className="branch-heading"
              aria-expanded={children ? isOpen : undefined}
              onClick={() => children ? toggle(index) : select(leafValue, item)}
            >
              <span className="branch-heading-icon" aria-hidden="true">{item.icon && renderIcon(item.icon)}</span>
              <span className="branch-heading-number">{String(index + 1).padStart(2, '0')}</span><strong>{item.label}</strong>
              {children && <i aria-hidden="true">{isOpen ? '−' : '+'}</i>}
            </button>
            {children && (
              <div className="branch-fold"><div className="branch-fold-inner">
                <div className="branch-body" style={{ height: bodyHeight }}>
                  <svg className="branch-lines" width={indent} height={bodyHeight} aria-hidden="true">
                    <path d={`M ${trunk} 0 V ${rowY(children.length - 1) - curve}`} />
                    {children.map((child, childIndex) => <path key={`base-${child.value}`} d={branch(childIndex)} />)}
                    {children.map((child, childIndex) => (
                      <path
                        className="branch-active-line"
                        key={`active-${child.value}`}
                        d={reach(childIndex)}
                        style={{ strokeDasharray: length(childIndex), strokeDashoffset: child.value === active ? 0 : length(childIndex) }}
                      />
                    ))}
                  </svg>
                  {children.map(child => (
                    <button
                      type="button"
                      className="branch-item"
                      data-active={child.value === active ? '' : undefined}
                      aria-current={child.value === active ? 'page' : undefined}
                      tabIndex={isOpen ? 0 : -1}
                      key={child.value}
                      onClick={() => select(child.value, child)}
                    >
                      {child.icon && <span className="branch-icon" aria-hidden="true">{renderIcon(child.icon)}</span>}
                      <span className="branch-copy"><strong>{child.label}</strong>{child.note && <small>{child.note}</small>}</span>
                      <span className="branch-arrow" aria-hidden="true">↗</span>
                    </button>
                  ))}
                </div>
              </div></div>
            )}
          </section>
        )
      })}
    </nav>
  )
}
