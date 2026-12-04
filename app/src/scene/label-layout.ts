export interface LabelBox {
  readonly x: number
  readonly y: number
  readonly halfWidth: number
  readonly halfHeight: number
}

export function fitLabel(
  label: LabelBox, occupied: readonly LabelBox[], width: number, height: number, pinned: boolean,
): LabelBox | undefined {
  const { x, y, halfWidth, halfHeight } = label
  if (width < 2 * halfWidth || height < 2 * halfHeight) return undefined

  const inside = x >= halfWidth && x <= width - halfWidth && y >= halfHeight && y <= height - halfHeight
  if (pinned) return {
    ...label,
    x: Math.max(halfWidth, Math.min(x, width - halfWidth)),
    y: Math.max(halfHeight, Math.min(y, height - halfHeight)),
  }
  if (!inside || occupied.some((box) => Math.abs(box.x - x) < box.halfWidth + halfWidth
    && Math.abs(box.y - y) < box.halfHeight + halfHeight)) return undefined
  return label
}

export function labelPadding(zoom: number) {
  return zoom < 10 ? 6 : zoom < 22 ? 4 : 2
}
