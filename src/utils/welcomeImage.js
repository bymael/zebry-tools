import { createCanvas, loadImage } from 'canvas';

export async function generateWelcomeImage({
  username,
  avatarURL,
  footerUser,
  footerAvatarURL,
  backgroundURL,
}) {
  const width = 800;
  const height = 300;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  if (backgroundURL) {
    try {
      const bg = await loadImage(backgroundURL);
      ctx.drawImage(bg, 0, 0, width, height);
    } catch {
      ctx.fillStyle = '#2b2d31';
      ctx.fillRect(0, 0, width, height);
    }
  } else {
    ctx.fillStyle = '#2b2d31';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, width, height);

  const avatarSize = 120;
  const avatarX = 60;
  const avatarY = (height - avatarSize) / 2;
  try {
    const avatar = await loadImage(avatarURL);
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, avatarX, avatarY, avatarSize, avatarSize);
    ctx.restore();
  } catch {}

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(username, avatarX + avatarSize + 30, height / 2 - 10);

  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#cccccc';
  ctx.fillText('Bienvenue sur le serveur !', avatarX + avatarSize + 30, height / 2 + 30);

  if (footerUser && footerAvatarURL) {
    const footerAvatarSize = 30;
    const footerX = width - 60;
    const footerY = height - 50;

    try {
      const fAvatar = await loadImage(footerAvatarURL);
      ctx.save();
      ctx.beginPath();
      ctx.arc(footerX - footerAvatarSize / 2, footerY, footerAvatarSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(fAvatar, footerX - footerAvatarSize, footerY - footerAvatarSize / 2, footerAvatarSize, footerAvatarSize);
      ctx.restore();
    } catch {}

    ctx.fillStyle = '#ffffff';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(footerUser, footerX - footerAvatarSize - 10, footerY + 5);
  }

  return canvas.toBuffer();
}