// Two frames of the same moment, one over the other, and a beam between them that the reader moves.
// before and after are {src, alt, label}. enter says where a signal reaches the box: a side and a share of it.
export const compare = ({before, after, label, caption, width = 1280, height = 720, enter = 'top 70%'}) => `<figure class="compare">
<div class="pair box dark" data-near data-synapse data-enter="${enter}" style="--cut:50%"><div class="inside">
<img src="${before.src}" width="${width}" height="${height}" loading="lazy" alt="${before.alt}">
<img class="over" src="${after.src}" width="${width}" height="${height}" loading="lazy" alt="${after.alt}">
<span class="tag left">${before.label}</span><span class="tag right">${after.label}</span>
<span class="beam" aria-hidden="true"></span><span class="knob" aria-hidden="true"><i></i></span></div>
<input type="range" min="0" max="100" step="2" value="50" aria-label="${label}"></div>
<figcaption>${caption}</figcaption>
</figure>`;
