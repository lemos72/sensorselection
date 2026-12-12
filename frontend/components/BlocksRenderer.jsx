// Renders Strapi blocks JSON: heading, paragraph, list, quote, code, link, bold/italic marks.
// There is no table block, so comparisons are written as headings and lists.
import Link from 'next/link';

function Text({ node }) {
  let el = node.text;
  if (node.code) el = <code>{el}</code>;
  if (node.bold) el = <strong>{el}</strong>;
  if (node.italic) el = <em>{el}</em>;
  if (node.underline) el = <u>{el}</u>;
  if (node.strikethrough) el = <s>{el}</s>;
  return el;
}

function Inline({ nodes }) {
  return (nodes || []).map((n, i) => {
    if (n.type === 'link') {
      const internal = n.url?.startsWith('/');
      const kids = <Inline nodes={n.children} />;
      return internal ? (
        <Link key={i} href={n.url}>{kids}</Link>
      ) : (
        <a key={i} href={n.url} rel="noopener" target="_blank">{kids}</a>
      );
    }
    if (n.type === 'list-item') return <li key={i}><Inline nodes={n.children} /></li>;
    if (n.type === 'list') return <Block key={i} block={n} />;
    return <Text key={i} node={n} />;
  });
}

function Block({ block }) {
  switch (block.type) {
    case 'heading': {
      const H = `h${Math.min(Math.max(block.level || 2, 2), 4)}`;
      return <H className="cs-h"><Inline nodes={block.children} /></H>;
    }
    case 'list': {
      const L = block.format === 'ordered' ? 'ol' : 'ul';
      return <L className="cs-list"><Inline nodes={block.children} /></L>;
    }
    case 'quote':
      return <blockquote><Inline nodes={block.children} /></blockquote>;
    case 'code':
      return <pre><code>{(block.children || []).map((c) => c.text).join('')}</code></pre>;
    case 'image':
      return block.image?.url ? <img src={block.image.url} alt={block.image.alternativeText || ''} loading="lazy" /> : null;
    case 'paragraph':
    default:
      return <p className="cs-p"><Inline nodes={block.children} /></p>;
  }
}

export default function BlocksRenderer({ content }) {
  if (!Array.isArray(content) || content.length === 0) return null;
  return content.map((block, i) => <Block key={i} block={block} />);
}
