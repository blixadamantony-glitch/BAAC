const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");
const form = document.querySelector(".contact-form");
const canvas = document.querySelector("#constructionScene");
const contactEmail = "baacconstructions@gmail.com";

const updateHeader = () => {
  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 24);
  }
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if (menuToggle && header) {
  menuToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("menu-active");
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
}

if (nav && header) {
  nav.addEventListener("click", (event) => {
    if (event.target.tagName === "A") {
      header.classList.remove("menu-active");
      document.body.classList.remove("menu-open");
    }
  });
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const subject = encodeURIComponent("New BAAC Construction enquiry");
    const body = encodeURIComponent(
      [
        `Name: ${formData.get("name") || ""}`,
        `Phone: ${formData.get("phone") || ""}`,
        `Project Type: ${formData.get("project") || ""}`,
        "",
        "Message:",
        formData.get("message") || "",
      ].join("\n"),
    );
    const button = event.currentTarget.querySelector("button");

    if (button) {
      button.textContent = "Opening Email";
      window.setTimeout(() => {
        button.textContent = "Send Enquiry";
      }, 2200);
    }

    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  });
}

const resizeCanvas = () => {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * ratio));
  canvas.height = Math.max(1, Math.floor(rect.height * ratio));
  return { width: rect.width, height: rect.height, ratio };
};

const startFallbackScene = () => {
  const context = canvas.getContext("2d");
  let pointerX = 0;
  let pointerY = 0;
  let viewport = resizeCanvas();

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX / window.innerWidth - 0.5;
    pointerY = event.clientY / window.innerHeight - 0.5;
  });

  window.addEventListener("resize", () => {
    viewport = resizeCanvas();
  });

  const drawBlock = (x, y, w, h, depth, color, side, top) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
    context.fillStyle = side;
    context.beginPath();
    context.moveTo(x + w, y);
    context.lineTo(x + w + depth, y - depth * 0.55);
    context.lineTo(x + w + depth, y + h - depth * 0.55);
    context.lineTo(x + w, y + h);
    context.closePath();
    context.fill();
    context.fillStyle = top;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + depth, y - depth * 0.55);
    context.lineTo(x + w + depth, y - depth * 0.55);
    context.lineTo(x + w, y);
    context.closePath();
    context.fill();
  };

  const drawWindowGrid = (x, y, cols, rows, cellW, cellH, gap, color) => {
    context.fillStyle = color;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        context.fillRect(x + col * (cellW + gap), y + row * (cellH + gap), cellW, cellH);
      }
    }
  };

  const drawCrane = (originX, groundY, scale, time) => {
    const sway = Math.sin(time * 0.0018) * 12;

    context.strokeStyle = "#c8a951";
    context.lineWidth = 5 * scale;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(originX + 178 * scale, groundY - 320 * scale);
    context.lineTo(originX - 142 * scale, groundY - 320 * scale);
    context.moveTo(originX + 178 * scale, groundY - 320 * scale);
    context.lineTo(originX + 178 * scale, groundY - 20 * scale);
    context.moveTo(originX - 78 * scale, groundY - 320 * scale);
    context.lineTo(originX - 78 * scale + sway * scale, groundY - 256 * scale);
    context.stroke();

    context.strokeStyle = "rgba(243, 216, 117, 0.95)";
    context.beginPath();
    context.arc(originX - 78 * scale + sway * scale, groundY - 243 * scale, 12 * scale, 0.2, Math.PI * 1.35);
    context.stroke();

    drawBlock(
      originX + 158 * scale,
      groundY - 348 * scale,
      44 * scale,
      24 * scale,
      14 * scale,
      "#b49134",
      "#7a5c18",
      "#f3d875",
    );
  };

  const render = (time) => {
    const { width, height, ratio } = viewport;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const drift = Math.sin(time * 0.00045) * 16 + pointerX * 46;
    const lift = pointerY * 26;
    const originX = width * 0.68 + drift;
    const groundY = height * 0.74 + lift;
    const scale = Math.max(0.72, Math.min(width / 1040, 1.22));

    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#071521");
    gradient.addColorStop(0.52, "#0b1c22");
    gradient.addColorStop(1, "#071521");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.globalAlpha = 0.16;
    for (let i = 0; i < 62; i += 1) {
      const x = (i * 89 + time * 0.014) % (width + 180) - 90;
      const y = 90 + ((i * 47) % Math.max(220, height * 0.68));
      context.fillStyle = i % 6 === 0 ? "#c8a951" : "#d4d9d8";
      context.fillRect(x, y, i % 6 === 0 ? 4 : 2, i % 6 === 0 ? 4 : 2);
    }
    context.globalAlpha = 1;

    context.globalAlpha = 0.28;
    context.strokeStyle = "#9aa3a6";
    context.lineWidth = 1;
    for (let line = 0; line < 11; line += 1) {
      const y = groundY + 42 * scale + line * 22 * scale;
      context.beginPath();
      context.moveTo(width * 0.38 - line * 52 * scale, y);
      context.lineTo(width + 80, y - line * 4 * scale);
      context.stroke();
    }
    context.globalAlpha = 1;

    drawBlock(
      originX - 260 * scale,
      groundY - 16 * scale,
      520 * scale,
      28 * scale,
      50 * scale,
      "#6f7778",
      "#4d5558",
      "#9ba09d",
    );

    const columns = [
      [-210, 158, 60],
      [-120, 220, 60],
      [-30, 286, 60],
      [62, 204, 60],
    ];

    columns.forEach(([x, h, w]) => {
      const bx = originX + x * scale;
      const by = groundY - h * scale;
      const bw = w * scale;
      const bh = h * scale;
      drawBlock(
        bx,
        by,
        bw,
        bh,
        34 * scale,
        "#8b8f8d",
        "#666c6c",
        "#b3b1aa",
      );
      drawWindowGrid(
        bx + 12 * scale,
        by + 22 * scale,
        2,
        Math.max(2, Math.floor(h / 48)),
        12 * scale,
        15 * scale,
        10 * scale,
        "rgba(243, 216, 117, 0.62)",
      );
    });

    for (let floor = 0; floor < 5; floor += 1) {
      drawBlock(
        originX - 242 * scale,
        groundY - (70 + floor * 48) * scale,
        364 * scale,
        9 * scale,
        28 * scale,
        "#c8a951",
        "#9e7d25",
        "#f3d875",
      );
    }

    drawCrane(originX, groundY, scale, time);

    drawBlock(
      originX - 268 * scale,
      groundY + 44 * scale,
      530 * scale,
      22 * scale,
      30 * scale,
      "#071521",
      "#030b10",
      "#1b2a34",
    );

    context.globalAlpha = 0.9;
    context.fillStyle = "#c8a951";
    context.font = `${Math.max(18, 30 * scale)}px Montserrat, sans-serif`;
    context.textAlign = "center";
    context.fillText("BAAC", originX - 6 * scale, groundY + 62 * scale);
    context.globalAlpha = 1;

    requestAnimationFrame(render);
  };

  requestAnimationFrame(render);
};

// startFallbackScene();
