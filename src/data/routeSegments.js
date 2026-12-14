export const ROUTE_SEGMENTS = [
  { from: 0, to: 1, points: [{ x: 9.2, y: 49.0 }, { x: 18.5, y: 49.0 }, { x: 28.5, y: 49.0 }] },
  { from: 1, to: 2, points: [{ x: 28.5, y: 49.0 }, { x: 30.2, y: 38.0 }, { x: 31.5, y: 27.5 }] },
  { from: 2, to: 3, points: [{ x: 31.5, y: 27.5 }, { x: 34.0, y: 35.5 }, { x: 38.0, y: 41.5 }, { x: 42.0, y: 45.5 }] },
  { from: 3, to: 4, points: [{ x: 42.0, y: 45.5 }, { x: 45.5, y: 56.5 }, { x: 47.2, y: 68.0 }, { x: 47.5, y: 77.5 }] },
  { from: 4, to: 5, points: [{ x: 47.5, y: 77.5 }, { x: 48.2, y: 62.0 }, { x: 50.0, y: 52.0 }, { x: 52.0, y: 46.5 }] },
  { from: 5, to: 6, points: [{ x: 52.0, y: 46.5 }, { x: 53.5, y: 36.5 }, { x: 57.0, y: 30.0 }, { x: 60.5, y: 29.0 }] },
  { from: 6, to: 7, points: [{ x: 60.5, y: 29.0 }, { x: 65.5, y: 31.5 }, { x: 68.0, y: 38.0 }] },
  { from: 7, to: 8, points: [{ x: 68.0, y: 38.0 }, { x: 67.2, y: 53.0 }, { x: 66.0, y: 67.0 }, { x: 65.0, y: 76.5 }] },
  { from: 8, to: 9, points: [{ x: 65.0, y: 76.5 }, { x: 72.0, y: 77.5 }, { x: 78.5, y: 75.5 }] },
  { from: 9, to: 10, points: [{ x: 78.5, y: 75.5 }, { x: 82.5, y: 63.0 }, { x: 84.8, y: 53.5 }, { x: 86.5, y: 45.5 }] },
]

export function segmentToPath(points) {
  if (!points || points.length === 0) return ''
  const scaled = points.map((point) => ({ x: point.x * 10, y: point.y * 5 }))
  if (scaled.length === 1) return `M ${scaled[0].x} ${scaled[0].y}`

  let path = `M ${scaled[0].x} ${scaled[0].y}`
  for (let index = 1; index < scaled.length - 1; index += 1) {
    const midpointX = (scaled[index].x + scaled[index + 1].x) / 2
    const midpointY = (scaled[index].y + scaled[index + 1].y) / 2
    path += ` Q ${scaled[index].x} ${scaled[index].y}, ${midpointX.toFixed(1)} ${midpointY.toFixed(1)}`
  }
  const last = scaled[scaled.length - 1]
  path += ` L ${last.x} ${last.y}`
  return path
}
