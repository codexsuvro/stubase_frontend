import * as React from 'react'

/**
 * Minimal composable child renderer (equivalent of Radix's Slot without the
 * dependency). When used with `asChild`, the primitive merges its props/
 * classes onto the single child element instead of rendering a wrapper.
 */
export interface SlotProps {
  children?: React.ReactNode
  [key: string]: unknown
}

export const Slot = React.forwardRef<HTMLElement, SlotProps>(
  ({ children, ...props }, forwardedRef) => {
    if (!React.isValidElement(children)) {
      return <>{children}</>
    }

    // React 19 treats `ref` as a regular element prop, so it lives on `.props`.
    const child = children as React.ReactElement<{
      ref?: React.Ref<unknown>
      [key: string]: unknown
    }>
    const childRef = child.props.ref

    const setRef = (r: React.Ref<unknown> | undefined, node: unknown) => {
      if (typeof r === 'function') r(node)
      else if (r) (r as React.MutableRefObject<unknown>).current = node
    }

    const mergedRef = (node: unknown) => {
      setRef(forwardedRef as React.Ref<unknown>, node)
      setRef(childRef, node)
    }

    const merged: Record<string, unknown> = { ...props, ref: mergedRef }
    return React.cloneElement(child, merged, children)
  },
)
Slot.displayName = 'Slot'
