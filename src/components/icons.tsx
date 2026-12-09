import type { ComponentType } from 'react';
import {
  Aperture, Bell, BookOpen, Bot, Brush, Camera, Check, Clock, Cloud, Code, Coffee, Crown, Cpu, Crop,
  Diamond, Eye, Film, Flag, Flame, Flower2, Folder, Gamepad2, Gem, Ghost, Gift, Globe, Headphones, Heart,
  Image, Key, Layers, Leaf, Lightbulb, Lock, Map, Mic, Mountain, Music, Palette, PartyPopper, PenTool,
  Pizza, Plane, Rocket, Scissors, Search, Settings, Shield, Shirt, ShoppingBag, SlidersHorizontal, Smile,
  Snowflake, Sparkles, Star, Sun, Tag, Target, Terminal, Trophy, Tv, User, Users, Video, Wand2, Waves, Wind, Zap,
} from 'lucide-react';

export const ICONS: Record<string, ComponentType<{ size?: number }>> = {
  Aperture, Bell, BookOpen, Bot, Brush, Camera, Check, Clock, Cloud, Code, Coffee, Crown, Cpu, Crop,
  Diamond, Eye, Film, Flag, Flame, Flower2, Folder, Gamepad2, Gem, Ghost, Gift, Globe, Headphones, Heart,
  Image, Key, Layers, Leaf, Lightbulb, Lock, Map, Mic, Mountain, Music, Palette, PartyPopper, PenTool,
  Pizza, Plane, Rocket, Scissors, Search, Settings, Shield, Shirt, ShoppingBag, SlidersHorizontal, Smile,
  Snowflake, Sparkles, Star, Sun, Tag, Target, Terminal, Trophy, Tv, User, Users, Video, Wand2, Waves, Wind, Zap,
};

export const ICON_NAMES = Object.keys(ICONS);

export function PresetIcon({ name, size = 20 }: { name: string; size?: number }) {
  const Cmp = ICONS[name];
  if (Cmp) return <Cmp size={size} />;
  return <span style={{ fontSize: size, lineHeight: 1 }}>{name}</span>;
}
