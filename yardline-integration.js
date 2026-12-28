// Yardline — Modular Integration Layer
// Ties WEAPON_CATALOG, WEAPON_BUILDERS / loadWeaponModel, SoundManager, ReloadController, and WebSocket events together.
import {
  WEAPON_CATALOG,
  WEAPON_LIST,
  WEAPON_CATEGORIES,
  getWeaponById,
  getWeaponsByCategory,
} from './weapons-catalog.js';
import {
  WEAPON_BUILDERS,
  loadWeaponModel,
  clearWeaponModelCache,
  auditWeaponCoverage,
  setGltfLoader,
} from './weapon-models.js';
import { soundManager, SoundManager } from './sound-manager.js';
import { ReloadController, RELOAD_STAGE_ORDER, RELOAD_STAGE_LABELS } from './reload-controller.js';

export {
  WEAPON_CATALOG,
  WEAPON_LIST,
  WEAPON_CATEGORIES,
  WEAPON_BUILDERS,
  SoundManager,
  soundManager,
  ReloadController,
  RELOAD_STAGE_ORDER,
  RELOAD_STAGE_LABELS,
  getWeaponById,
  getWeaponsByCategory,
  loadWeaponModel,
  clearWeaponModelCache,
  auditWeaponCoverage,
  setGltfLoader,
};

export function createYardlineSystems(deps = {}) {
  const reloadCtrl = new ReloadController({
    sound: soundManager,
    onNetEvent: deps.onNetEvent,
    onHudSync: deps.onHudSync,
    onAmmoCommit: deps.onAmmoCommit,
  });

  return {
    catalog: WEAPON_CATALOG,
    builders: WEAPON_BUILDERS,
    soundManager,
    reloadCtrl,
    loadWeaponModel,
    audit: () => auditWeaponCoverage(WEAPON_CATALOG),
    handleRemoteEvent(msg, remotePlayer, listenerPos, listenerYaw) {
      if (!msg || !remotePlayer) return;
      const wid = msg.weapon_id || msg.weaponId;
      const d = Math.hypot(remotePlayer.renderPos.x - listenerPos.x, remotePlayer.renderPos.z - listenerPos.z);
      const pan = d > 0.1
        ? ((remotePlayer.renderPos.x - listenerPos.x) * Math.cos(listenerYaw) -
            (remotePlayer.renderPos.z - listenerPos.z) * Math.sin(listenerYaw)) / d
        : 0;
      if (msg.type === 'reload_start') {
        remotePlayer.reloading = true;
        remotePlayer.reloadStage = 'MAG_OUT';
        if (wid) remotePlayer.weaponId = wid;
        if (d < 22) {
          const eid = `remote:${remotePlayer.id || 'rp'}`;
          const res = soundManager.playWeaponSound(wid || 'ak47', 'reload', { vol: Math.max(0.08, 0.45 - d / 35), pan, emitterId: eid, isLocal: false });
          if (res !== 'buffer') {
            soundManager.playWeaponSound(wid || 'ak47', 'mag_out', { vol: Math.max(0.08, 0.45 - d / 35), pan, emitterId: eid, isLocal: false });
          }
        }
      } else if (msg.type === 'reload_cancel') {
        remotePlayer.reloading = false;
        remotePlayer.reloadStage = 'IDLE';
        soundManager.stopWeaponReload(wid || remotePlayer.weaponId || 'ak47', `remote:${remotePlayer.id || 'rp'}`);
      } else if (msg.type === 'reload_complete') {
        remotePlayer.reloading = false;
        remotePlayer.reloadStage = 'IDLE';
        if (d < 20 && !soundManager.hasReloadBuffer(wid || remotePlayer.weaponId || 'ak47')) {
          soundManager.playWeaponSound(wid || 'ak47', 'mag_in', { vol: Math.max(0.08, 0.4 - d / 35), pan, emitterId: `remote:${remotePlayer.id || 'rp'}`, isLocal: false });
        }
      }
    },
  };
}
