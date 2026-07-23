// Fondo animado de esferas suaves (canvas), puramente decorativo.
export function initHeroBg() {
  const cv = document.getElementById("bg3d");
  const ctx = cv.getContext("2d");
  let orbs = [];

  function resize() {
    cv.width = innerWidth;
    cv.height = innerHeight;
  }

  function initOrbs() {
    orbs = [];
    for (let i = 0; i < 7; i++) {
      orbs.push({
        x: Math.random() * cv.width,
        y: Math.random() * cv.height,
        r: Math.random() * 240 + 140,
        dx: (Math.random() - 0.5) * 0.2,
        dy: (Math.random() - 0.5) * 0.2,
        h: 205 + Math.random() * 30,
      });
    }
  }

  function draw() {
    ctx.fillStyle = "#fdfdff";
    ctx.fillRect(0, 0, cv.width, cv.height);
    orbs.forEach((o) => {
      const g = ctx.createRadialGradient(o.x - o.r * 0.35, o.y - o.r * 0.35, o.r * 0.05, o.x, o.y, o.r);
      g.addColorStop(0, `hsla(${o.h},95%,93%,.55)`);
      g.addColorStop(0.5, `hsla(${o.h},85%,90%,.14)`);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, 7);
      ctx.fill();
      o.x += o.dx;
      o.y += o.dy;
      if (o.x < -o.r) o.x = cv.width + o.r;
      if (o.x > cv.width + o.r) o.x = -o.r;
      if (o.y < -o.r) o.y = cv.height + o.r;
      if (o.y > cv.height + o.r) o.y = -o.r;
    });
    requestAnimationFrame(draw);
  }

  addEventListener("resize", () => { resize(); initOrbs(); });
  resize();
  initOrbs();
  draw();
}
