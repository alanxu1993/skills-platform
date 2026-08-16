import { codeToHtml } from "shiki";

interface MarkdownPreviewProps {
  content: string;
}

function parseCodeBlocks(html: string): string {
  // shiki already returns highlighted HTML, we just need to wrap it
  return html;
}

export async function MarkdownPreview({ content }: MarkdownPreviewProps) {
  // Process the markdown content: split into code blocks and regular text
  const lines = content.split("\n");
  const parts: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const codeBlockMatch = line.match(/^```(\w*)/);

    if (codeBlockMatch) {
      const lang = codeBlockMatch[1] || "text";
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```

      const code = codeLines.join("\n");
      const highlighted = await codeToHtml(code, {
        lang: lang || "text",
        theme: "github-light",
      });

      parts.push(
        `<div class="code-block-wrapper">` +
          (lang ? `<div class="code-block-header">${lang}</div>` : "") +
          highlighted +
          `</div>`
      );
    } else {
      // Collect non-code lines
      const textLines: string[] = [];
      while (i < lines.length && !lines[i].startsWith("```")) {
        textLines.push(lines[i]);
        i++;
      }
      parts.push(renderMarkdownInline(textLines.join("\n")));
    }
  }

  return (
    <div
      className="prose-content"
      dangerouslySetInnerHTML={{ __html: parts.join("\n") }}
    />
  );
}

function renderMarkdownInline(text: string): string {
  let html = text
    // Headings
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Inline code
    .replace(/`(.+?)`/g, "<code>$1</code>")
    // Links
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
    // Horizontal rule
    .replace(/^---$/gm, "<hr />")
    // Blockquote
    .replace(/^> (.+)$/gm, "<blockquote><p>$1</p></blockquote>")
    // List items（支持缩进层级，有序/无序用 data-type 区分）
    .replace(/^(\s*)([-*]|\d+\.)\s+(.+)$/gm, (_match, ws, marker, item) => {
      const depth = Math.floor(ws.length / 2);
      const pad = depth > 0 ? ` style="padding-left:${depth * 20}px"` : "";
      const type = /^\d+\.$/.test(marker) ? "ol" : "ul";
      return `<li${pad} data-type="${type}">${item}</li>`;
    })
    // Table
    .replace(/\|(.+)\|/g, (match) => {
      if (match.includes("---")) return "";
      const cells = match.split("|").filter(Boolean);
      const tag = match.startsWith("|---") ? "th" : "td";
      if (tag === "td" && !match.startsWith("|")) return "";
      return `<tr>${cells.map((c) => `<${tag}>${c.trim()}</${tag}>`).join("")}</tr>`;
    })
    // Paragraphs (double newlines)
    .replace(/\n\n/g, "</p><p>")
    // Line breaks within paragraphs
    .replace(/\n/g, "<br />");

  // Wrap consecutive <li> in <ol>/<ul>
  html = html.replace(/((?:<li[^>]*data-type="ol"[^>]*>.*?<\/li><br \/>?)+)/g, "<ol>$1</ol>");
  html = html.replace(/((?:<li[^>]*data-type="ul"[^>]*>.*?<\/li><br \/>?)+)/g, "<ul>$1</ul>");
  html = html.replace(/<\/ul><br \/>?<ul>/g, "");
  html = html.replace(/<\/ol><br \/>?<ol>/g, "");

  // Wrap table content
  html = html.replace(/((?:<tr>.*?<\/tr>(?:<br \/>?)?)+)/g, "<table>$1</table>");

  // Wrap in paragraph if not already wrapped
  if (!html.startsWith("<h") && !html.startsWith("<ul") && !html.startsWith("<ol") && !html.startsWith("<table") && !html.startsWith("<blockquote") && !html.startsWith("<hr")) {
    html = `<p>${html}</p>`;
  }

  return html;
}