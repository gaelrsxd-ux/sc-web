const gallery = document.querySelector('.gallery');
const slides = [...gallery.children];
const scenes = document.querySelectorAll('.scene');
const count = document.querySelector('output');
function sync() {
  const index = slides.reduce((best, slide, i) =>
    Math.abs(slide.offsetLeft - gallery.scrollLeft) <
    Math.abs(slides[best].offsetLeft - gallery.scrollLeft) ? i : best, 0);
  scenes.forEach((scene, i) => scene.classList.toggle('active', i === index % scenes.length));
  const label = '0' + (index + 1) + ' / 0' + slides.length;
  if (count.value !== label) count.value = label;
  document.querySelectorAll('[data-step]').forEach(button => {
    button.disabled = !slides[index + Number(button.dataset.step)];
  });
}
document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => {
    gallery.scrollBy({left: Number(button.dataset.step) * slides[1].offsetLeft});
  });
});
gallery.addEventListener('scroll', sync, {passive:true});
window.addEventListener('resize', sync);
sync();
