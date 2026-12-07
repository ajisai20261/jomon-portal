// =========================================================================
// demo.js : 紹介動画撮影専用デモモード（URLパラメータ ?demo=xxx 指定時のみ起動）
// 通常プレイ時は isActive() が false を返し、一切の副作用を起こしません。
// =========================================================================
window.JomonDemo = (() => {
  const VALID_PRESETS = ['kaishin', 'akahoya', 'middle', 'boss'];

  function parseParams() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const rawDemo = (sp.get('demo') || '').trim().toLowerCase();
      const preset = VALID_PRESETS.includes(rawDemo) ? rawDemo : null;
      const hud = (sp.get('hud') || '').trim().toLowerCase();
      return { preset, hud };
    } catch (_) {
      return { preset: null, hud: '' };
    }
  }

  const CFG = parseParams();
  const ACTIVE = Boolean(CFG.preset);

  let smoothVx = 0.7;
  let smoothVy = 0.2;
  let wanderAng = Math.random() * Math.PI * 2;
  let wanderTimer = 0;
  let modalWatchTimer = null;
  let autoPickPending = false;

  function isActive() {
    return ACTIVE;
  }

  function getPresetName() {
    return CFG.preset;
  }

  function applyHudMode() {
    if (!ACTIVE || CFG.hud !== 'minimal') return;
    if (document.getElementById('jomonDemoMinimalHudStyle')) return;
    const style = document.createElement('style');
    style.id = 'jomonDemoMinimalHudStyle';
    style.textContent = `
      #minimapWrap, #muteBtn, #speedBtn, #pauseBtn, #bigMapBtn, #doguQuickBtn,
      .hud-right-btns, .ctrl-hint, #hudControls {
        opacity: 0.12 !important;
        pointer-events: none !important;
      }
      .hud-top {
        opacity: 0.72 !important;
      }
    `;
    document.head.appendChild(style);
  }

  function findMuraCoords(preferredIds) {
    const JD = window.JomonData;
    if (!JD || !Array.isArray(JD.MURAS)) return null;
    for (const id of preferredIds) {
      const m = JD.MURAS.find((x) => x.id === id);
      if (m) return { x: m.nx * JD.WORLD_SIZE, y: m.ny * JD.WORLD_SIZE, mura: m };
    }
    return null;
  }

  function applyPreset(state, helpers) {
    if (!ACTIVE || !state) return;
    const JD = window.JomonData;
    const p = state.player;
    state.isDemoMode = true;

    applyHudMode();

    const preset = CFG.preset;
    const doguDefs = (JD && Array.isArray(JD.DOGU_DEFS)) ? JD.DOGU_DEFS : [];
    const pickDogu = (idx, lv) => {
      const def = doguDefs[Math.min(idx, Math.max(0, doguDefs.length - 1))];
      return def ? { ...def, lv, timer: 0.6 } : null;
    };

    if (preset === 'kaishin') {
      // 縄文前期・縄文海進（210秒付近／関東沿岸スタート）
      state.elapsed = 210;
      state.earlyWarned = true;
      state.kaishinWarned = false;
      state.rush180Done = true;
      state.bossIndex = 1;
      const loc = findMuraCoords(['mizuko', 'kasori', 'ubayama']);
      if (loc) {
        p.x = loc.x + 120;
        p.y = loc.y + 80;
      }
      p.lv = 9;
      p.nextXp = 22;
      p.maxHp = 220;
      p.hp = 220;
      p.spd = 310;
      p.atkMult = 1.55;
      p.weapons.spear = 4;
      p.weapons.bow = 3;
      p.weapons.doki = 3;
      p.weapons.canoe_gear = 3;
      p.weapons.boots = 2;
      p.weapons.armor = 2;
      p.portableCanoeFuel = 20;
      p.dogu = pickDogu(0, 2);
    } else if (preset === 'akahoya') {
      // 鬼界アカホヤ大噴火（465秒付近／九州スタート）
      state.elapsed = 465;
      state.earlyWarned = true;
      state.kaishinWarned = true;
      state.akahoyaWarned = false;
      state.rush180Done = true;
      state.rush420Done = true;
      state.bossIndex = 2;
      const loc = findMuraCoords(['ueno', 'higashimyo', 'nabatake']);
      if (loc) {
        p.x = loc.x + 140;
        p.y = loc.y - 90;
      }
      p.lv = 16;
      p.nextXp = 36;
      p.maxHp = 280;
      p.hp = 280;
      p.spd = 325;
      p.atkMult = 2.0;
      p.weapons.spear = 5;
      p.weapons.doki = 5;
      p.weapons.bow = 4;
      p.weapons.dog = 3;
      p.weapons.canoe_gear = 3;
      p.weapons.boots = 3;
      p.weapons.armor = 3;
      p.weapons.mask = 3;
      p.portableCanoeFuel = 20;
      state.evolutions.add('evo_spear');
      p.dogu = pickDogu(1, 3);
    } else if (preset === 'middle') {
      // 縄文中期（550秒付近／中部高地・八ヶ岳〜信濃川スタート）
      state.elapsed = 550;
      state.earlyWarned = true;
      state.kaishinWarned = true;
      state.akahoyaWarned = true;
      state.akahoyaCleared = true;
      state.midWarned = false;
      state.rush180Done = true;
      state.rush420Done = true;
      state.bossIndex = 3;
      const loc = findMuraCoords(['togariishi', 'umataka', 'tonai']);
      if (loc) {
        p.x = loc.x + 110;
        p.y = loc.y + 90;
      }
      p.lv = 19;
      p.nextXp = 44;
      p.maxHp = 320;
      p.hp = 320;
      p.spd = 330;
      p.atkMult = 2.25;
      p.weapons.spear = 5;
      p.weapons.doki = 5;
      p.weapons.axe = 4;
      p.weapons.bow = 4;
      p.weapons.dog = 4;
      p.weapons.boots = 3;
      p.weapons.armor = 3;
      p.weapons.acorn = 3;
      state.evolutions.add('evo_spear');
      state.evolutions.add('evo_doki');
      p.dogu = pickDogu(2, 4);
    } else if (preset === 'boss') {
      // ボス戦映えモード（精霊土偶ボスが即座に視界内へ出現）
      state.elapsed = 420;
      state.earlyWarned = true;
      state.kaishinWarned = true;
      state.rush180Done = true;
      state.rush420Done = true;
      state.bossIndex = 2;
      const loc = findMuraCoords(['sannai', 'oyu', 'togariishi']);
      if (loc) {
        p.x = loc.x + 360;
        p.y = loc.y + 240;
      }
      p.lv = 20;
      p.nextXp = 48;
      p.maxHp = 340;
      p.hp = 340;
      p.spd = 335;
      p.atkMult = 2.35;
      p.weapons.spear = 5;
      p.weapons.doki = 5;
      p.weapons.bow = 5;
      p.weapons.axe = 4;
      p.weapons.dog = 4;
      p.weapons.boots = 3;
      p.weapons.armor = 3;
      p.weapons.mask = 3;
      state.evolutions.add('evo_spear');
      state.evolutions.add('evo_doki');
      p.dogu = pickDogu(3, 4);
    }

    // 初期敵を視界外周に程よく配置して冒頭から絵面を賑やかにする
    if (helpers && typeof helpers.spawnEnemy === 'function') {
      const diff = 1.15 + state.elapsed / 155;
      const initialCount = preset === 'boss' ? 8 : 14;
      for (let i = 0; i < initialCount; i++) {
        const ang = (Math.PI * 2 * i) / initialCount + (Math.random() - 0.5) * 0.25;
        helpers.spawnEnemy(state, helpers.W || 1280, helpers.H || 720, diff, state.elapsed >= 700, ang);
      }
    }

    // bossプリセットでは精霊（土偶）ボスを縦型画面でも見栄えする中央上部へ即配置＆録画用にタフ化
    if (preset === 'boss' && helpers && typeof helpers.spawnSpiritBoss === 'function' && doguDefs.length > 0) {
      const bDef = doguDefs[Math.min(2, doguDefs.length - 1)];
      helpers.spawnSpiritBoss(state, bDef);
      if (state.activeBoss) {
        state.activeBoss.x = p.x + 24;
        state.activeBoss.y = p.y - 165;
        state.activeBoss.maxHp = Math.round((state.activeBoss.maxHp || 1800) * 4.5);
        state.activeBoss.hp = state.activeBoss.maxHp;
      }
    }

    if (window.JomonUI && typeof window.JomonUI.renderEquipHud === 'function') {
      window.JomonUI.renderEquipHud(state);
    }
    startModalWatcher();
  }

  function maintainSafety(state) {
    if (!ACTIVE || !state || !state.isDemoMode) return;
    const p = state.player;
    if (!p) return;
    // 録画中のゲームオーバーを完全防止（HP45%未満で自然回復）
    if (p.hp < p.maxHp * 0.45) {
      p.hp = p.maxHp;
      p.poisonTimer = 0;
      p.poisonDps = 0;
    }
    // bossプリセット録画中にボスが撃破されて画面から消えないようHPを維持
    if (CFG.preset === 'boss' && state.activeBoss && state.activeBoss.hp < state.activeBoss.maxHp * 0.25) {
      state.activeBoss.hp = Math.round(state.activeBoss.maxHp * 0.85);
    }
  }

  function getMoveVector(state, dt) {
    if (!ACTIVE || !state || !state.player) return { vx: 0, vy: 0 };
    const JD = window.JomonData;
    const p = state.player;
    const worldSize = (JD && JD.WORLD_SIZE) || 30000;

    let fx = 0;
    let fy = 0;

    // 1. 周囲の敵からの回避斥力（囲まれすぎないように立ち回る）
    if (Array.isArray(state.enemies)) {
      for (let i = 0; i < state.enemies.length; i++) {
        const e = state.enemies[i];
        if (e.isDeer) continue;
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const d = Math.hypot(dx, dy);
        const dangerR = e.isBoss ? (CFG.preset === 'boss' ? 140 : 240) : 165;
        if (d > 1 && d < dangerR) {
          const weight = ((dangerR - d) / dangerR) * (e.isBoss ? 2.4 : (d < 85 ? 2.4 : 1.15));
          fx += (dx / d) * weight;
          fy += (dy / d) * weight;
        }
      }
    }

    // 2. ボス戦モードでは縦型画面でもボスが常に中央付近に映るよう距離145〜205pxで旋回
    if (CFG.preset === 'boss' && state.activeBoss) {
      const b = state.activeBoss;
      const dx = b.x - p.x;
      const dy = b.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > 205) {
        fx += (dx / d) * 2.6;
        fy += (dy / d) * 2.6;
      } else if (d < 130) {
        fx -= (dx / d) * 1.4;
        fy -= (dy / d) * 1.4;
      } else {
        // 接線方向に緩く旋回
        fx += (-dy / d) * 1.1;
        fy += (dx / d) * 1.1;
      }
    } else {
      // 3. 近くのXP・貝殻ピックアップへ自然に引き寄せる
      let bestPick = null;
      let bestPickD = 420;
      if (Array.isArray(state.pickups)) {
        for (let i = 0; i < state.pickups.length; i++) {
          const pk = state.pickups[i];
          const d = Math.hypot(pk.x - p.x, pk.y - p.y);
          if (d < bestPickD) {
            bestPickD = d;
            bestPick = pk;
          }
        }
      }
      if (bestPick && bestPickD > 16) {
        const dx = bestPick.x - p.x;
        const dy = bestPick.y - p.y;
        fx += (dx / bestPickD) * 1.15;
        fy += (dy / bestPickD) * 1.15;
      }

      // 4. 最寄りの活動中ムラへ緩やかに移動（探索感の演出）
      if (JD && Array.isArray(JD.MURAS)) {
        let bestMura = null;
        let bestMuraD = 3200;
        const sec = state.elapsed || 0;
        for (let i = 0; i < JD.MURAS.length; i++) {
          const m = JD.MURAS[i];
          if (state.visitedMurasThisRun && state.visitedMurasThisRun.has(m.id)) continue;
          if (typeof JD.isMuraActive === 'function' && !JD.isMuraActive(m, sec, false)) continue;
          const mx = m.nx * worldSize;
          const my = m.ny * worldSize;
          const d = Math.hypot(mx - p.x, my - p.y);
          if (d < bestMuraD) {
            bestMuraD = d;
            bestMura = { x: mx, y: my };
          }
        }
        if (bestMura && bestMuraD > 60) {
          fx += ((bestMura.x - p.x) / bestMuraD) * 0.85;
          fy += ((bestMura.y - p.y) / bestMuraD) * 0.85;
        }
      }
    }

    // 5. マップ端・外海境界ゾーンの手前で内陸へ自然に押し戻す
    const nx = p.x / worldSize;
    const ny = p.y / worldSize;
    if (nx < 0.20) fx += 2.2;
    if (nx > 0.84) fx -= 2.2;
    if (ny < 0.22) fy += 2.2;
    if (ny > 0.84) fy -= 2.2;

    // 6. 緩やかなワンダリング成分（完全停止を防ぐ）
    wanderTimer -= dt;
    if (wanderTimer <= 0) {
      wanderTimer = 2.2 + Math.random() * 2.0;
      wanderAng += (Math.random() - 0.5) * 1.4;
    }
    fx += Math.cos(wanderAng) * 0.35;
    fy += Math.sin(wanderAng) * 0.35;

    const len = Math.hypot(fx, fy) || 1;
    const tx = fx / len;
    const ty = fy / len;

    // スムージングでカメラ酔いを防止
    const alpha = Math.min(1, dt * 4.5);
    smoothVx += (tx - smoothVx) * alpha;
    smoothVy += (ty - smoothVy) * alpha;

    const sLen = Math.hypot(smoothVx, smoothVy) || 1;
    return { vx: smoothVx / sLen, vy: smoothVy / sLen };
  }

  function startModalWatcher() {
    if (!ACTIVE || modalWatchTimer) return;
    modalWatchTimer = setInterval(() => {
      if (autoPickPending) return;

      // レベルアップ／イベント選択モーダル
      const lvModal = document.getElementById('levelUpScreen');
      if (lvModal && !lvModal.classList.contains('hidden')) {
        const choices = lvModal.querySelectorAll('#choiceList .choice-item');
        if (choices.length > 0) {
          autoPickPending = true;
          setTimeout(() => {
            autoPickPending = false;
            const liveChoices = lvModal.querySelectorAll('#choiceList .choice-item');
            if (!lvModal.classList.contains('hidden') && liveChoices.length > 0) {
              // 境界確認モーダルの場合は「留まる」を優先、通常レベルアップはランダム選択
              const stayBtn = Array.from(liveChoices).find((el) => /留まる/.test(el.textContent || ''));
              const pick = stayBtn || liveChoices[Math.floor(Math.random() * liveChoices.length)];
              pick.click();
            }
          }, 1200);
          return;
        }
      }

      // 遺跡発見モーダル／地方制覇モーダル／オノゴロ会話
      const autoCloseButtons = [
        ['discoveryScreen', '#discoveryScreen button'],
        ['regionConquestScreen', '#regionConquestScreen button'],
        ['onogoroDialogScreen', '#onogoroDialogBtn']
      ];
      for (const [screenId, btnSel] of autoCloseButtons) {
        const scr = document.getElementById(screenId);
        if (scr && !scr.classList.contains('hidden')) {
          const btn = document.querySelector(btnSel);
          if (btn) {
            autoPickPending = true;
            setTimeout(() => {
              autoPickPending = false;
              if (!scr.classList.contains('hidden')) btn.click();
            }, 1400);
            return;
          }
        }
      }
    }, 350);
  }

  function autoBoot(startGameFn) {
    if (!ACTIVE || typeof startGameFn !== 'function') return;
    const launch = () => {
      const opening = document.getElementById('openingScreen');
      const title = document.getElementById('titleScreen');
      if (opening) opening.classList.add('hidden');
      if (title) title.classList.add('hidden');
      startGameFn();
    };
    // アセット初期読み込みが落ち着くのを少し待ってから自動開始
    setTimeout(launch, 350);
  }

  return {
    isActive,
    getPresetName,
    applyPreset,
    maintainSafety,
    getMoveVector,
    autoBoot
  };
})();
