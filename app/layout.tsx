export const metadata = {
  title: "e-Stream ROI Demo",
  description: "ROI calculator demo for EV charger projects"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", padding: 24 }}>
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h1 style={{ margin: 0 }}>e-Stream ROI Demo</h1>
            <nav>
              <a href="/" style={{ marginRight: 12 }}>Home</a>
              <a href="/roi">ROI Calculator</a>
            </nav>
          </header>
          {children}
          <footer style={{ marginTop: 48, fontSize: 12, color: "#666" }}>
            © {new Date().getFullYear()} e-Stream
          </footer>
        </div>
      </body>
    </html>
  );
}
