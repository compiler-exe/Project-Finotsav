"use client";

/**
 * The last resort, for when the header, footer or layout itself breaks. It
 * leans on nothing else of the site, not even its styles.
 */
export default function GlobalError() {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeContent: "center",
          justifyItems: "start",
          gap: 20,
          padding: 20,
          background: "#0e0710",
          color: "#f7edf3",
          font: "500 20px system-ui, sans-serif",
        }}
      >
        <title>Trading halted | Finotsav 4.0</title>
        <h1 style={{ margin: 0, fontSize: 40, fontWeight: 800 }}>
          Trading halted
        </h1>
        <p style={{ margin: 0 }}>Something went wrong on this page.</p>
        <button
          type="button"
          onClick={() => location.reload()}
          style={{
            padding: "16px 28px",
            border: 0,
            background: "#c6ff3d",
            color: "#0e0710",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
