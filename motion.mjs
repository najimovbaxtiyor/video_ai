const presets = new Map([
  ['fade', {opacity: 0}],
  ['rise', {opacity: 0, translate: '0 36px'}],
  ['slide', {opacity: 0, translate: '-48px 0'}],
  ['zoom', {opacity: 0, scale: '.84'}],
]);

export function readMotion(type, start, duration) {
  const from = presets.get(type?.trim());
  if (!from) return null;
  const delay = start?.trim() ? Number(start) : 0;
  const seconds = duration?.trim() ? Number(duration) : .6;
  if (!Number.isFinite(delay) || delay < 0 || delay >= 60 ||
      !Number.isFinite(seconds) || seconds < .05 || seconds > 60 || delay + seconds > 60) {
    throw new Error('Animatsiyada data-motion-start 0–60 s, data-motion-duration kamida 0.05 s; yig‘indisi 60 s dan oshmasin.');
  }
  return {from, options: {duration: seconds * 1000, delay: delay * 1000, easing: 'ease-out', fill: 'backwards'}};
}

export function addMotionPresets(doc) {
  const nodes = [...doc.body.querySelectorAll('[data-motion]')];
  if (nodes.length > 300) throw new Error('Bitta loyihada 300 tagacha tayyor animatsiya ishlating.');
  const definitions = nodes.map(node => ({
    node,
    motion: readMotion(node.getAttribute('data-motion'), node.getAttribute('data-motion-start'), node.getAttribute('data-motion-duration')),
  }));
  return definitions.flatMap(({node, motion}) => motion
    ? [node.animate([{...motion.from, offset: 0}, {offset: 1}], motion.options)]
    : []);
}
