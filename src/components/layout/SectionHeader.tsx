interface SectionHeaderProps {
  num: string;
  label: string;
  title: string;
  subtitle: string;
}

export function SectionHeader({ num, label, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div className="section-num">{num} — {label}</div>
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}
