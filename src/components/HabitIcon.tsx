import React from 'react'
import {
  Droplets,
  BookOpen,
  Activity,
  Flame,
  Dumbbell,
  Coffee,
  Heart,
  Smile,
  Moon,
  Laptop,
  CheckCircle2,
  Sparkles,
  Target,
  type LucideIcon
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  Droplets,
  BookOpen,
  Activity,
  Flame,
  Dumbbell,
  Coffee,
  Heart,
  Smile,
  Moon,
  Laptop,
  CheckCircle2,
  Sparkles,
  Target,
}

export const AVAILABLE_ICONS = Object.keys(ICON_MAP)

interface HabitIconProps {
  name: string
  className?: string
  style?: React.CSSProperties
}

export const HabitIcon: React.FC<HabitIconProps> = ({ name, className = 'w-5 h-5', style }) => {
  const IconComponent = ICON_MAP[name] || Sparkles
  return <IconComponent className={className} style={style} />
}
