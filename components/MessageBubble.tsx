import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ChannelBadge } from './ChannelBadge';
import { Check, CheckCheck, Clock, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type MessageStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'QUEUED';
type MessageDirection = 'INBOUND' | 'OUTBOUND';

interface MessageBubbleProps {
  body: string;
  direction: MessageDirection;
  channel: string;
  status?: MessageStatus;
  timestamp: Date | string;
  senderName?: string;
  className?: string;
}

const StatusIcon = ({ status }: { status?: MessageStatus }) => {
  switch (status) {
    case 'DELIVERED':
      return <CheckCheck className="w-3 h-3 text-blue-500" />;
    case 'READ':
      return <CheckCheck className="w-3 h-3 text-blue-600" />;
    case 'SENT':
      return <Check className="w-3 h-3 text-gray-500" />;
    case 'PENDING':
    case 'QUEUED':
      return <Clock className="w-3 h-3 text-gray-400" />;
    case 'FAILED':
      return <XCircle className="w-3 h-3 text-red-500" />;
    default:
      return null;
  }
};

export function MessageBubble({
  body,
  direction,
  channel,
  status,
  timestamp,
  senderName,
  className,
}: MessageBubbleProps) {
  const isOutbound = direction === 'OUTBOUND';
  const time = new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div
      className={cn(
        'flex gap-3 mb-4',
        isOutbound ? 'flex-row-reverse' : 'flex-row',
        className
      )}
    >
      {/* Avatar */}
      {!isOutbound && (
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarFallback className="text-xs bg-gray-200 text-gray-700">
            {senderName?.[0]?.toUpperCase() || 'C'}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Message Content */}
      <div
        className={cn(
          'flex flex-col max-w-[75%] sm:max-w-[60%]',
          isOutbound ? 'items-end' : 'items-start'
        )}
      >
        {/* Sender Name (for inbound) */}
        {!isOutbound && senderName && (
          <span className="text-xs text-gray-600 mb-1 px-1">{senderName}</span>
        )}

        {/* Message Bubble */}
        <div
          className={cn(
            'rounded-2xl px-4 py-2.5 shadow-sm',
            isOutbound
              ? 'bg-blue-600 text-white rounded-tr-sm'
              : 'bg-white border border-gray-200 text-gray-900 rounded-tl-sm'
          )}
        >
          <p className="text-sm whitespace-pre-wrap break-words">{body}</p>
        </div>

        {/* Metadata */}
        <div
          className={cn(
            'flex items-center gap-2 mt-1 px-1',
            isOutbound ? 'flex-row-reverse' : 'flex-row'
          )}
        >
          <span className="text-xs text-gray-500">{time}</span>
          {isOutbound && status && <StatusIcon status={status} />}
          <ChannelBadge channel={channel as any} className="text-[10px]" />
        </div>
      </div>
    </div>
  );
}
