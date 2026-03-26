interface FunnelStep {
  label: string;
  value: number;
  color: string;
}

interface FunnelChartProps {
  steps: FunnelStep[];
  height?: number;
}

export function FunnelChart({ steps, height = 320 }: FunnelChartProps) {
  const maxVal = steps[0]?.value || 1;
  const stepH = height / steps.length;

  return (
    <div style={{ width: '100%', height, position: 'relative' }}>
      {steps.map((step, i) => {
        const widthPct = Math.max(20, (step.value / maxVal) * 100);
        const nextWidthPct = i < steps.length - 1
          ? Math.max(20, (steps[i + 1].value / maxVal) * 100)
          : widthPct * 0.85;

        return (
          <div key={i} style={{
            position: 'relative', height: stepH, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            {/* Trapezoid shape via SVG */}
            <svg
              width="100%" height={stepH}
              viewBox={`0 0 100 ${stepH}`}
              preserveAspectRatio="none"
              style={{ position: 'absolute', left: 0, top: 0 }}
            >
              <polygon
                points={`${(100 - widthPct) / 2},0 ${(100 + widthPct) / 2},0 ${(100 + nextWidthPct) / 2},${stepH} ${(100 - nextWidthPct) / 2},${stepH}`}
                fill={step.color}
                opacity={0.85}
              />
            </svg>

            {/* Label */}
            <div style={{
              position: 'relative', zIndex: 1, textAlign: 'center',
              color: 'white', fontWeight: 700, fontSize: 12,
              textShadow: '0 1px 3px rgba(0,0,0,0.3)',
              lineHeight: 1.3,
            }}>
              <div style={{ fontSize: 18, fontFamily: "'Playfair Display', serif" }}>
                {step.value.toLocaleString()}
              </div>
              <div style={{ fontSize: 11, fontWeight: 500, opacity: 0.9 }}>
                {step.label}
                {i > 0 && (
                  <span style={{ marginInlineStart: 6, fontSize: 10, opacity: 0.8 }}>
                    ({Math.round((step.value / maxVal) * 100)}%)
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
