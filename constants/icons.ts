import {
  Book,
  ChevronDown,
  Highlighter,
  MessageSquareText,
  Users,
  LucideIcon,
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
  Book: makeNativeWindIcon(Book),
  ChevronDown: makeNativeWindIcon(ChevronDown),
  Highlighter: makeNativeWindIcon(Highlighter),
  Users: makeNativeWindIcon(Users),
  MessageSquareText: makeNativeWindIcon(MessageSquareText),
};

export type IconName = keyof typeof Icons;
