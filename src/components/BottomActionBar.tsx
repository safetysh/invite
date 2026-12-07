import { CalendarPlus, Share2 } from 'lucide-react';
import type { PartyConfig } from '../config/partyConfig';
import { shareInvitationLink } from '../utils/clipboardAndMaps';
import { downloadIcsFile } from '../utils/dateAndCalendar';

interface BottomActionBarProps {
  config: PartyConfig;
  onToast: (message: string) => void;
}

export function BottomActionBar({ config, onToast }: BottomActionBarProps) {
  const handleSaveCalendar = () => {
    const ok = downloadIcsFile(config);
    onToast(
      ok
        ? '일정 파일(.ics)을 다운로드했습니다. 캘린더에 등록해 주세요.'
        : '행사 일시 형식을 확인해 주세요. (partyConfig.ts)',
    );
  };

  const handleShareLink = async () => {
    const result = await shareInvitationLink(config.EVENT_TITLE, config.EVENT_SUBTITLE);
    if (result === 'copied') {
      onToast('초대장 링크가 복사되었습니다. 카카오톡에 붙여넣어 공유하세요.');
    } else if (result === 'shared') {
      onToast('초대장 공유가 완료되었습니다.');
    } else if (result === 'failed') {
      onToast('링크 복사에 실패했습니다. 주소창에서 URL을 복사해 주세요.');
    }
  };

  return (
    <div
      className="bar-enter fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[430px] border-t px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md md:sticky md:inset-x-auto md:bottom-0 md:rounded-b-[28px]"
      style={{
        backgroundColor: 'var(--bar-bg)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleSaveCalendar}
          className="pressable text-body flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 font-semibold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            outlineColor: 'var(--accent-primary)',
          }}
        >
          <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>일정 저장</span>
        </button>

        <button
          type="button"
          onClick={handleShareLink}
          className="pressable text-body flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 font-bold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-on-primary)',
            outlineColor: 'var(--accent-primary)',
          }}
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>초대장 공유</span>
        </button>
      </div>
    </div>
  );
}
