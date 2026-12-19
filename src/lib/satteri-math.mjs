import katex from 'katex';
import { defineMdastPlugin } from 'satteri';

/**
 * Render Sätteri's `math` and `inlineMath` nodes with KaTeX before the
 * highlighter sees them. Replacing them in the mdast phase keeps the display
 * math out of Shiki's code-block path.
 */
const render = (tex, displayMode) =>
  katex.renderToString(tex, {
    displayMode,
    output: 'htmlAndMathml',
    throwOnError: false,
  });

export const katexMath = defineMdastPlugin({
  name: 'katex-math',
  inlineMath(node, ctx) {
    const tex = node.value.trim();
    if (tex) ctx.replaceNode(node, { type: 'html', value: render(tex, false) });
  },
  math(node, ctx) {
    const tex = node.value.trim();
    if (tex) ctx.replaceNode(node, { type: 'html', value: render(tex, true) });
  },
});
