const canvas = document.getElementById("scorpionCanvas");

const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

const mouse = {
  x: canvas.width / 2,
  y: canvas.height / 2,
};

window.addEventListener("mousemove", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});

let previousAngle = 0;
let turnSpeed = 0;
let movementSpeed = 0;

function updateScorpion() {
  const dx = mouse.x - scorpion.x;
  const dy = mouse.y - scorpion.y;

  const targetAngle = Math.atan2(dy, dx);

  let angleDifference = targetAngle - scorpion.angle;

  angleDifference = Math.atan2(
    Math.sin(angleDifference),
    Math.cos(angleDifference),
  );

  turnSpeed = angleDifference * 0.07;

  scorpion.angle += angleDifference * 0.07;

  scorpion.x += dx * 0.034;
  scorpion.y += dy * 0.034;
}

function updateBody() {
  //1st segment
  bodySegments[0].x += (scorpion.x - bodySegments[0].x) * 0.2;
  bodySegments[0].y += (scorpion.y - bodySegments[0].y) * 0.2;

  //remaining segment
  for (let i = 1; i < bodySegments.length; i++) {
    const previous = bodySegments[i - 1];
    const current = bodySegments[i];

    const dx = previous.x - current.x;
    const dy = previous.y - current.y;

    const distance = Math.hypot(dy, dx);
    const spacing = 18;

    if (distance > 0) {
      const targetX = previous.x - (dx / distance) * spacing;
      const targetY = previous.y - (dy / distance) * spacing;

      current.x += (targetX - current.x) * 0.2;
      current.y += (targetY - current.y) * 0.2;
    }

    current.angle = Math.atan2(dy, dx);
  }
}

const scorpion = {
  x: canvas.width / 2,
  y: canvas.height / 2,

  bodySegments: 7,
  segmentRadius: 12,

  angle: 0,

  tailSegments: 6,
  tailRadius: 8,
  tailCurve: 0.25,
};

const bodySegments = [];

for (let i = 0; i < 7; i++) {
  bodySegments.push({
    x: scorpion.x - i * 18,
    y: scorpion.y,
    angle: 0,
  });
}

let animationTime = 0;

function drawScorpion() {
  ctx.save();

  ctx.translate(scorpion.x, scorpion.y);

  //ctx.rotate(scorpion.angle);

  ctx.strokeStyle = "#42d9ff";
  ctx.fillStyle = "#101d2b";
  ctx.lineWidth = 2;

  ctx.shadowColor = "#00bfff";
  ctx.shadowBlur = 12;

  for (let i = 0; i < bodySegments.length; i++) {
    const segment = bodySegments[i];

    const gradient = ctx.createRadialGradient(-4, -5, 2, 0, 0, 14);
    gradient.addColorStop(0, "#8ceaff");
    gradient.addColorStop(0.35, "#17658a");
    gradient.addColorStop(1, "#07111d");

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.arc(segment.x - scorpion.x, segment.y - scorpion.y, 12, 0, Math.PI * 2);

    ctx.fill();
    ctx.stroke();
  }
  //head
  ctx.save();
  const headX = Math.cos(scorpion.angle) * 14;
  const headY = Math.sin(scorpion.angle) * 14;

  ctx.translate(headX, headY);
  ctx.rotate(scorpion.angle);

  const headGradient = ctx.createRadialGradient(-5, -5, 2, 0, 0, 18);
  headGradient.addColorStop(0, "#8ceaff");
  headGradient.addColorStop(0.35, "#17658a");
  headGradient.addColorStop(1, "#07111d");

  ctx.fillStyle = headGradient;

  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#00eaff";
  ctx.shadowColor = "00eaff";
  ctx.shadowBlur = 15;

  for (let side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(8, side * 8, 3, 0, Math.PI * 2);
    ctx.fill;
  }

  ctx.shadowBlur = 12;
  ctx.fillStyle = "#101d2b";
  ctx.strokeStyle = "#42d9ff";
  ctx.restore();

  //tail
  const lastSegment = bodySegments[bodySegments.length - 1];

  const tailX = lastSegment.x - scorpion.x;
  const tailY = lastSegment.y - scorpion.y;

  const naturalSway = Math.sin(animationTime * 0.05) * 8;

  const tailReaction = turnSpeed * 40;

  const tailSway = naturalSway + tailReaction;

  const tailPoint = [
    [tailX, tailY],
    [tailX - 17, tailY - 12],
    [tailX - 32, tailY - 30 + tailSway * 0.3],
    [tailX - 37, tailY - 50 + tailSway],
    [tailX - 27, tailY - 68 + tailSway * 1.3],
    [tailX - 12, tailY - 80 + tailSway * 1.5],
  ];
  ctx.beginPath();
  ctx.moveTo(tailPoint[0][0], tailPoint[0][1]);

  for (let i = 0; i < tailPoint.length; i++) {
    ctx.lineTo(tailPoint[i][0], tailPoint[i][1]);
  }
  ctx.stroke();
  //tail joint
  for (let point of tailPoint.slice(1)) {
    ctx.beginPath();
    ctx.arc(point[0], point[1], 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  //stinger
  const lastPoint = tailPoint[tailPoint.length - 1];

  ctx.beginPath();
  ctx.moveTo(lastPoint[0], lastPoint[1]);
  ctx.lineTo(lastPoint[0] - 1, lastPoint[1] - 16);
  ctx.stroke();

  //legs
  for (let i = 0; i < 6; i++) {
    const segment = bodySegments[i];

    ctx.save();
    ctx.translate(segment.x - scorpion.x, segment.y - scorpion.y);

    ctx.rotate(segment.angle);

    for (let side of [-1, 1]) {
      const phase =
        animationTime * 0.12 + (i * Math.PI) / 2 + (side === 1 ? Math.PI : 0);
      const swing = Math.sin(phase) * 9;

      const kneeX = -8 + swing;
      const kneeY = side * 30;

      const footX = -18 - swing;
      const footY = side * 45;

      ctx.beginPath();
      ctx.moveTo(0, side * 3);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(footX, footY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(kneeX, kneeY, 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  //pincers
  ctx.save();

  ctx.translate(headX, headY);
  ctx.rotate(scorpion.angle);
  for (let side of [-1, 1]) {
    ctx.beginPath();

    ctx.moveTo(5, side * 5);
    ctx.lineTo(25, side * 15);
    ctx.lineTo(40, side * 10);
    ctx.stroke();

    //CLAW
    ctx.beginPath();
    ctx.moveTo(40, side * 10);
    ctx.lineTo(48, 18);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  animationTime++;

  updateScorpion();

  updateBody();

  drawScorpion();

  requestAnimationFrame(animate);
}

animate();
