/* =====================================================
   Bé Tập Tô Màu - Templates (Pure ES5 Canvas 2D)
   Logical coordinate space: 760 x 570
   Each template draws identically in 'outline' mode
   (transparent interior) and 'sample' mode (colored).
   ===================================================== */

(function (global) {
  'use strict';

  var LINE_COLOR = '#2D221B';
  var BASE_W = 760;
  var BASE_H = 570;

  function setupStroke(ctx, lw) {
    ctx.strokeStyle = LINE_COLOR;
    ctx.lineWidth = lw || 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function finish(ctx, filled, color, lw) {
    if (filled) {
      if (color) {
        ctx.fillStyle = color;
        ctx.fill();
      }
    } else if (color) {
      // Mask out background outlines inside this foreground shape
      // while keeping the interior 100% transparent for coloring
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fill();
      ctx.restore();
    }
    setupStroke(ctx, lw);
    ctx.stroke();
  }

  function drawCircle(ctx, x, y, r, filled, color, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    finish(ctx, filled, color, lw);
  }

  function drawEllipse(ctx, cx, cy, rx, ry, rot, filled, color, lw) {
    ctx.save();
    ctx.translate(cx, cy);
    if (rot) {
      ctx.rotate(rot);
    }
    ctx.scale(rx, ry);
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.restore();
    finish(ctx, filled, color, lw);
  }

  function drawRoundedRect(ctx, x, y, w, h, r, filled, color, lw) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
    finish(ctx, filled, color, lw);
  }

  function drawCloud(ctx, cx, cy, s, filled, color) {
    ctx.beginPath();
    ctx.moveTo(cx - 48 * s, cy + 16 * s);
    ctx.bezierCurveTo(cx - 66 * s, cy + 16 * s, cx - 68 * s, cy - 12 * s, cx - 44 * s, cy - 14 * s);
    ctx.bezierCurveTo(cx - 38 * s, cy - 38 * s, cx - 6 * s, cy - 40 * s, cx + 4 * s, cy - 22 * s);
    ctx.bezierCurveTo(cx + 22 * s, cy - 38 * s, cx + 52 * s, cy - 22 * s, cx + 46 * s, cy - 4 * s);
    ctx.bezierCurveTo(cx + 68 * s, cy - 2 * s, cx + 66 * s, cy + 16 * s, cx + 44 * s, cy + 16 * s);
    ctx.closePath();
    finish(ctx, filled, color || '#FFFFFF', 5);
  }

  function drawSun(ctx, cx, cy, r, filled) {
    var i, a, x1, y1, x2, y2;
    setupStroke(ctx, 5.5);
    for (i = 0; i < 8; i++) {
      a = (i / 8) * Math.PI * 2;
      x1 = cx + Math.cos(a) * (r + 12);
      y1 = cy + Math.sin(a) * (r + 12);
      x2 = cx + Math.cos(a) * (r + 28);
      y2 = cy + Math.sin(a) * (r + 28);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    drawCircle(ctx, cx, cy, r, filled, '#FFD93B', 5.5);
    // Tiny friendly face
    ctx.fillStyle = LINE_COLOR;
    ctx.beginPath();
    ctx.arc(cx - 10, cy - 4, 3.2, 0, Math.PI * 2, false);
    ctx.arc(cx + 10, cy - 4, 3.2, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 10, 0.2 * Math.PI, 0.8 * Math.PI, false);
    setupStroke(ctx, 3.5);
    ctx.stroke();
  }

  function drawStar(ctx, cx, cy, outerR, innerR, filled, color, lw) {
    var i, a, r;
    ctx.beginPath();
    for (i = 0; i < 10; i++) {
      r = (i % 2 === 0) ? outerR : innerR;
      a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) {
        ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      } else {
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
    }
    ctx.closePath();
    finish(ctx, filled, color, lw || 5);
  }

  function drawDaisy(ctx, cx, cy, r, filled, petalColor, centerColor) {
    var i, a, px, py;
    for (i = 0; i < 6; i++) {
      a = (i / 6) * Math.PI * 2;
      px = cx + Math.cos(a) * (r * 0.95);
      py = cy + Math.sin(a) * (r * 0.95);
      drawCircle(ctx, px, py, r * 0.52, filled, petalColor, 3.5);
    }
    drawCircle(ctx, cx, cy, r * 0.48, filled, centerColor || '#FFD93B', 3.5);
  }

  /* ---------------------------------------------------
     Template 1: Ngôi Nhà Nhỏ (Little House)
     --------------------------------------------------- */
  function drawHouse(ctx, filled) {
    if (filled) {
      ctx.fillStyle = '#D7F0FF';
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    }

    // Sun (top left, clear of sample card) & cloud
    drawSun(ctx, 118, 102, 34, filled);
    drawCloud(ctx, 355, 88, 0.85, filled, '#FFFFFF');
    drawCloud(ctx, 575, 168, 0.62, filled, '#FFFFFF');

    // Rolling grassy hills
    ctx.beginPath();
    ctx.moveTo(-10, 445);
    ctx.quadraticCurveTo(190, 395, 395, 438);
    ctx.quadraticCurveTo(585, 475, 770, 425);
    ctx.lineTo(770, 580);
    ctx.lineTo(-10, 580);
    ctx.closePath();
    finish(ctx, filled, '#8AD86B', 6);

    // Path from door
    ctx.beginPath();
    ctx.moveTo(325, 475);
    ctx.quadraticCurveTo(300, 525, 250, 580);
    ctx.lineTo(425, 580);
    ctx.quadraticCurveTo(405, 522, 395, 475);
    ctx.closePath();
    finish(ctx, filled, '#F5DFAF', 5);

    // Tree on the left
    drawRoundedRect(ctx, 110, 360, 36, 115, 8, filled, '#9E6B43', 6);
    // Clean tree canopy outline
    ctx.beginPath();
    ctx.arc(128, 314, 62, 0, Math.PI * 2, false);
    finish(ctx, filled, '#53B85A', 6);
    drawCircle(ctx, 108, 300, 8, filled, '#F25C54', 3.5);
    drawCircle(ctx, 148, 294, 8, filled, '#F25C54', 3.5);
    drawCircle(ctx, 134, 338, 8, filled, '#F25C54', 3.5);

    // Chimney
    drawRoundedRect(ctx, 456, 180, 48, 95, 6, filled, '#D97254', 6);
    drawRoundedRect(ctx, 448, 172, 64, 20, 6, filled, '#B8543B', 5.5);

    // Smoke puffs
    drawCircle(ctx, 492, 140, 14, filled, '#FFFFFF', 4);
    drawCircle(ctx, 514, 114, 18, filled, '#FFFFFF', 4);

    // House walls
    drawRoundedRect(ctx, 250, 290, 280, 188, 12, filled, '#FFE8A3', 6.5);

    // Roof
    ctx.beginPath();
    ctx.moveTo(214, 304);
    ctx.lineTo(390, 168);
    ctx.lineTo(566, 304);
    ctx.closePath();
    finish(ctx, filled, '#E85D4A', 7);

    // Round attic window
    drawCircle(ctx, 390, 248, 26, filled, '#98D9F5', 5.5);
    setupStroke(ctx, 4.5);
    ctx.beginPath();
    ctx.moveTo(390, 222);
    ctx.lineTo(390, 274);
    ctx.moveTo(364, 248);
    ctx.lineTo(416, 248);
    ctx.stroke();

    // Door
    ctx.beginPath();
    ctx.moveTo(324, 478);
    ctx.lineTo(324, 390);
    ctx.arc(360, 390, 36, Math.PI, 0, false);
    ctx.lineTo(396, 478);
    ctx.closePath();
    finish(ctx, filled, '#B07043', 6);
    drawCircle(ctx, 382, 434, 5.5, filled, '#FFD93B', 3.5);

    // Window
    drawRoundedRect(ctx, 426, 344, 72, 68, 10, filled, '#98D9F5', 6);
    setupStroke(ctx, 4.5);
    ctx.beginPath();
    ctx.moveTo(462, 344);
    ctx.lineTo(462, 412);
    ctx.moveTo(426, 378);
    ctx.lineTo(498, 378);
    ctx.stroke();
    drawRoundedRect(ctx, 418, 408, 88, 14, 5, filled, '#D97254', 5);

    // Small bush on right (single clean scalloped contour)
    ctx.beginPath();
    ctx.moveTo(552, 478);
    ctx.quadraticCurveTo(548, 444, 586, 442);
    ctx.quadraticCurveTo(616, 408, 654, 440);
    ctx.quadraticCurveTo(690, 442, 688, 478);
    ctx.closePath();
    finish(ctx, filled, '#4CAF50', 5.5);

    // Foreground flowers
    drawDaisy(ctx, 84, 505, 16, filled, '#FF8FB1', '#FFD93B');
    drawDaisy(ctx, 646, 515, 18, filled, '#FFFFFF', '#FFD93B');
    drawDaisy(ctx, 560, 528, 14, filled, '#FFE066', '#FF884D');
  }

  /* ---------------------------------------------------
     Template 2: Cá Vàng Vui Vẻ (Happy Goldfish)
     --------------------------------------------------- */
  function drawFish(ctx, filled) {
    if (filled) {
      ctx.fillStyle = '#C6EEFF';
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    }

    // Seaweed left
    ctx.beginPath();
    ctx.moveTo(86, 575);
    ctx.bezierCurveTo(60, 495, 128, 435, 92, 360);
    ctx.bezierCurveTo(66, 310, 108, 285, 114, 340);
    ctx.bezierCurveTo(136, 420, 110, 495, 128, 575);
    ctx.closePath();
    finish(ctx, filled, '#4CC070', 5.5);

    // Seaweed right
    ctx.beginPath();
    ctx.moveTo(646, 575);
    ctx.bezierCurveTo(622, 480, 686, 430, 650, 355);
    ctx.bezierCurveTo(632, 320, 668, 290, 678, 345);
    ctx.bezierCurveTo(702, 430, 676, 495, 688, 575);
    ctx.closePath();
    finish(ctx, filled, '#3DA960', 5.5);

    // Sandy seabed
    ctx.beginPath();
    ctx.moveTo(-10, 498);
    ctx.quadraticCurveTo(190, 456, 395, 496);
    ctx.quadraticCurveTo(590, 530, 770, 482);
    ctx.lineTo(770, 580);
    ctx.lineTo(-10, 580);
    ctx.closePath();
    finish(ctx, filled, '#F6DA99', 6);

    // Starfish on seabed
    drawStar(ctx, 556, 532, 30, 13.5, filled, '#FF7E6B', 5);
    // Pebbles
    drawEllipse(ctx, 210, 526, 34, 18, 0, filled, '#C2B8AD', 5);
    drawEllipse(ctx, 268, 538, 22, 13, 0, filled, '#D8CFC6', 4.5);

    // Tail fin (behind body)
    ctx.beginPath();
    ctx.moveTo(492, 296);
    ctx.bezierCurveTo(558, 222, 652, 200, 646, 268);
    ctx.quadraticCurveTo(636, 296, 610, 302);
    ctx.quadraticCurveTo(638, 314, 648, 348);
    ctx.bezierCurveTo(656, 412, 558, 384, 492, 316);
    ctx.closePath();
    finish(ctx, filled, '#FF6B4A', 6.5);

    // Top fin
    ctx.beginPath();
    ctx.moveTo(270, 198);
    ctx.bezierCurveTo(300, 128, 405, 118, 446, 196);
    ctx.quadraticCurveTo(368, 206, 270, 198);
    ctx.closePath();
    finish(ctx, filled, '#FF9E44', 6);

    // Bottom fin
    ctx.beginPath();
    ctx.moveTo(356, 404);
    ctx.bezierCurveTo(372, 466, 448, 468, 456, 392);
    ctx.closePath();
    finish(ctx, filled, '#FF9E44', 6);

    // Fish body
    drawEllipse(ctx, 348, 304, 166, 118, 0, filled, '#FFAA3B', 7);

    // Face / gill stripe
    ctx.beginPath();
    ctx.moveTo(286, 202);
    ctx.quadraticCurveTo(324, 304, 286, 408);
    setupStroke(ctx, 5.5);
    ctx.stroke();

    // Decorative wave stripes
    setupStroke(ctx, 5);
    ctx.beginPath();
    ctx.arc(348, 278, 26, -0.75 * Math.PI, -0.25 * Math.PI, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(392, 308, 26, -0.75 * Math.PI, -0.25 * Math.PI, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(352, 342, 26, -0.75 * Math.PI, -0.25 * Math.PI, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(432, 280, 22, -0.75 * Math.PI, -0.25 * Math.PI, false);
    ctx.stroke();

    // Side flipper
    ctx.beginPath();
    ctx.moveTo(318, 318);
    ctx.bezierCurveTo(352, 312, 394, 338, 376, 372);
    ctx.bezierCurveTo(356, 396, 312, 360, 318, 318);
    ctx.closePath();
    finish(ctx, filled, '#FFD45E', 5.5);

    // Cute big eye
    drawCircle(ctx, 240, 276, 24, filled, '#FFFFFF', 5.5);
    drawCircle(ctx, 232, 276, 11, true, '#2D221B', 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(228, 272, 4, 0, Math.PI * 2, false);
    ctx.fill();

    // Cheek blush
    drawEllipse(ctx, 248, 326, 16, 10, 0, filled, '#FF8095', 3.5);

    // Smiling mouth
    ctx.beginPath();
    ctx.arc(204, 320, 20, 0.1 * Math.PI, 0.72 * Math.PI, false);
    setupStroke(ctx, 5.5);
    ctx.stroke();

    // Bubbles
    drawCircle(ctx, 152, 242, 22, filled, '#FFFFFF', 5);
    drawCircle(ctx, 126, 176, 16, filled, '#FFFFFF', 4.5);
    drawCircle(ctx, 170, 134, 26, filled, '#FFFFFF', 5);
    drawCircle(ctx, 226, 86, 14, filled, '#FFFFFF', 4);
  }

  /* ---------------------------------------------------
     Template 3: Bướm Xinh (Pretty Butterfly)
     --------------------------------------------------- */
  function drawButterfly(ctx, filled) {
    if (filled) {
      ctx.fillStyle = '#E8F7FF';
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    }

    // Clouds & soft sky feel
    drawCloud(ctx, 126, 106, 0.78, filled, '#FFFFFF');

    // Bottom flowers
    drawDaisy(ctx, 126, 492, 24, filled, '#FFB3C6', '#FFD93B');
    drawDaisy(ctx, 636, 496, 22, filled, '#A6E1FF', '#FFD93B');
    drawDaisy(ctx, 372, 520, 18, filled, '#FFE066', '#FF884D');

    // Antennae
    setupStroke(ctx, 6);
    ctx.beginPath();
    ctx.moveTo(356, 194);
    ctx.quadraticCurveTo(322, 118, 282, 116);
    ctx.stroke();
    drawCircle(ctx, 276, 118, 12, filled, '#FFD93B', 5);

    ctx.beginPath();
    ctx.moveTo(384, 194);
    ctx.quadraticCurveTo(418, 118, 458, 116);
    ctx.stroke();
    drawCircle(ctx, 464, 118, 12, filled, '#FFD93B', 5);

    // Upper left wing
    ctx.beginPath();
    ctx.moveTo(350, 262);
    ctx.bezierCurveTo(256, 104, 102, 148, 126, 274);
    ctx.bezierCurveTo(138, 326, 264, 328, 350, 300);
    ctx.closePath();
    finish(ctx, filled, '#FF86C8', 7);

    // Upper right wing
    ctx.beginPath();
    ctx.moveTo(390, 262);
    ctx.bezierCurveTo(484, 104, 638, 148, 614, 274);
    ctx.bezierCurveTo(602, 326, 476, 328, 390, 300);
    ctx.closePath();
    finish(ctx, filled, '#FF86C8', 7);

    // Lower left wing
    ctx.beginPath();
    ctx.moveTo(350, 316);
    ctx.bezierCurveTo(232, 318, 166, 386, 212, 444);
    ctx.bezierCurveTo(252, 492, 342, 434, 350, 370);
    ctx.closePath();
    finish(ctx, filled, '#A78BFA', 7);

    // Lower right wing
    ctx.beginPath();
    ctx.moveTo(390, 316);
    ctx.bezierCurveTo(508, 318, 574, 386, 528, 444);
    ctx.bezierCurveTo(488, 492, 398, 434, 390, 370);
    ctx.closePath();
    finish(ctx, filled, '#A78BFA', 7);

    // Wing decorative circles
    drawCircle(ctx, 218, 224, 38, filled, '#FFE066', 5.5);
    drawCircle(ctx, 522, 224, 38, filled, '#FFE066', 5.5);
    drawCircle(ctx, 286, 276, 18, filled, '#7DD3FC', 5);
    drawCircle(ctx, 454, 276, 18, filled, '#7DD3FC', 5);

    drawCircle(ctx, 264, 392, 26, filled, '#6EE7B7', 5.5);
    drawCircle(ctx, 476, 392, 26, filled, '#6EE7B7', 5.5);

    // Body
    drawEllipse(ctx, 370, 338, 28, 114, 0, filled, '#FFCA57', 6.5);
    setupStroke(ctx, 4.5);
    ctx.beginPath();
    ctx.moveTo(346, 294);
    ctx.lineTo(394, 294);
    ctx.moveTo(344, 334);
    ctx.lineTo(396, 334);
    ctx.moveTo(346, 374);
    ctx.lineTo(394, 374);
    ctx.stroke();

    // Head
    drawCircle(ctx, 370, 212, 36, filled, '#FFCA57', 6.5);
    ctx.fillStyle = LINE_COLOR;
    ctx.beginPath();
    ctx.arc(357, 206, 4.8, 0, Math.PI * 2, false);
    ctx.arc(383, 206, 4.8, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(370, 216, 13, 0.18 * Math.PI, 0.82 * Math.PI, false);
    setupStroke(ctx, 4.2);
    ctx.stroke();
  }

  /* ---------------------------------------------------
     Template 4: Tên Lửa Vũ Trụ (Space Rocket)
     --------------------------------------------------- */
  function drawRocket(ctx, filled) {
    if (filled) {
      ctx.fillStyle = '#2B3A67';
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    }

    // Stars
    drawStar(ctx, 110, 122, 24, 10, filled, '#FFE066', 4.5);
    drawStar(ctx, 198, 276, 18, 8, filled, '#FFFFFF', 4);
    drawStar(ctx, 570, 332, 22, 9, filled, '#FFE066', 4.5);
    drawStar(ctx, 146, 456, 20, 8, filled, '#FFD166', 4.5);
    drawStar(ctx, 540, 482, 16, 7, filled, '#FFFFFF', 4);

    // Ringed planet top-left
    ctx.save();
    ctx.translate(158, 178);
    ctx.rotate(-0.32);
    ctx.beginPath();
    ctx.scale(68, 20);
    ctx.arc(0, 0, 1, 0, Math.PI * 2, false);
    ctx.restore();
    finish(ctx, filled, '#FFE08A', 5);
    drawCircle(ctx, 158, 178, 38, filled, '#FF9B71', 5.5);
    // Front arc of ring
    ctx.save();
    ctx.translate(158, 178);
    ctx.rotate(-0.32);
    ctx.beginPath();
    ctx.scale(68, 20);
    ctx.arc(0, 0, 1, 0.08 * Math.PI, 0.92 * Math.PI, false);
    ctx.restore();
    setupStroke(ctx, 5);
    ctx.stroke();

    // Rocket group tilted slightly
    ctx.save();
    ctx.translate(382, 294);
    ctx.rotate(0.28);

    // Outer flame
    ctx.beginPath();
    ctx.moveTo(-48, 138);
    ctx.quadraticCurveTo(-56, 212, 0, 260);
    ctx.quadraticCurveTo(56, 212, 48, 138);
    ctx.closePath();
    finish(ctx, filled, '#FF7B2E', 6);

    // Inner flame
    ctx.beginPath();
    ctx.moveTo(-26, 138);
    ctx.quadraticCurveTo(-28, 184, 0, 214);
    ctx.quadraticCurveTo(28, 184, 26, 138);
    ctx.closePath();
    finish(ctx, filled, '#FFE047', 4.5);

    // Left fin
    ctx.beginPath();
    ctx.moveTo(-66, 36);
    ctx.bezierCurveTo(-126, 56, -138, 124, -108, 148);
    ctx.quadraticCurveTo(-82, 126, -54, 126);
    ctx.closePath();
    finish(ctx, filled, '#E8554E', 6.5);

    // Right fin
    ctx.beginPath();
    ctx.moveTo(66, 36);
    ctx.bezierCurveTo(126, 56, 138, 124, 108, 148);
    ctx.quadraticCurveTo(82, 126, 54, 126);
    ctx.closePath();
    finish(ctx, filled, '#E8554E', 6.5);

    // Rocket body
    ctx.beginPath();
    ctx.moveTo(0, -196);
    ctx.bezierCurveTo(88, -110, 88, 30, 56, 128);
    ctx.lineTo(-56, 128);
    ctx.bezierCurveTo(-88, 30, -88, -110, 0, -196);
    ctx.closePath();
    finish(ctx, filled, '#FFFDF8', 7);

    // Nose cone stripe
    ctx.beginPath();
    ctx.moveTo(0, -196);
    ctx.bezierCurveTo(36, -158, 52, -124, 62, -96);
    ctx.quadraticCurveTo(0, -78, -62, -96);
    ctx.bezierCurveTo(-52, -124, -36, -158, 0, -196);
    ctx.closePath();
    finish(ctx, filled, '#E8554E', 6.5);

    // Bottom engine band
    drawRoundedRect(ctx, -56, 114, 112, 26, 6, filled, '#78899B', 6);

    // Porthole window
    drawCircle(ctx, 0, -10, 42, filled, '#FFD43B', 6);
    drawCircle(ctx, 0, -10, 29, filled, '#8AD8FF', 5.5);

    // Window glint
    if (filled) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-10, -20, 6, 0, Math.PI * 2, false);
      ctx.fill();
    }

    ctx.restore();

    // Smooth crescent moon on right
    var mx = 616, my = 240, mr = 38;
    var a1 = -0.30 * Math.PI, a2 = 0.80 * Math.PI;
    var x1 = mx + Math.cos(a1) * mr, y1 = my + Math.sin(a1) * mr;
    ctx.beginPath();
    ctx.arc(mx, my, mr, a1, a2, false);
    ctx.quadraticCurveTo(mx + 14, my + 8, x1, y1);
    ctx.closePath();
    finish(ctx, filled, '#FFE680', 5);
  }

  /* ---------------------------------------------------
     Template 5: Ô Tô Tí Hon (Cute Little Car)
     --------------------------------------------------- */
  function drawCar(ctx, filled) {
    if (filled) {
      ctx.fillStyle = '#D9F1FF';
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    }

    drawSun(ctx, 110, 102, 34, filled);
    drawCloud(ctx, 360, 96, 0.85, filled, '#FFFFFF');

    // Grass background band
    ctx.beginPath();
    ctx.moveTo(-10, 396);
    ctx.quadraticCurveTo(180, 366, 380, 392);
    ctx.quadraticCurveTo(580, 412, 770, 376);
    ctx.lineTo(770, 580);
    ctx.lineTo(-10, 580);
    ctx.closePath();
    finish(ctx, filled, '#91DA74', 6);

    // Road
    ctx.beginPath();
    ctx.moveTo(-10, 430);
    ctx.lineTo(770, 430);
    ctx.lineTo(770, 540);
    ctx.lineTo(-10, 540);
    ctx.closePath();
    finish(ctx, filled, '#7D8794', 6);

    // Road dashes
    drawRoundedRect(ctx, 48, 496, 76, 16, 6, filled, '#FFE066', 4);
    drawRoundedRect(ctx, 210, 496, 76, 16, 6, filled, '#FFE066', 4);
    drawRoundedRect(ctx, 466, 496, 76, 16, 6, filled, '#FFE066', 4);
    drawRoundedRect(ctx, 626, 496, 76, 16, 6, filled, '#FFE066', 4);

    // Bush on left behind road (single clean contour)
    ctx.beginPath();
    ctx.moveTo(34, 430);
    ctx.quadraticCurveTo(32, 396, 68, 394);
    ctx.quadraticCurveTo(96, 364, 130, 394);
    ctx.quadraticCurveTo(158, 398, 156, 430);
    ctx.closePath();
    finish(ctx, filled, '#4CAF50', 5.5);

    // Exhaust puffs trailing behind car
    drawCircle(ctx, 642, 396, 14, filled, '#FFFFFF', 4);
    drawCircle(ctx, 676, 376, 19, filled, '#FFFFFF', 4);

    // Car cabin roof
    ctx.beginPath();
    ctx.moveTo(216, 314);
    ctx.bezierCurveTo(240, 212, 312, 188, 396, 188);
    ctx.bezierCurveTo(486, 188, 534, 224, 558, 314);
    ctx.closePath();
    finish(ctx, filled, '#FF6B57', 7);

    // Front window
    ctx.beginPath();
    ctx.moveTo(248, 304);
    ctx.bezierCurveTo(266, 232, 314, 212, 378, 212);
    ctx.lineTo(378, 304);
    ctx.closePath();
    finish(ctx, filled, '#A6E5FF', 5.5);

    // Rear window
    ctx.beginPath();
    ctx.moveTo(398, 212);
    ctx.bezierCurveTo(466, 212, 504, 238, 524, 304);
    ctx.lineTo(398, 304);
    ctx.closePath();
    finish(ctx, filled, '#A6E5FF', 5.5);

    // Car lower body
    ctx.beginPath();
    ctx.moveTo(148, 418);
    ctx.quadraticCurveTo(136, 326, 214, 310);
    ctx.lineTo(562, 310);
    ctx.quadraticCurveTo(618, 320, 614, 418);
    ctx.closePath();
    finish(ctx, filled, '#FF6B57', 7);

    // Stripe
    drawRoundedRect(ctx, 152, 356, 458, 18, 6, filled, '#FFE066', 4.5);

    // Headlight
    drawEllipse(ctx, 166, 344, 16, 22, -0.1, filled, '#FFF3A1', 5);

    // Door handle
    drawRoundedRect(ctx, 416, 332, 28, 10, 5, filled, '#FFFDF8', 4);

    // Front wheel
    drawCircle(ctx, 250, 424, 54, filled, '#3D444E', 7);
    drawCircle(ctx, 250, 424, 28, filled, '#E8EEF5', 5.5);
    drawCircle(ctx, 250, 424, 10, filled, '#98A4B3', 4);

    // Rear wheel
    drawCircle(ctx, 506, 424, 54, filled, '#3D444E', 7);
    drawCircle(ctx, 506, 424, 28, filled, '#E8EEF5', 5.5);
    drawCircle(ctx, 506, 424, 10, filled, '#98A4B3', 4);
  }

  /* ---------------------------------------------------
     Template 6: Hoa Mặt Trời (Smiling Sunflower)
     --------------------------------------------------- */
  function drawFlower(ctx, filled) {
    if (filled) {
      ctx.fillStyle = '#E5F7FF';
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    }

    drawSun(ctx, 108, 96, 32, filled);
    drawCloud(ctx, 250, 76, 0.62, filled, '#FFFFFF');

    // Ground strip
    ctx.beginPath();
    ctx.moveTo(-10, 500);
    ctx.quadraticCurveTo(380, 480, 770, 500);
    ctx.lineTo(770, 580);
    ctx.lineTo(-10, 580);
    ctx.closePath();
    finish(ctx, filled, '#8AD86B', 6);

    // Stem
    drawRoundedRect(ctx, 366, 260, 28, 168, 10, filled, '#4DBB5E', 6);

    // Left leaf
    ctx.beginPath();
    ctx.moveTo(368, 362);
    ctx.bezierCurveTo(286, 300, 212, 326, 224, 372);
    ctx.bezierCurveTo(238, 418, 316, 412, 368, 382);
    ctx.closePath();
    finish(ctx, filled, '#63CE68', 6);

    // Right leaf
    ctx.beginPath();
    ctx.moveTo(392, 344);
    ctx.bezierCurveTo(476, 284, 548, 312, 536, 358);
    ctx.bezierCurveTo(522, 404, 444, 398, 392, 368);
    ctx.closePath();
    finish(ctx, filled, '#63CE68', 6);

    // Terracotta pot
    ctx.beginPath();
    ctx.moveTo(298, 424);
    ctx.lineTo(462, 424);
    ctx.lineTo(440, 530);
    ctx.lineTo(320, 530);
    ctx.closePath();
    finish(ctx, filled, '#DF7A4E', 6.5);
    drawRoundedRect(ctx, 282, 404, 196, 32, 10, filled, '#EC8E63', 6.5);

    // Pot decorative stripe
    ctx.beginPath();
    ctx.moveTo(310, 474);
    ctx.lineTo(450, 474);
    setupStroke(ctx, 5);
    ctx.stroke();

    // 8 plump petals around (380, 206)
    var i, a, px, py;
    for (i = 0; i < 8; i++) {
      a = (i / 8) * Math.PI * 2;
      px = 380 + Math.cos(a) * 86;
      py = 206 + Math.sin(a) * 86;
      drawEllipse(ctx, px, py, 44, 28, a, filled, '#FFD93B', 6);
    }

    // Smiling center
    drawCircle(ctx, 380, 206, 62, filled, '#FF9E44', 6.5);
    ctx.fillStyle = LINE_COLOR;
    ctx.beginPath();
    ctx.arc(360, 196, 6.5, 0, Math.PI * 2, false);
    ctx.arc(400, 196, 6.5, 0, Math.PI * 2, false);
    ctx.fill();
    drawEllipse(ctx, 344, 214, 11, 7, 0, filled, '#FF7D90', 3);
    drawEllipse(ctx, 416, 214, 11, 7, 0, filled, '#FF7D90', 3);
    ctx.beginPath();
    ctx.arc(380, 208, 22, 0.16 * Math.PI, 0.84 * Math.PI, false);
    setupStroke(ctx, 5);
    ctx.stroke();

    // Little happy bee on left
    drawEllipse(ctx, 186, 220, 14, 22, -0.5, filled, '#FFFFFF', 4);
    drawEllipse(ctx, 212, 220, 14, 22, 0.5, filled, '#FFFFFF', 4);
    drawEllipse(ctx, 198, 248, 26, 18, 0, filled, '#FFE047', 5);
    setupStroke(ctx, 5);
    ctx.beginPath();
    ctx.moveTo(192, 232);
    ctx.lineTo(192, 264);
    ctx.moveTo(206, 232);
    ctx.lineTo(206, 264);
    ctx.stroke();
    ctx.fillStyle = LINE_COLOR;
    ctx.beginPath();
    ctx.arc(180, 245, 3.2, 0, Math.PI * 2, false);
    ctx.fill();
  }

  global.COLORING_TEMPLATES = [
    { id: 'house', name: 'Ngôi Nhà Nhỏ', draw: drawHouse },
    { id: 'fish', name: 'Cá Vàng Vui Vẻ', draw: drawFish },
    { id: 'butterfly', name: 'Bướm Xinh', draw: drawButterfly },
    { id: 'rocket', name: 'Tên Lửa Vũ Trụ', draw: drawRocket },
    { id: 'car', name: 'Ô Tô Tí Hon', draw: drawCar },
    { id: 'flower', name: 'Hoa Mặt Trời', draw: drawFlower }
  ];
  global.CANVAS_BASE_W = BASE_W;
  global.CANVAS_BASE_H = BASE_H;
}(window));
