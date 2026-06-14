import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  content: string;
}

const mdComponents = {
  h1: ({ node, ...props }: any) => <h1 style={{ fontSize: "22px", fontWeight: 600, color: "#fff", marginTop: "28px", marginBottom: "12px", lineHeight: 1.3 }} {...props} />,
  h2: ({ node, ...props }: any) => <h2 style={{ fontSize: "19px", fontWeight: 600, color: "#fff", marginTop: "28px", marginBottom: "10px", lineHeight: 1.3 }} {...props} />,
  h3: ({ node, ...props }: any) => <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#fff", marginTop: "24px", marginBottom: "8px", lineHeight: 1.3 }} {...props} />,
  h4: ({ node, ...props }: any) => <h4 style={{ fontSize: "15px", fontWeight: 600, color: "#fff", marginTop: "20px", marginBottom: "6px", lineHeight: 1.4 }} {...props} />,
  p: ({ node, ...props }: any) => <p style={{ marginBottom: "16px", lineHeight: 1.7 }} {...props} />,
  strong: ({ node, ...props }: any) => <strong style={{ color: "#fff", fontWeight: 500 }} {...props} />,
  em: ({ node, ...props }: any) => <em style={{ color: "#a1a1aa" }} {...props} />,
  a: ({ node, ...props }: any) => (
    <a
      target="_blank"
      rel="noopener noreferrer"
      style={{ color: "#818cf8", textDecoration: "none", transition: "color 0.15s" }}
      onMouseEnter={(e: any) => (e.currentTarget.style.textDecoration = "underline")}
      onMouseLeave={(e: any) => (e.currentTarget.style.textDecoration = "none")}
      {...props}
    />
  ),
  img: ({ node, ...props }: any) => (
    <img
      style={{ height: "40px", width: "auto", objectFit: "contain", borderRadius: "6px", margin: "4px 0", display: "inline-block" }}
      loading="lazy"
      {...props}
    />
  ),
  ul: ({ node, ...props }: any) => <ul style={{ paddingLeft: "20px", marginBottom: "16px" }} {...props} />,
  ol: ({ node, ...props }: any) => <ol style={{ paddingLeft: "20px", marginBottom: "16px" }} {...props} />,
  li: ({ node, ...props }: any) => <li style={{ marginBottom: "6px", lineHeight: 1.7 }} {...props} />,
  table: ({ node, ...props }: any) => (
    <div style={{ overflowX: "auto", marginBottom: "16px", borderRadius: "8px", border: "1px solid #2a2a2a" }}>
      <table style={{ minWidth: "100%", fontSize: "14px", textAlign: "left" }} {...props} />
    </div>
  ),
  thead: ({ node, ...props }: any) => <thead style={{ fontSize: "12px", textTransform: "uppercase" as const, background: "rgba(255,255,255,0.03)", color: "#8e8ea0", borderBottom: "1px solid #2a2a2a" }} {...props} />,
  tbody: ({ node, ...props }: any) => <tbody {...props} />,
  tr: ({ node, ...props }: any) => <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }} {...props} />,
  th: ({ node, ...props }: any) => <th style={{ padding: "10px 14px", fontWeight: 500, whiteSpace: "nowrap" as const, color: "#fff" }} {...props} />,
  td: ({ node, ...props }: any) => <td style={{ padding: "10px 14px" }} {...props} />,
  hr: ({ node, ...props }: any) => <hr style={{ margin: "24px 0", border: "none", borderTop: "1px solid #2a2a2a" }} {...props} />,
};

export default function ResultsView({ content }: Props) {
  return (
    <div style={{ fontSize: "15px", lineHeight: 1.7, color: "rgba(236,236,236,0.85)" }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
