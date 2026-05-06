export default function Badge({ children, variant = 'primary', className = '' }) {
  const cls = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger:  'badge-danger',
  }[variant] || 'badge-primary';
  return <span className={`${cls} ${className}`}>{children}</span>;
}

export function SeverityBadge({ severity }) {
  const map = {
    critical: { variant: 'danger',  label: 'Critical' },
    warning:  { variant: 'warning', label: 'Warning'  },
    info:     { variant: 'success', label: 'Info'     },
  };
  const { variant, label } = map[severity] || { variant: 'primary', label: severity };
  return <Badge variant={variant}>{label}</Badge>;
}
