let treeCanvas;
let appleCount = 0;

function setup() {
  const host = document.getElementById('p5-canvas');
  treeCanvas = createCanvas(host.clientWidth || 480, 420);
  treeCanvas.parent(host);
  noLoop();
}

function draw() {
  background('#eaf7ff');

  const scaleFactor = min(width / 400, height / 420);
  push();
  translate(width / 2, height / 2);
  scale(scaleFactor);

  noStroke();
  fill('#c9e8a7');
  ellipse(0, 185, 360, 42);

  stroke('#79502f');
  strokeCap(ROUND);
  noFill();
  strokeWeight(25);
  line(0, 175, -8, 70);
  strokeWeight(15);
  line(-7, 100, -78, 40);
  line(-8, 78, 65, 20);
  line(-58, 60, -112, 6);
  line(-62, 58, -42, 4);
  line(43, 42, 106, -4);
  line(47, 42, 25, -18);
  line(-78, 40, -85, 8);
  line(65, 20, 74, -15);

  drawApples();
  pop();
}

function drawApples() {
  const appleSpots = [
    [-112, 0], [-83, -8], [-53, 5], [-30, -25], [-3, -8],
    [24, -38], [49, -10], [76, -28], [105, -10], [-65, 30],
    [-25, 30], [20, 18], [58, 30], [0, -60], [45, -65]
  ];

  noStroke();
  for (let i = 0; i < appleCount; i += 1) {
    const [x, y] = appleSpots[i % appleSpots.length];
    const extraRow = Math.floor(i / appleSpots.length);
    const appleX = x + (extraRow % 2 ? 8 : -8);
    const appleY = y - extraRow * 12;

    stroke('#654321');
    strokeWeight(2);
    line(appleX, appleY - 5, appleX + 1, appleY - 11);
    noStroke();
    fill('#e53935');
    ellipse(appleX, appleY, 20, 19);
    fill('#4caf50');
    ellipse(appleX + 6, appleY - 10, 9, 4);
  }
}

function windowResized() {
  const host = document.getElementById('p5-canvas');
  if (!host || !treeCanvas) return;
  resizeCanvas(host.clientWidth || 480, 420);
  redraw();
}

window.addTreeApple = function () {
  appleCount += 1;
  redraw();
};
