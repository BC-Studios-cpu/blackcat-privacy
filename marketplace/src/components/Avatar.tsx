const COLORS = ["#d11f2c", "#e0703a", "#2f7d6d", "#3b5ba5", "#7a4fa3", "#a33b6d"];

export default function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const idx = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, background: COLORS[idx], fontSize: size * 0.42 }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
