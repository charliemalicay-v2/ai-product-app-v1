(function (root) {
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  }

  function markdownToHtml(markdown) {
    const output = [];
    let listType = null;
    let listItems = [];
    const flushList = () => {
      if (listType) output.push(`<${listType}>${listItems.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</${listType}>`);
      listType = null;
      listItems = [];
    };

    for (const line of markdown.split(/\r?\n/)) {
      const bullet = line.match(/^\s*[-*+]\s+(.+)/);
      const numbered = line.match(/^\s*\d+\.\s+(.+)/);
      const heading = line.match(/^(#{1,3})\s+(.+)/);
      if (bullet || numbered) {
        const type = bullet ? 'ul' : 'ol';
        if (listType !== type) { flushList(); listType = type; }
        listItems.push((bullet || numbered)[1]);
        continue;
      }
      flushList();
      if (heading) output.push(`<h${heading[1].length}>${escapeHtml(heading[2])}</h${heading[1].length}>`);
      else if (line.trim()) output.push(`<p>${escapeHtml(line)}</p>`);
    }
    flushList();
    return output.join('');
  }

  root.markdownToHtml = markdownToHtml;
  if (typeof module !== 'undefined' && module.exports) module.exports = { markdownToHtml };
})(typeof window !== 'undefined' ? window : globalThis);
