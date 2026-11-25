// Remounts on every navigation, so the enter animation replays for each page.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
