import { ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {}

export function Avatar({ className, alt, ...props }: AvatarProps) {
  return <img className={cn('rounded-full object-cover', className)} alt={alt} {...props} />;
}
