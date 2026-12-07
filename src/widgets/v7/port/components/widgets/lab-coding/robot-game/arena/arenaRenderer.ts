import { ArenaState } from '../types';

export function drawArena(ctx: CanvasRenderingContext2D, state: ArenaState) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(57, 255, 20, 0.05)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  if (state.projectiles) {
    state.projectiles.forEach(proj => {
      ctx.save();
      ctx.shadowColor = proj.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  state.goals.forEach(goal => {
    if (!goal.collected) {
      ctx.save();
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  state.hazards.forEach(hz => {
    ctx.save();
    ctx.fillStyle = hz.type === 'mine' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(56, 189, 248, 0.15)';
    ctx.strokeStyle = hz.type === 'mine' ? '#ef4444' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hz.type === 'mine' ? '#ef4444' : '#38bdf8';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(hz.type === 'mine' ? '⚠️ MINE' : '🧲 TRAP', hz.x, hz.y + 3);
    ctx.restore();
  });

  state.obstacles.forEach(obs => {
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(obs.x, obs.y);
    ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
    ctx.stroke();
    ctx.restore();
  });

  state.robots.forEach(bot => {
    ctx.save();
    ctx.translate(bot.x, bot.y);
    ctx.rotate(bot.angle);

    if (bot.isDestroyed) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.beginPath();
      ctx.arc(0, 0, bot.radius + 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('💥 DECOMMISSIONED', 0, -20);
      ctx.restore();
      return;
    }

    if (bot.shieldActive) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, bot.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.shadowColor = bot.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = bot.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;

    if (bot.chassis === 'tank') {
      ctx.fillRect(-14, -18, 8, 36);
      ctx.fillRect(6, -18, 8, 36);
      ctx.fillRect(-10, -12, 20, 24);
    } else if (bot.chassis === 'hover') {
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(-12, -12, 24, 24);
    }

    if (bot.weapon === 'laser') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, -3, 16, 6);
      ctx.fillStyle = bot.color;
      ctx.fillRect(14, -2, 8, 4);
    } else if (bot.weapon === 'saw') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(14, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(10, -10);
      ctx.lineTo(22, 0);
      ctx.lineTo(10, 10);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(bot.x - 20, bot.y - bot.radius - 14, 40, 5);
    const hpPct = Math.max(0, bot.health / bot.maxHealth);
    ctx.fillStyle = hpPct > 0.5 ? '#39ff14' : hpPct > 0.25 ? '#fbbf24' : '#ef4444';
    ctx.fillRect(bot.x - 20, bot.y - bot.radius - 14, 40 * hpPct, 5);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(bot.name, bot.x, bot.y - bot.radius - 18);
    ctx.restore();
  });
}
