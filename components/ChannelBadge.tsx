import { Badge } from '@/components/ui/badge';
import { Mail, MessageSquare, Phone, Twitter, Facebook } from 'lucide-react';

type Channel = 'SMS' | 'WHATSAPP' | 'EMAIL' | 'VOICE' | 'TWITTER' | 'FACEBOOK';

interface ChannelBadgeProps {
  channel: Channel;
  className?: string;
}

const channelConfig = {
  SMS: {
    icon: Phone,
    label: 'SMS',
    color: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
  },
  WHATSAPP: {
    icon: MessageSquare,
    label: 'WhatsApp',
    color: 'bg-green-100 text-green-700 hover:bg-green-200',
  },
  EMAIL: {
    icon: Mail,
    label: 'Email',
    color: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
  },
  VOICE: {
    icon: Phone,
    label: 'Voice',
    color: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
  },
  TWITTER: {
    icon: Twitter,
    label: 'Twitter',
    color: 'bg-sky-100 text-sky-700 hover:bg-sky-200',
  },
  FACEBOOK: {
    icon: Facebook,
    label: 'Facebook',
    color: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200',
  },
};

export function ChannelBadge({ channel, className }: ChannelBadgeProps) {
  const config = channelConfig[channel];
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} ${className} flex items-center gap-1`} variant="secondary">
      <Icon className="w-3 h-3" />
      <span className="text-xs font-medium">{config.label}</span>
    </Badge>
  );
}
