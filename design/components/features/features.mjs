// The parts of a frame, as cells of one grid. rows are [name, line, address].
// The empty span in each cell is the mount for a picture of the word. It takes no room until it has one.
export const features = (rows, {enter = 'top 82%'} = {}) => `<div class="features box" data-synapse data-enter="${enter}"><dl>
${rows.map(([name, line, href]) => `<div class="feature" data-near><dt class="display"><span class="sketch" data-sketch="${name}" aria-hidden="true"></span><a href="${href}">${name}</a></dt><dd>${line}</dd></div>`).join('\n')}
</dl></div>`;
