const COLORS = ['#E4393C', '#1F3A5F', '#2E7D6B', '#8E5BB5', '#C77B1A', '#3C6E9F'];

// Company "logo": initials on a colour picked from the name.
export default function Avatar({ name = '?', size = 48 }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const color = COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
  return <span className="avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.36 }} aria-hidden="true">{initials}</span>;
}
