import { memo } from 'react';
import { rpc, useSlice } from '../../core';
import type { ChatGateNoteView } from '../../core/gen/rpc';
import { useT } from '../../i18n';
import { LockIcon, Modal, PauseIcon, ShieldAlertIcon } from '../../ui';

function GateBody({ note }: { note: ChatGateNoteView }) {
  const t = useT();
  if (note.gate === 'locked' || note.gate === 'room_host')
    return <h3>{t('chMedGateRoomOffTitle')}</h3>;
  if (note.gate === 'paused') {
    return (
      <div data-ui="chat-gate-note" className="ch-gate-note">
        <div className="ch-gate-note__head">
          <PauseIcon size={15} />
          <h3>{t('chMedGatePausedTitle')}</h3>
        </div>
        <p>{t('chMedGatePausedDesc')}</p>
      </div>
    );
  }
  if (note.gate === 'room_mods') {
    return (
      <div data-ui="chat-gate-note" className="ch-gate-note">
        <div className="ch-gate-note__head">
          <ShieldAlertIcon size={16} />
          <h3>{t('chMedGateRoomModsTitle')}</h3>
        </div>
        <p>{t('chMedGateRoomModsDesc')}</p>
      </div>
    );
  }
  return (
    <div data-ui="chat-gate-note" className="ch-gate-note">
      <div className="ch-gate-note__head">
        <LockIcon size={16} />
        <h3>{t('chMedGateRoomOffTitle')}</h3>
      </div>
      <p>{note.roomHost ? t('chMedGateRoomOffSelf') : t('chMedGateRoomOffDesc')}</p>
    </div>
  );
}

export const GateNoteHost = memo(function GateNoteHost() {
  const t = useT();
  const note = useSlice('ui.chat_media_overlays', (o) => o?.gateNote ?? null);
  if (!note) return null;

  const close = () => void rpc('ui.chat_gate_close').catch(() => {});

  return (
    <Modal open onClose={close} closeLabel={t('close')} width={360}>
      <GateBody note={note} />
    </Modal>
  );
});
