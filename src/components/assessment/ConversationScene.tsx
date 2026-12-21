import { Mail, MessageSquare, Presentation, Users } from 'lucide-react';
import type { ConversationVisualData } from '../../types/visualization';

interface ConversationSceneProps {
  data: ConversationVisualData;
}

const SETTING_ICON = {
  classroom: Presentation,
  meeting: Users,
  email: Mail,
  review: MessageSquare,
  workshop: Users,
};

export function ConversationScene({ data }: ConversationSceneProps) {
  const Icon = SETTING_ICON[data.setting] ?? MessageSquare;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
          <Icon className="h-4 w-4" /> {data.contextLabel}
        </span>
      </div>

      {/* Participants strip */}
      <div className="flex flex-wrap gap-2">
        {data.participants.map((p, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 rounded-full border border-slate-700 bg-space-950 px-3 py-1 text-[11px]"
          >
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            <span className="font-semibold text-white">{p.name}</span>
            <span className="text-slate-400">· {p.role}</span>
          </div>
        ))}
      </div>

      {/* Speech / Message Bubbles */}
      <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-space-950/90 p-4">
        {data.messages.map((msg, idx) => {
          const isYou = msg.role === 'presenter' || msg.role === 'sender';
          return (
            <div key={idx} className={`flex flex-col ${isYou ? 'items-end' : 'items-start'}`}>
              <span className="mb-1 text-[10px] font-semibold text-slate-400">
                {msg.speaker}
              </span>
              <div
                className={`max-w-[90%] rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                  isYou
                    ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-50'
                    : 'border-violet-500/35 bg-violet-500/10 text-slate-100'
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
