import {
  ArrowRight,
  Bell,
  Book,
  BookA,
  ChevronDown,
  Edit,
  Languages,
  LogOut,
  MessageSquareText,
  Highlighter,
  Users,
  LucideIcon,
  Palette,
  RotateCcw,
  SunMoon,
} from 'lucide-react-native';
import { cssInterop } from 'nativewind';

export const makeNativeWindIcon = (Icon: LucideIcon) => {
  return cssInterop(Icon, {
    className: {
      target: 'style',
      nativeStyleToProp: { height: true, width: true },
    },
  }) as LucideIcon;
};

export const Icons = {
  MessageSquareText: makeNativeWindIcon(MessageSquareText),
  Highlighter: makeNativeWindIcon(Highlighter),
  Users: makeNativeWindIcon(Users),
  LogOut: makeNativeWindIcon(LogOut),
  ArrowRight: makeNativeWindIcon(ArrowRight),
  Bell: makeNativeWindIcon(Bell),
  Edit: makeNativeWindIcon(Edit),
  Palette: makeNativeWindIcon(Palette),
  RotateCcw: makeNativeWindIcon(RotateCcw),
  SunMoon: makeNativeWindIcon(SunMoon),
  Languages: makeNativeWindIcon(Languages),
  ChevronDown: makeNativeWindIcon(ChevronDown),
  BookA: makeNativeWindIcon(BookA),
  Book: makeNativeWindIcon(Book),
};

export type IconName = keyof typeof Icons;
