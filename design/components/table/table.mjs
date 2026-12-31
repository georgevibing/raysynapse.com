// A table in its own scrolling frame. inner is the finished <table>. An empty corner names nothing, so it is not a header.
export const table = inner => `<div class="table"><div class="fades">${inner.trim().replace(/<th[^>]*><\/th>/g, '<td></td>')}</div></div>`;
