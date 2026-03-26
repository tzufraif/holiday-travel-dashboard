interface FlowNode {
  label: string;
  value: number;
  color: string;
}

interface FlowLink {
  from: number;
  to: number;
  value: number;
}

interface FlowColumn {
  title: string;
  nodes: FlowNode[];
}

interface FlowDiagramProps {
  columns: FlowColumn[];
  links: FlowLink[];
  height?: number;
}

export function FlowDiagram({ columns, links, height = 320 }: FlowDiagramProps) {
  // Compute max total per column for scaling
  const colTotals = columns.map(col => col.nodes.reduce((s, n) => s + n.value, 0));
  const maxTotal = Math.max(...colTotals);

  // For each column, compute cumulative y positions
  const nodePositions = columns.map(col => {
    const total = col.nodes.reduce((s, n) => s + n.value, 0);
    let cumY = 0;
    return col.nodes.map(node => {
      const h = (node.value / maxTotal) * (height - 60);
      const pos = { y: cumY, h, centerY: cumY + h / 2 };
      cumY += h + (total > 3 ? 4 : 8);
      return pos;
    });
  });

  const colWidth = 100 / (columns.length * 2 - 1);

  // Build link data with source/target positions
  // links reference global node indices: col0 nodes first, then col1, etc.
  // Map global index back to [colIdx, nodeIdx]
  const fromGlobal = (globalIdx: number): [number, number] => {
    let remaining = globalIdx;
    for (let c = 0; c < columns.length; c++) {
      if (remaining < columns[c].nodes.length) return [c, remaining];
      remaining -= columns[c].nodes.length;
    }
    return [0, 0];
  };

  return (
    <div style={{ width: '100%', minHeight: height, position: 'relative' }}>
      {/* SVG links layer */}
      <svg
        style={{ position: 'absolute', top: 30, left: 0, width: '100%', height: height - 30 }}
        viewBox={`0 0 100 ${height - 30}`}
        preserveAspectRatio="none"
      >
        {links.map((link, li) => {
          const [fromCol, fromNode] = fromGlobal(link.from);
          const [toCol, toNode] = fromGlobal(link.to);
          const srcPos = nodePositions[fromCol]?.[fromNode];
          const dstPos = nodePositions[toCol]?.[toNode];
          if (!srcPos || !dstPos) return null;

          const x1 = (fromCol * 2 + 1) * colWidth;
          const x2 = toCol * 2 * colWidth;
          const y1 = srcPos.centerY;
          const y2 = dstPos.centerY;
          const thickness = Math.max(1, (link.value / maxTotal) * (height - 60) * 0.8);

          return (
            <path
              key={li}
              d={`M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`}
              fill="none"
              stroke={columns[fromCol].nodes[fromNode]?.color || '#ddd'}
              strokeWidth={thickness}
              strokeOpacity={0.2}
            />
          );
        })}
      </svg>

      {/* Column headers + node bars */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', height: '100%',
        position: 'relative', zIndex: 1,
      }}>
        {columns.map((col, ci) => (
          <div key={ci} style={{
            flex: `0 0 ${colWidth}%`, display: 'flex', flexDirection: 'column',
            alignItems: 'center',
          }}>
            <div style={{
              fontSize: 10, fontWeight: 700, color: 'var(--ink-muted)',
              textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
              textAlign: 'center',
            }}>
              {col.title}
            </div>
            <div style={{ flex: 1, width: '80%' }}>
              {col.nodes.map((node, ni) => {
                const pos = nodePositions[ci][ni];
                return (
                  <div
                    key={ni}
                    style={{
                      height: Math.max(24, pos.h),
                      background: node.color,
                      borderRadius: 6,
                      marginBottom: 4,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      padding: '2px 6px',
                      opacity: 0.85,
                    }}
                  >
                    <span style={{
                      fontSize: pos.h > 30 ? 11 : 9,
                      fontWeight: 600, color: 'white',
                      textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                      textAlign: 'center', lineHeight: 1.2,
                      overflow: 'hidden', whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis', maxWidth: '100%',
                    }}>
                      {node.label} ({node.value})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
