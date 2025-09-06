'use client';

import { useEffect, useRef, ReactNode } from 'react';

interface SpaceBackgroundProps {
  children: ReactNode;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  speed: number;
}

export default function StarryBackground({ children }: SpaceBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布大小为窗口大小
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // 创建星星
    const stars: Star[] = [];
    const starCount = Math.min(100, Math.floor((window.innerWidth * window.innerHeight) / 10000));

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.3,
        speed: Math.random() * 0.05 + 0.01,
      });
    }

    // 绘制星星和连线
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 绘制星星
      stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();

        // 移动星星
        star.y -= star.speed;

        // 如果星星移出画布顶部，将其重置到底部
        if (star.y < -10) {
          star.y = canvas.height + 10;
          star.x = Math.random() * canvas.width;
        }
      });

      // 绘制连线
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 0.3;

      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const star1 = stars[i];
          const star2 = stars[j];

          const distance = Math.sqrt(
            Math.pow(star1.x - star2.x, 2) + Math.pow(star1.y - star2.y, 2)
          );

          // 只连接距离较近的星星
          if (distance < 150) {
            ctx.beginPath();
            ctx.moveTo(star1.x, star1.y);
            ctx.lineTo(star2.x, star2.y);

            // 距离越远，线条越透明
            const opacity = 0.1 * (1 - distance / 150);
            ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    };

    const animationId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* 简约深色背景 */}
      <div className="fixed inset-0 bg-gradient-to-b from-black via-gray-900 to-gray-800"></div>

      {/* 星空背景 */}
      <canvas ref={canvasRef} className="fixed inset-0 z-0 bg-transparent pointer-events-none" />

      {/* 微妙的光效 - 保留一些光晕效果 */}
      {/* <div className="fixed inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-blue-500 rounded-full mix-blend-soft-light filter blur-[180px]"></div>
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-indigo-500 rounded-full mix-blend-soft-light filter blur-[150px]"></div>
        <div className="absolute top-1/2 right-1/3 w-[500px] h-[500px] bg-sky-400 rounded-full mix-blend-soft-light filter blur-[160px] opacity-30"></div>
      </div> */}

      {/* 主要内容 */}
      <div className="relative min-h-screen">{children}</div>
    </div>
  );
}
