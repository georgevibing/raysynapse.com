import {scrollers} from '../article/scroller.client.mjs';
// A block wider than its column can be scrolled with the keyboard, and says what it is.
export function snippets(root = document) {
  scrollers(root.querySelectorAll('.snippet pre'), 'group', pre => {
    const name = pre.parentElement.querySelector('.head span')?.textContent;
    return (name && name !== 'Text' ? name + ' code' : 'Code') + ', scrolls sideways';
  });
  // One answer serves the whole page. It starts from the reader's own system and nothing is stored.
  const choices = [...root.querySelectorAll('.twins input')];
  const choose = value => choices.forEach(input => { input.checked = input.value === value; });
  if (/win/i.test(navigator.userAgentData?.platform ?? navigator.platform)) choose('windows');
  for (const input of choices) input.addEventListener('change', () => {
    // The other blocks change height too. Keep the pressed choice where it is on the screen.
    const top = input.getBoundingClientRect().top;
    choose(input.value);
    scrollBy({top: input.getBoundingClientRect().top - top, behavior: 'instant'});
  });
}
