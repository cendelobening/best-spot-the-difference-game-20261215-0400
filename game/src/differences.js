// The difference catalogue: panel-space hotspots for every scene.
// Coordinates live in the 560x512 panel space; painters mutate the right
// postcard at exactly these spots, so a fair click always lands on art.
export const DIFFERENCES = {
  harbor: [
    { id: 'tower-flag', x: 452, y: 66, r: 30, label: 'the clock-tower flag changed colour' },
    { id: 'clock-hands', x: 452, y: 128, r: 30, label: 'the tower clock tells a different time' },
    { id: 'missing-bird', x: 128, y: 74, r: 30, label: 'a dawn bird vanished from the flock' },
    { id: 'lit-window', x: 212, y: 252, r: 28, label: 'one harbour window went dark' },
    { id: 'sail-stripe', x: 150, y: 356, r: 34, label: 'the big sail lost its red stripe' },
    { id: 'lantern-colour', x: 330, y: 248, r: 30, label: 'a pier lantern turned teal' },
    { id: 'smoke-puff', x: 84, y: 168, r: 30, label: 'the chimney gained a smoke puff' },
    { id: 'awning-stripes', x: 292, y: 306, r: 34, label: 'the cafe awning lost its stripes' },
    { id: 'buoy-colour', x: 486, y: 438, r: 30, label: 'the harbour buoy changed colour' },
    { id: 'pier-cat', x: 404, y: 408, r: 30, label: 'the pier cat wandered off' },
  ],
  market: [
    { id: 'sign-letter', x: 280, y: 96, r: 34, label: 'the market sign lost a letter' },
    { id: 'bunting-flag', x: 110, y: 150, r: 30, label: 'one bunting flag changed colour' },
    { id: 'orange-count', x: 97, y: 304, r: 34, label: 'an orange left the fruit pyramid' },
    { id: 'umbrella-pattern', x: 420, y: 238, r: 36, label: 'the parasol lost its dots' },
    { id: 'lantern-missing', x: 470, y: 150, r: 30, label: 'a hanging lantern is missing' },
    { id: 'jar-colour', x: 214, y: 392, r: 30, label: 'a spice jar changed colour' },
    { id: 'cat-tail', x: 332, y: 452, r: 30, label: 'the market cat curled its tail the other way' },
    { id: 'kite-tail', x: 492, y: 66, r: 30, label: 'the kite lost a bow from its tail' },
    { id: 'bread-loaf', x: 160, y: 438, r: 32, label: 'a loaf vanished from the baker stall' },
    { id: 'flower-pot', x: 452, y: 404, r: 32, label: 'the flower pot changed colour' },
    { id: 'window-shutter', x: 64, y: 216, r: 30, label: 'a shutter swung open' },
    { id: 'drum-stripe', x: 300, y: 330, r: 32, label: 'the street drum lost a stripe' },
  ],
  observatory: [
    { id: 'moon-crater', x: 96, y: 84, r: 34, label: 'the moon gained a crater' },
    { id: 'bright-star', x: 262, y: 64, r: 28, label: 'the brightest star went out' },
    { id: 'dome-slit', x: 424, y: 214, r: 34, label: 'the dome slit slid wider' },
    { id: 'telescope-angle', x: 370, y: 240, r: 36, label: 'the telescope tilted higher' },
    { id: 'window-owl', x: 150, y: 286, r: 30, label: 'the owl left its window' },
    { id: 'lantern-glow', x: 486, y: 330, r: 30, label: 'a garden lantern went dark' },
    { id: 'comet-tail', x: 470, y: 72, r: 32, label: 'the comet tail grew longer' },
    { id: 'door-wreath', x: 300, y: 402, r: 30, label: 'the door wreath changed colour' },
    { id: 'fence-post', x: 76, y: 430, r: 30, label: 'a fence post lost its cap' },
    { id: 'mushroom', x: 196, y: 462, r: 30, label: 'a toadstool sprouted by the path' },
    { id: 'chimney-spark', x: 222, y: 196, r: 28, label: 'a spark rose from the chimney' },
    { id: 'book-stack', x: 452, y: 452, r: 32, label: 'a book left the garden stack' },
    { id: 'pond-reflection', x: 120, y: 486, r: 32, label: 'the moon reflection broke' },
    { id: 'flag-stars', x: 344, y: 166, r: 28, label: 'the observatory pennant lost a star' },
  ],
};

export function differencesFor(sceneKey) {
  return DIFFERENCES[sceneKey] || [];
}

// Nearest unfound difference within its hotspot radius, or null.
export function hitTestDifference(sceneKey, x, y, foundIds) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of differencesFor(sceneKey)) {
    if (foundIds.has(diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

export function validateCatalogue(panelWidth, panelHeight) {
  const problems = [];
  for (const [scene, diffs] of Object.entries(DIFFERENCES)) {
    const seen = new Set();
    for (const diff of diffs) {
      if (seen.has(diff.id)) problems.push(`${scene}: duplicate ${diff.id}`);
      seen.add(diff.id);
      if (diff.x < 18 || diff.x > panelWidth - 18 || diff.y < 18 || diff.y > panelHeight - 18) {
        problems.push(`${scene}: ${diff.id} outside panel`);
      }
    }
    for (let i = 0; i < diffs.length; i++) {
      for (let j = i + 1; j < diffs.length; j++) {
        const gap = Math.hypot(diffs[i].x - diffs[j].x, diffs[i].y - diffs[j].y);
        if (gap < 52) problems.push(`${scene}: ${diffs[i].id} too close to ${diffs[j].id}`);
      }
    }
  }
  return problems;
}
