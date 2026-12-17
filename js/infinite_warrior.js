// Chiến Binh Vô Hạn - game.js
// CONFIG nằm ngay đầu file này: chỉnh số liệu ở đó. Skin/asset: assets/assets.json
// =====================================================================
//  CONFIG — CHỈNH MỌI THỨ Ở ĐÂY (sát thương, máu quái, cooldown, giá...)
//  Sửa số rồi lưu lại là có hiệu lực ở ván mới.
// =====================================================================
const CONFIG = {
    // ----- NGƯỜI CHƠI -----
    player: {
        radius: 18, speed: 3.6,
        maxHp: 100, regen: 0.2,          // hồi máu / giây
        magnetRadius: 110, xpMultiplier: 1.0,
        firstLevelXp: 100, xpGrowth: 1.28, // XP cần cho cấp đầu / hệ số tăng mỗi cấp
        mana: 100, manaRegen: 1            // mana tối đa / hồi mỗi giây
    },

    // ----- VŨ KHÍ (đánh thường) -----
    weapons: {
        sword:  { dmg: 90,  cd: 0.32 },
        hammer: { dmg: 100, cd: 0.50 },
        dual:   { dmg: 80,  cd: 0.28 },
        bow:    { dmg: 120, cd: 0.60, arrowSpeed: 16, arrowLife: 100, arrowRadius: 7 },
        spear:  { dmg: 95,  cd: 0.34 },
        axe:    { dmg: 110, cd: 0.45 },
        staff:  { dmg: 80, cd: 0.42, orbSpeed: 11, orbLife: 50, orbRadius: 9 }
    },
    comboPct: [0.2, 0.5, 0.9],   // % sát thương đòn 1 / 2 / 3 của vũ khí cận chiến
    comboResetSec: 1.4,          // ngừng đánh bao lâu thì combo về đòn 1
    autoAim: { melee: 340, ranged: 1100 }, // tầm tự nhắm của cận chiến / cung

    // ----- KỸ NĂNG CHỦ ĐỘNG -----
    activeSkills: {
        cdReducePerLevel: 0.2, minCd: 0.6,   // mỗi cấp giảm cooldown / cooldown tối thiểu
        dagger:    { cd: 2.0,  mana: 20, dmg: 30,  dmgGrowth: 0.3, countBase: 3, countPerLevel: 2, speed: 10, life: 100 },
        lightning: { cd: 3.5,  mana: 30, dmg: 90,  countBase: 2, countPerLevel: 1 },            // dmg x cấp
        laser:     { cd: 5.5,  mana: 40, dmg: 160, range: 650, halfAngle: 0.38 },               // dmg x cấp
        nova:      { cd: 5.0,  mana: 35, dmg: 70,  radiusBase: 140, radiusPerLevel: 14, freezeSec: 1.25 }, // dmg x cấp
        meteor:    { cd: 6.0,  mana: 40, dmg: 150, radius: 90, delayFrames: 48, countBase: 1, levelsPerExtra: 2 }, // dmg x cấp
        shield:    { cd: 12.0, mana: 22, absorbBase: 40, absorbPerLevel: 25, duration: 6 },
        // (MỚI) Đâm: lùi lấy đà (miễn khống) rồi lao tới. Sát thương = % sát thương hiện tại (vũ khí x buff)
        thrust:    { cd: 30, mana: 60, dmgPct: 3.0, dmgPctPerLevel: 0.25, windupSec: 2, backSpeed: 1.3, dashSpeed: 26, dashFrames: 15, hitWidth: 24 },
        manaGrowthPerLevel: 0.2   // (MỚI) mỗi cấp kỹ năng bấm tốn thêm +20% mana (cấp 1 = mana gốc)
    },

    // ----- NỘI TẠI (mỗi cấp) -----
    passives: {
        damagePerLevel: 0.25, moveSpeedMult: 1.12,
        maxHpPerLevel: 40, maxHpHealPct: 0.5,
        magnetPerLevel: 50, xpPerLevel: 0.25, regenPerLevel: 0.3,
        lifestealPerLevel: 0.01, freezeChancePerLevel: 0.08,
        critBase: 0.05, critPerLevel: 0.08, critMult: 2.0, trueDmgPerLevel: 0.12,
        orbit: { dmg: 5, radius: 80, countBase: 2, speed: 0.04 },                 // số lưỡi = countBase + cấp
        aura:  { dmg: 1.2, radiusBase: 85, radiusPerLevel: 12 }                   // sát thương mỗi khung hình
    },
    freeze: { sec: 3, bossSec: 1, immuneSec: 4 },

    // ----- KỸ NĂNG CYAN (thần thoại) -----
    fusion: {
        blade:   { cd: 10, dmg: 120, count: 8, speed: 10 },
        thunder: { cd: 10, dmg: 200, count: 5 },
        storm:   { active: 6, cd: 14, dmg: 14, radius: 120, count: 8, speed: 0.08 },
        vamp:    { active: 6, cd: 12, dmg: 4, radius: 130, heal: 0.5 }
    },

    // ----- ĐIỂM KỸ NĂNG (chế độ Tháp) -----
    stats: {
        pointsPerLevel: 3,
        hp: 25, def: 1, atk: 0.08, skill: 0.1, mana: 15, manaRegen: 0.2,
        defFactor: 8       // giáp: sát thương nhận = 100 / (100 + giáp * defFactor)
    },

    // ----- QUÁI THƯỜNG -----
    // hp = hp * (1 + (cấp-1) * hpGrowth) ; giáp = def + cấp * defPerLevel
    enemies: {
        aimLength: 720, aimWarnFrames: 36,  // đường dự đoán của cung thủ/pháp sư
        slime:   { radius: 14, speed: 1.6,  hp: 30,  hpGrowth: 0.25, def: 2,  defPerLevel: 0.4,  xp: 15, damage: 10, gold: 4,  color: '#34d399' },
        bat:     { radius: 11, speed: 2.7,  hp: 22,  hpGrowth: 0.22, def: 1,  defPerLevel: 0.2,  xp: 22, damage: 8,  gold: 5,  color: '#c084fc' },
        orc:     { radius: 22, speed: 1.15, hp: 90,  hpGrowth: 0.4,  def: 6,  defPerLevel: 0.8,  xp: 45, damage: 22, gold: 12, color: '#f87171' },
        soldier: { radius: 14, speed: 1.8,  hp: 38,  hpGrowth: 0.25, def: 1,  defPerLevel: 0.2,  xp: 18, damage: 14, gold: 6,  color: '#f59e0b' },
        tank:    { radius: 24, speed: 0.95, hp: 130, hpGrowth: 0.25, def: 10, defPerLevel: 0.9,  xp: 40, damage: 7,  gold: 10, color: '#64748b' },
        archer:  { radius: 12, speed: 1.5,  hp: 28,  hpGrowth: 0.25, def: 0,  defPerLevel: 0.15, xp: 25, damage: 6,  gold: 7,  color: '#84cc16',
                   range: 230, shootCd: 110, projDmg: 12, projGrowth: 0.06, projSpeed: 9,   projColor: '#bef264' },
        mage:    { radius: 13, speed: 1.3,  hp: 26,  hpGrowth: 0.25, def: 0,  defPerLevel: 0,    xp: 35, damage: 6,  gold: 9,  color: '#e879f9',
                   range: 190, shootCd: 170, projDmg: 30, projGrowth: 0.06, projSpeed: 6.5, projColor: '#d946ef' },
        // Boss chế độ Sinh Tồn: hp = hp * hpTierMult^(bậc-1), bậc = cấp/10
        boss:    { radius: 52, speed: 1.35, hp: 1800, hpTierMult: 1.8, def: 15, defPerLevel: 1.5, xp: 1000, damage: 35, gold: 80, color: '#dc2626' }
    },
    affix: { fastSpeed: 1.4, armorBonus: 8, frenzyDmg: 1.5, regenPct: 0.02, explodeDmg: 18, explodeRadius: 85 },

    // ----- CHẾ ĐỘ SINH TỒN -----
    survival: { spawnChance: 0.04, batFromLevel: 3, batChance: 0.4, orcFromLevel: 5, orcChance: 0.25, bossEveryLevels: 10 },

    // ----- CHẾ ĐỘ THÁP (100 tầng) -----
    tower: {
        arenaRadius: 520, squareHalf: 470, maxFloor: 100, introSec: 3, bossEvery: 5,
        squareChance: 0.35, squareChanceBoss: 0.5,       // tỉ lệ tầng hình vuông (cố định theo số tầng)
        obstacleFromFloor: 3, obstacleChance: 0.7,       // chướng ngại vật: từ tầng 3, 70% tầng thường (tầng boss luôn có)
        dizzySec: 2, dizzyDmgBonus: 0.5,                 // boss lướt trúng trụ: choáng 2s và chịu thêm 50% sát thương
        firstFloorMonsters: 5, monstersPerFloor: 2.2, maxMonsters: 70, bossFloorMonsterRatio: 0.6,
        difficultyPerFloor: 0.7,       // "cấp quái" tăng bao nhiêu mỗi tầng
        monsterDmgGrowth: 0.02,        // sát thương quái tăng thêm mỗi tầng (x(1 + (tầng-1) * giá trị))
        healOnClear: 0.3,              // hồi % máu khi qua tầng
        unlockFloor: { soldier: 2, bat: 3, archer: 4, tank: 6, mage: 8, orc: 12 }, // tầng bắt đầu xuất hiện
        boss: { hpPerStep: 10000, defBase: 8, defPerFloor: 0.9, xp: 300, gold: 80 }, // máu = hpPerStep * (tầng / bossEvery)
        shopEvery: 10, shopSeconds: 60,             // cửa hàng sau boss mỗi 10 tầng
        affixChance: 0.6, affixFromFloor: 2, doubleAffixFloor: 50, // hiệu ứng đặc biệt RANDOM mỗi tầng (từ tầng 50 có 2 hiệu ứng)
        bosses: {
            5:   { name: 'SLIME CHÚA',            color: '#22c55e', skills: ['summon'],                                   desc: 'Triệu hồi đàn quái' },
            10:  { name: 'PHÁP SƯ BÓNG TỐI',      color: '#a855f7', skills: ['meteors'],                                  desc: 'Mưa thiên thạch' },
            15:  { name: 'XẠ THỦ TỬ THẦN',        color: '#84cc16', skills: ['beam', 'fan'],                              desc: 'Tia tử thần & loạt đạn quạt' },
            20:  { name: 'HỘ VỆ THÉP',            color: '#64748b', skills: ['shield', 'slam'],                           desc: 'Giáp thép & đập đất' },
            25:  { name: 'BÓNG MA XUYÊN KHÔNG',   color: '#38bdf8', skills: ['teleport', 'spiral', 'immune'],                       desc: 'Dịch chuyển & đạn xoắn ốc' },
            30:  { name: 'CHÚA TỂ LỬA',           color: '#f97316', skills: ['meteors', 'fan', 'megaNova', 'slam'],                   desc: 'Hỏa cầu, loạt đạn & đập đất' },
            35:  { name: 'NHỆN ĐỘC KHỔNG LỒ',     color: '#65a30d', skills: ['pool', 'summon'],                           desc: 'Vũng độc & đàn nhện con' },
            40:  { name: 'VUA SẤM SÉT',           color: '#facc15', skills: ['beam', 'cross', 'cageLasers'],                            desc: 'Tia sét chữ thập' },
            45:  { name: 'PHÁP VƯƠNG HƯ KHÔNG',   color: '#7c3aed', skills: ['pull', 'spiral', 'megaNova', 'meteors'],                desc: 'Hố đen hút người chơi' },
            50:  { name: 'HOÀNG ĐẾ BĂNG GIÁ',     color: '#7dd3fc', skills: ['stunwave', 'fan', 'bulletStorm', 'slam', 'immune'],                  desc: 'Sóng băng gây choáng' },
            55:  { name: 'RỒNG CỔ ĐẠI',           color: '#ef4444', skills: ['fan', 'meteors', 'sweep', 'megaNova'],                  desc: 'Hơi thở rồng quét ngang' },
            60:  { name: 'QUỶ VƯƠNG ĐỊA NGỤC',    color: '#be123c', skills: ['pool', 'cross', 'cageLasers', 'summon', 'immune'],                  desc: 'Dung nham & quỷ nhỏ' },
            65:  { name: 'THẦN CHIẾN TRANH',      color: '#b45309', skills: ['slam', 'stunwave', 'megaNova', 'shield'],               desc: 'Chấn động gây choáng' },
            70:  { name: 'KẺ DỆT BÓNG TỐI',       color: '#475569', skills: ['teleport', 'pull', 'bulletStorm', 'cross', 'immune'],      desc: 'Dịch chuyển & hố đen' },
            75:  { name: 'TƯỢNG ĐÀI CỔ ĐẠI',      color: '#a8a29e', skills: ['shield', 'slam', 'cageLasers', 'stunwave'],      desc: 'Bất động như núi' },
            80:  { name: 'CHÚA TỂ THIÊN THẠCH',   color: '#fb923c', skills: ['meteors', 'sweep', 'megaNova', 'fan'],                  desc: 'Mưa sao băng' },
            85:  { name: 'HẮC LONG VƯƠNG',        color: '#1e293b', skills: ['fan', 'pool', 'cageLasers', 'sweep', 'immune'],          desc: 'Long hỏa & vũng độc' },
            90:  { name: 'MA THẦN HỦY DIỆT',      color: '#dc2626', skills: ['cross', 'pull', 'megaNova', 'stunwave', 'bulletStorm', 'summon'], desc: 'Hủy diệt mọi thứ' },
            95:  { name: 'THIÊN SỨ SA NGÃ',       color: '#e879f9', skills: ['sweep', 'cageLasers', 'teleport', 'fan', 'meteors', 'immune'], desc: 'Ánh sáng thanh tẩy' },
            100: { name: 'CHÚA TỂ TỐI THƯỢNG',    color: '#f43f5e', skills: ['meteors', 'beam', 'summon', 'slam', 'spiral', 'fan', 'cross', 'pool', 'stunwave', 'pull', 'sweep', 'teleport', 'shield', 'megaNova', 'cageLasers', 'bulletStorm', 'immune'], desc: 'Nắm giữ mọi tuyệt kỹ' }
        }
    },

    // ----- KỸ NĂNG BOSS -----
    bossSkills: {
        radialCount: 12, radialDmg: 40, radialSpeed: 4.5, radialInterval: 2.8,   // đạn vòng
        chargeInterval: 4.2, chargeSpeed: 8, chargeFrames: 38, windupFrames: 36,    // lướt (windup = thời gian báo trước)
        enrageHpPct: 0.3, enrageSpeedMult: 1.4,
        towerInterval: 4.8, finalInterval: 4.5, finalEnrageInterval: 3.5,          // nhịp tung chiêu riêng (tầng 30 nhanh hơn)
        summonCount: 4, meteorCount: 5, finalMeteorCount: 7, meteorDmg: 75, meteorRadius: 50, meteorDelay: 90,
        beamDmg: 60, beamWidth: 36, slamDmg: 50, slamRadius: 175, teleportDmg: 45,
        shieldSec: 4, shieldReduce: 0.7, spiralDmg: 14,
        fanDmg: 30, crossDmg: 70, poolDmg: 33, sweepDmg: 30, stunSec: 1.0,        // kỹ năng mới
        dmgPerFloor: 0.012,                                                      // sát thương chiêu boss tăng mỗi tầng
        minInterval: 2.0, intervalDropPerFloor: 0.035,
        delayScalePerFloor: 0.004, minDelayScale: 0.55,                          // thời gian báo trước ngắn dần theo tầng
        catchUp: { startDist: 230, range: 380, maxBonus: 1.3 },                  // boss chạy nhanh hơn khi bạn kéo giãn khoảng cách
        megaDmg: 90, cageDmg: 30, immuneSec: 5,                                  // kỹ năng mới: đại chấn động, lồng laser, miễn debuff
        centerSpeedMul: 4.5, centerHold: { megaNova: 130, cageLasers: 230, bulletStorm: 240 }  // boss lao về giữa sàn rồi thi triển                             // nhịp tung chiêu: càng lên cao càng nhanh
    },

    // ----- VÀNG & CỬA HÀNG -----
    shop: {
        prices: { sword: 2500, hammer: 3000, dual: 3500, bow: 2500, spear: 3000, axe: 3200, staff: 3500 },
        hpPotion: { price: 60, heal: 0.6 },   // hồi % máu tối đa
        mpPotion: { price: 60 }
    },

    // ----- HIỆU ỨNG TRẠNG THÁI (thẻ Lửa / Độc / Sóng) -----
    status: {
        fire:   { dpsBase: 10, dpsPerLevel: 8, sec: 3 },                                   // cháy: sát thương/giây
        poison: { dpsBase: 4, dpsPerLevel: 4, maxHpPctPerLevel: 0.0008, sec: 5 },           // độc: + % máu tối đa mỗi cấp
        wave:   { pctPerLevel: 0.25, speed: 9, life: 55, radius: 38 }                      // sóng: % sát thương vũ khí x cấp
    },

    // ----- CHOÁNG (stun người chơi) -----
    stun: { immuneSec: 2.5, contactSec: 0.5, tankStompInterval: 6, tankStompRadius: 95, tankStompDmg: 10, stompSec: 0.8,
        // (MỚI) tăng tỉ lệ bị choáng
        projChance: 0.12, projSec: 0.6,                       // trúng đạn quái/boss: 12% choáng 0.6s
        contactChancePerSec: 0.12, bossContactChancePerSec: 0.35,   // va chạm: tỉ lệ choáng mỗi giây
        hazardChance: 0.25, hazardSec: 0.8 },                 // trúng vùng nguy hiểm của boss

    // ----- (MỚI) THẺ CHỚP / CẦU PHÉP / SÓNG, HỒI SINH, THANH MÁU BOSS, MODIFY -----
    cardsNew: {
        shock:    { chance: 0.22, chancePerLevel: 0.04, chainChance: 0.55, chainChancePerLevel: 0.05, dmgBase: 20, dmgPerLevel: 15, paralyzeSec: 1.0, chainRange: 180 }, // chớp: số lần truyền = cấp
        spellOrb: { interval: 7, dmgBase: 60, dmgPerLevel: 35, speed: 8, radius: 11, turn: 0.12 },   // cầu phép: số quả = cấp
        wave:     { dmgGrowth: 0.15, spread: 0.32 }                                                   // sóng: số làn = cấp
    },
    revive: { enabled: true, point: true, floor: 50, uses: 2, penalty: 5 },   // điểm hồi sinh tầng 50, 2 lần, mỗi chỉ số điểm kỹ năng -5
    bossBar: { segmentHp: 10000, maxBars: 10 },                               // thanh máu boss chồng: mỗi thanh ~10.000 máu
    modify: { monsterReviveSec: 3, monsterReviveHpPct: 0.5 },                 // quái hồi sinh sau 3s với 50% máu

    // ----- (MỚI) THẺ BĂNG / ĐỘC / LỬA / NƯỚC -----
    cardsMore: {
        iceRain:    { dmgPct: 1.10, perLevel: 0.10, sec: 5, cd: 10, radius: 120, manaPctPerSec: 0.05, minMana: 5 },  // % sát thương cơ bản MỖI GIÂY
        deepFreeze: { bonus: 0.40, perLevel: 0.10 },                                                                // quái bị đóng băng nhận thêm sát thương
        toxStack:   { perStack: 0.20 },                                                                             // giới hạn tầng = cấp thẻ + 1 (tối đa 6)
        fireTrail:  { dmgPct: 1.50, perLevel: 0.10, sec: 5, width: 34 },                                            // % sát thương cơ bản MỖI GIÂY
        lastBlast:  { hpPct: 0.10, dmgPct: 5.0, perLevel: 0.20, radius: 240, manaPct: 0.5 },                        // nổ 1 lần/ván khi máu < 10%
        spring:     { healPctPerSec: 0.0025, perLevel: 0.0025, sec: 10 }                                            // hồi % máu tối đa/giây, tốn mana = lượng máu hồi
    },

    // ----- (MỚI) MANA DUY TRÌ cho kỹ năng nội tại/bị động (không đủ mana = tạm vô hiệu) -----
    // perSec: trừ liên tục mỗi giây khi đang hoạt động | perUse: trừ mỗi lần kích hoạt/triệu hồi | perLevel: cộng thêm mỗi cấp (từ cấp 2)
    upkeep: {
        orbit:  { perSec: 0.6, perLevel: 0.3 },  aura:  { perSec: 0.6, perLevel: 0.3 },
        fusion_storm: { perSec: 1.5, perLevel: 0 }, fusion_vamp: { perSec: 1.5, perLevel: 0 },
        wave:   { perUse: 1.0, perLevel: 0.5 },  fire:  { perUse: 0.5, perLevel: 0.25 }, poison: { perUse: 0.5, perLevel: 0.25 },
        shock:  { perUse: 1.0, perLevel: 0.5 },  spellorb: { perUse: 3, perLevel: 1.5 },
        fusion_blade: { perUse: 4, perLevel: 0 }, fusion_thunder: { perUse: 4, perLevel: 0 },
        firetrail: { perUse: 5, perLevel: 1 }
    },

    // ----- (MỚI) HỒI CHIÊU ĐÁNH CẬN CHIẾN CỦA QUÁI/BOSS -----
    // Sát thương mỗi đòn = damage × cd × hitMul  (cd càng dài đòn càng đau; hitMul < 1 = giảm sức mạnh)
    enemyAttack: {
        cd: 1.0, hitMul: 1.0,
        types: { bat: { cd: 0.8 }, orc: { cd: 1.4 }, tank: { cd: 1.6 }, boss: { cd: 1.4, hitMul: 0.7 } }
    },
    // Boss Sinh Tồn ở các mốc đầu yếu hơn (tăng dần tới 100% khi đạt cấp `untilLevel`)
    bossEarlyNerf: { untilLevel: 30, hpMul: 0.75, dmgMul: 0.55 },

    // ----- (MỚI) TƯỢNG THẺ / CỔNG / SỰ KIỆN -----
    events: {
        portalChance: 0.2, minFloor: 2,                  // xác suất xuất hiện cổng sự kiện (không bao giờ trước tầng boss / tầng cuối / tầng có shop)
        interactRange: 95, portalRange: 40,
        weights: { twin: 3, blood: 2, curse: 2, blessing: 3, treasure: 3, fountain: 2, gamble: 2 },
        blood:    { hpPct: 0.30 },                                                       // hiến 30% máu hiện tại -> 1 thẻ
        curse:    { goldBase: 100, goldPerFloor: 12, floors: 3, taken: 0.25 },           // +vàng, nhận thêm 25% sát thương trong 3 tầng
        blessing: { floors: 5, dmg: 0.25, speed: 0.15, taken: -0.20, regen: 1.5 },       // 1 buff ngẫu nhiên trong 5 tầng
        treasure: { goldBase: 150, goldPerFloor: 15, heal: 0.20 },
        fountain: { heal: 0.70 },
        gamble:   { goldBase: 300, goldPerFloor: 20, penaltyHp: 0.25, weakFloors: 3, weak: -0.15 }
    },

    // ----- XU (mua skin) -----  xu nhận = vàng trong trận / số chia
    economy: { coinDivWin: 5, coinDivSurvival: 5, coinDivLose: 20 },   // thắng tháp / thua survival: 1/5 ; thua tháp: 1/20

    // ----- TỈ LỆ RA THẺ THEO ĐỘ HIẾM -----
    cardWeights: { common: 50, rare: 30, epic: 14, master: 6, legendary: 1.2 }
};

// ===== CÀI ĐẶT NGƯỜI DÙNG (lưu trên máy) =====
const SETTINGS_KEY = 'cbvh_settings_v1';
const settings = { lowEnd: false, noShake: false };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch (e) {}
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }

// ===== LƯU TRỮ (skin, tầng, mở khoá) =====
const SAVE_KEY = 'cbvh_save_v1';
const SAVE = { skin: { color: '#facc15', accessories: [], weaponSkins: {} }, run: null, adminUnlocked: false, bestFloor: 0, coins: 0, owned: [], mod: null, cards: {} };
try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (d) { Object.assign(SAVE, d); SAVE.skin = Object.assign({ color: '#facc15', accessories: [], weaponSkins: {} }, d.skin || {}); }
} catch (e) {}
SAVE.coins = SAVE.coins || 0; SAVE.owned = SAVE.owned || []; SAVE.cards = SAVE.cards || {};
(SAVE.skin.accessories || []).forEach(id => { if (!SAVE.owned.includes('acc:' + id)) SAVE.owned.push('acc:' + id); });
Object.values(SAVE.skin.weaponSkins || {}).forEach(id => { if (!SAVE.owned.includes('ws:' + id)) SAVE.owned.push('ws:' + id); });
const isOwned = (kind, it) => !it.price || SAVE.owned.includes(kind + ':' + it.id);
let viewSkin = null;                       // dùng cho ô xem trước (thử đồ chưa mua)
const curSkin = () => viewSkin || SAVE.skin;
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) {} }

// ===== ASSET (ảnh) — cấu hình qua assets/assets.json (fetch). Không có file thì dùng bản mặc định bên dưới =====
const ASSET_URL = 'assets/assets.json';
const svgURI = t => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t);
const SVG = {
    crown: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"48\" viewBox=\"0 0 64 48\"><path d=\"M4 42 L8 12 L22 28 L32 6 L42 28 L56 12 L60 42 Z\" fill=\"#fbbf24\" stroke=\"#b45309\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"10\" r=\"4\" fill=\"#ef4444\"/><circle cx=\"32\" cy=\"5\" r=\"4\" fill=\"#38bdf8\"/><circle cx=\"56\" cy=\"10\" r=\"4\" fill=\"#ef4444\"/></svg>",
    glasses: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"32\" viewBox=\"0 0 64 32\"><rect x=\"3\" y=\"6\" width=\"25\" height=\"18\" rx=\"6\" fill=\"#0f172a\"/><rect x=\"36\" y=\"6\" width=\"25\" height=\"18\" rx=\"6\" fill=\"#0f172a\"/><rect x=\"28\" y=\"12\" width=\"8\" height=\"4\" fill=\"#0f172a\"/><path d=\"M8 11h10M41 11h10\" stroke=\"#7dd3fc\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>",
    cape: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\"><path d=\"M60 8 Q20 4 4 32 Q20 60 60 56 Q44 32 60 8Z\" fill=\"#dc2626\" stroke=\"#7f1d1d\" stroke-width=\"3\"/></svg>",
    dragon_wings: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"70\" height=\"100\" viewBox=\"0 0 70 100\"><defs><linearGradient id=\"m\" x1=\"1\" y1=\"0\" x2=\"0\" y2=\"0\"><stop offset=\"0\" stop-color=\"#ef4444\"/><stop offset=\"1\" stop-color=\"#7f1d1d\"/></linearGradient></defs><g><path d=\"M62 47 C50 30 30 12 6 4 C12 16 12 24 20 30 C16 36 20 42 28 44 C28 47 36 48 44 49 Z\" fill=\"url(#m)\" stroke=\"#450a0a\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M62 47 C48 34 30 14 6 4 M62 47 C44 38 30 30 20 30 M62 47 C46 44 36 44 28 44\" stroke=\"#fca5a5\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(0,100) scale(1,-1)\"><path d=\"M62 47 C50 30 30 12 6 4 C12 16 12 24 20 30 C16 36 20 42 28 44 C28 47 36 48 44 49 Z\" fill=\"url(#m)\" stroke=\"#450a0a\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M62 47 C48 34 30 14 6 4 M62 47 C44 38 30 30 20 30 M62 47 C46 44 36 44 28 44\" stroke=\"#fca5a5\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></g><circle cx=\"64\" cy=\"50\" r=\"5\" fill=\"#450a0a\"/></svg>",
    sword_fire: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"30\" viewBox=\"0 0 120 30\"><defs><linearGradient id=\"g\" x1=\"0\" x2=\"1\"><stop offset=\"0\" stop-color=\"#fde047\"/><stop offset=\".6\" stop-color=\"#fb923c\"/><stop offset=\"1\" stop-color=\"#ef4444\"/></linearGradient></defs><rect x=\"2\" y=\"12\" width=\"16\" height=\"6\" rx=\"3\" fill=\"#78350f\"/><rect x=\"18\" y=\"4\" width=\"6\" height=\"22\" rx=\"2\" fill=\"#fbbf24\"/><path d=\"M24 9 L100 8 Q116 15 100 22 L24 21 Z\" fill=\"url(#g)\" stroke=\"#9a3412\" stroke-width=\"2\"/><path d=\"M30 15 H98\" stroke=\"#fff\" stroke-width=\"2\" opacity=\".7\"/></svg>",
    dual_ice: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"30\" viewBox=\"0 0 120 30\"><defs><linearGradient id=\"gi\" x1=\"0\" x2=\"1\"><stop offset=\"0\" stop-color=\"#e0f2fe\"/><stop offset=\".6\" stop-color=\"#38bdf8\"/><stop offset=\"1\" stop-color=\"#2563eb\"/></linearGradient></defs><rect x=\"2\" y=\"12\" width=\"16\" height=\"6\" rx=\"3\" fill=\"#78350f\"/><rect x=\"18\" y=\"4\" width=\"6\" height=\"22\" rx=\"2\" fill=\"#fbbf24\"/><path d=\"M24 9 L100 8 Q116 15 100 22 L24 21 Z\" fill=\"url(#gi)\" stroke=\"#1e3a8a\" stroke-width=\"2\"/><path d=\"M30 15 H98\" stroke=\"#fff\" stroke-width=\"2\" opacity=\".7\"/></svg>",
    dual_fire: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"30\" viewBox=\"0 0 120 30\"><defs><linearGradient id=\"gf\" x1=\"0\" x2=\"1\"><stop offset=\"0\" stop-color=\"#fef08a\"/><stop offset=\".6\" stop-color=\"#fb923c\"/><stop offset=\"1\" stop-color=\"#dc2626\"/></linearGradient></defs><rect x=\"2\" y=\"12\" width=\"16\" height=\"6\" rx=\"3\" fill=\"#78350f\"/><rect x=\"18\" y=\"4\" width=\"6\" height=\"22\" rx=\"2\" fill=\"#fbbf24\"/><path d=\"M24 9 L100 8 Q116 15 100 22 L24 21 Z\" fill=\"url(#gf)\" stroke=\"#9a3412\" stroke-width=\"2\"/><path d=\"M30 15 H98\" stroke=\"#fff\" stroke-width=\"2\" opacity=\".7\"/></svg>",
    spear_gold: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"140\" height=\"20\" viewBox=\"0 0 140 20\"><rect x=\"2\" y=\"8\" width=\"100\" height=\"4\" rx=\"2\" fill=\"#92400e\"/><path d=\"M100 2 L138 10 L100 18 L108 10Z\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"6\" cy=\"10\" r=\"4\" fill=\"#fbbf24\"/></svg>",
    staff_star: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"100\" height=\"36\" viewBox=\"0 0 100 36\"><rect x=\"2\" y=\"16\" width=\"70\" height=\"4\" rx=\"2\" fill=\"#7c3aed\"/><path d=\"M84 2 L89 13 L100 14 L91 21 L94 33 L84 26 L74 33 L77 21 L68 14 L79 13Z\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>"
};
const DEFAULT_ASSETS = {"skinColors": ["#facc15", "#fb923c", "#f87171", "#f472b6", "#c084fc", "#818cf8", "#38bdf8", "#2dd4bf", "#4ade80", "#a3e635", "#e2e8f0", "#94a3b8"], "accessories": [{"id": "crown", "name": "Vương miện", "price": 300, "src": svgURI(SVG.crown), "offsetX": 0, "offsetY": -19, "width": 30, "rotate": 0, "layer": "front"}, {"id": "glasses", "name": "Kính đen", "price": 120, "src": svgURI(SVG.glasses), "offsetX": 7, "offsetY": 0, "width": 24, "rotate": 90, "layer": "front"}, {"id": "cape", "name": "Áo choàng", "price": 200, "src": svgURI(SVG.cape), "offsetX": -10, "offsetY": 0, "width": 34, "rotate": 0, "layer": "back"}, {"id": "dragon_wings", "name": "Cánh rồng", "price": 800, "src": svgURI(SVG.dragon_wings), "offsetX": -12, "offsetY": 0, "width": 44, "rotate": 0, "layer": "back"}], "weaponSkins": [{"id": "sword_fire", "weapon": "sword", "name": "Kiếm Lửa", "price": 400, "src": svgURI(SVG.sword_fire), "length": 66, "pivot": 0.1, "offsetX": 0, "offsetY": 0, "rotate": 0}, {"id": "dual_ice_fire", "weapon": "dual", "name": "Song Kiếm Băng Hỏa", "price": 500, "src": svgURI(SVG.dual_ice), "src2": svgURI(SVG.dual_fire), "length": 58, "pivot": 0.1, "spread": 0.42, "offsetX": 0, "offsetY": 0, "rotate": 0}, {"id": "spear_gold", "weapon": "spear", "name": "Giáo Vàng", "price": 400, "src": svgURI(SVG.spear_gold), "length": 78, "pivot": 0.1, "offsetX": 0, "offsetY": 0, "rotate": 0}, {"id": "staff_star", "weapon": "staff", "name": "Trượng Sao", "price": 400, "src": svgURI(SVG.staff_star), "length": 60, "pivot": 0.1, "offsetX": 0, "offsetY": 0, "rotate": 0}], "player": null, "enemies": {}, "bosses": {}, "background": {}};
let ASSETS = JSON.parse(JSON.stringify(DEFAULT_ASSETS));
const imgCache = {};
function getImg(src) {
    if (!src) return null;
    let r = imgCache[src];
    if (!r) {
        const im = new Image(); r = imgCache[src] = { im, ok: false };
        im.onload = () => { r.ok = true; onAssetLoaded(); };
        im.onerror = () => { r.bad = true; };
        im.src = src;
    }
    return r.ok ? r.im : null;
}
function onAssetLoaded() {
    try {
        Object.keys(_wIconCache).forEach(k => delete _wIconCache[k]);
        updateWeaponUI();
        if (!document.getElementById('skinModal').classList.contains('hidden')) renderSkin();
    } catch (e) {}
}
async function loadAssets() {
    try {
        const r = await fetch(ASSET_URL, { cache: 'no-store' });
        if (!r.ok) throw new Error('no json');
        const j = await r.json();
        ASSETS = Object.assign(JSON.parse(JSON.stringify(DEFAULT_ASSETS)), j);
        onAssetLoaded();
    } catch (e) { /* chạy bằng cấu hình mặc định (ví dụ mở file trực tiếp) */ }
}
function getWeaponSkin(id) {
    const sid = curSkin().weaponSkins[id];
    return sid ? ((ASSETS.weaponSkins || []).find(x => x.id === sid && x.weapon === id) || null) : null;
}
function enemySprite(e) {
    let c = null;
    if (e.type === 'boss') c = (gameMode === 'tower' && ASSETS.bosses && (ASSETS.bosses[towerFloor] || ASSETS.bosses.default)) || null;
    else c = ASSETS.enemies && ASSETS.enemies[e.type];
    if (!c || !c.src) return null;
    const im = getImg(c.src);
    return im ? { im, size: c.size || e.radius * (e.type === 'boss' ? 2.3 : 2.4), flip: c.flip !== false } : null;
}


const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function applySettings() {
    document.body.classList.toggle('lowend', !!settings.lowEnd);
    try {
        // Máy yếu: tắt toàn bộ shadowBlur (rất tốn GPU)
        if (settings.lowEnd) Object.defineProperty(ctx, 'shadowBlur', { configurable: true, get() { return 0; }, set(v) {} });
        else delete ctx.shadowBlur;
    } catch (e) {}
}
applySettings();

function resizeCanvas() {
    const vv = window.visualViewport;
    const h = Math.round(vv ? vv.height : window.innerHeight);
    const w = Math.round(vv ? vv.width : window.innerWidth);
    document.documentElement.style.setProperty('--app-h', h + 'px');
    document.documentElement.style.setProperty('--app-w', w + 'px');
    canvas.width = w;
    canvas.height = h;
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 200));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resizeCanvas);
setTimeout(resizeCanvas, 300);
resizeCanvas();

// Audio System
let audioMuted = false;
const synth = new Tone.PolySynth(Tone.Synth).toDestination();
synth.volume.value = -14;

const noiseSynth = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.005, decay: 0.08, sustain: 0 }
}).toDestination();
noiseSynth.volume.value = -20;

function playSound(type) {
    if (audioMuted) return;
    if (settings.lowEnd && (type === 'hit' || type === 'gem' || type === 'slash')) return;
    try {
        if (Tone.context.state !== 'running') Tone.start();
        if (type === 'shoot') synth.triggerAttackRelease("C5", "16n", undefined, 0.08);
        else if (type === 'hit') noiseSynth.triggerAttackRelease("16n");
        else if (type === 'gem') synth.triggerAttackRelease("G6", "32n", undefined, 0.05);
        else if (type === 'levelup') synth.triggerAttackRelease(["C5", "E5", "G5", "C6"], "8n");
        else if (type === 'fusion') synth.triggerAttackRelease(["C4", "G4", "C5", "E5", "G5", "C6"], "4n");
        else if (type === 'boss') synth.triggerAttackRelease(["G1", "C2", "G2"], "2n");
        else if (type === 'active') synth.triggerAttackRelease(["E5", "A5"], "16n", undefined, 0.1);
        else if (type === 'crit') synth.triggerAttackRelease(["E6", "B6"], "16n", undefined, 0.15);
        else if (type === 'slash') synth.triggerAttackRelease("A3", "16n", undefined, 0.1);
    } catch (e) {}
}

document.getElementById('muteBtn').addEventListener('click', () => {
    audioMuted = !audioMuted;
    document.getElementById('muteBtn').querySelector('i').className = audioMuted ? 'fa-solid fa-volume-xmark text-sm text-red-400' : 'fa-solid fa-volume-high text-sm';
});

let gameState = 'START'; // 'START', 'PLAYING', 'LEVEL_UP', 'PAUSED', 'GAMEOVER', 'SWAP'
let gameTime = 0;
let killCount = 0;
let keys = {};
let touchStartPos = null;
let touchCurrentPos = null;
let screenShakeTime = 0;

// ===== TOWER MODE =====
let gameMode = 'survival'; // 'survival' | 'tower'
let ARENA_R = CONFIG.tower.arenaRadius; let TOWER_MAX = CONFIG.tower.maxFloor;
let towerFloor = 1, introTimer = 0, floorActive = false, pendingNextFloor = false;
const AFFIX = {
    fast:    { name: 'CUỒNG TỐC', desc: 'Quái di chuyển nhanh hơn', color: '#38bdf8' },
    armored: { name: 'GIÁP SẮT', desc: 'Quái có giáp dày hơn', color: '#94a3b8' },
    regen:   { name: 'TÁI SINH', desc: 'Quái tự hồi máu', color: '#4ade80' },
    explode: { name: 'TỰ BẠO', desc: 'Quái phát nổ khi chết', color: '#fb923c' },
    frenzy:  { name: 'CUỒNG NỘ', desc: 'Quái gây thêm 50% sát thương', color: '#f43f5e' },
    stun:    { name: 'CHOÁNG', desc: 'Quái đánh trúng sẽ làm bạn choáng', color: '#facc15' },
    immune:  { name: 'MIỄN NHIỄM', desc: 'Quái miễn đóng băng, cháy, độc', color: '#e2e8f0' }
};
function difficultyLevel() { return gameMode === 'tower' ? 1 + (towerFloor - 1) * CONFIG.tower.difficultyPerFloor : player.level; }
function hurtPlayer(amount) {
    let a = amount * 100 / (100 + player.defense * CONFIG.stats.defFactor);
    a *= Math.max(0.1, 1 + buffAdd('taken'));
    if (player.shield > 0) { const ab = Math.min(player.shield, a); player.shield -= ab; a -= ab; }
    player.hp -= a;
}
const AIM_LEN = CONFIG.enemies.aimLength; // tầm bay đạn của cung thủ/pháp sư (cũng là độ dài đường dự đoán)
const TOWER_BOSSES = CONFIG.tower.bosses;
const CENTER_SKILLS = ['megaNova', 'cageLasers', 'bulletStorm'];

// ===== SÀN THÁP: hình tròn / vuông + chướng ngại vật đối xứng =====
let arena = { shape: 'circle', obstacles: [], pattern: 'none' };
function mulberry(seed) {
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function buildArena(f) {
    const T = CONFIG.tower, R = mulberry(f * 7919 + 13), isBoss = f % T.bossEvery === 0;
    const square = R() < (isBoss ? T.squareChanceBoss : T.squareChance);
    const S = square ? T.squareHalf : T.arenaRadius;
    const obs = []; let pattern = 'none';
    const C = (x, y, r) => obs.push({ t: 'c', x, y, r });
    const Rc = (x, y, hw, hh) => obs.push({ t: 'r', x, y, hw, hh });
    if (f >= T.obstacleFromFloor && (isBoss || R() < T.obstacleChance)) {
        const list = ['pillars4', 'ring8', 'colonnade', 'cross', 'room', 'axis'].concat(square ? ['corners'] : []);
        pattern = list[Math.floor(R() * list.length)];
        if (pattern === 'pillars4') [-1, 1].forEach(a => [-1, 1].forEach(b => C(a * S * 0.48, b * S * 0.48, 36)));
        else if (pattern === 'ring8') for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + Math.PI / 8; C(Math.cos(an) * S * 0.62, Math.sin(an) * S * 0.62, 27); }
        else if (pattern === 'colonnade') [-1, 1].forEach(a => [-0.45, 0, 0.45].forEach(b => C(a * S * 0.62, b * S, 30)));
        else if (pattern === 'cross') [-1, 1].forEach(a => { Rc(a * S * 0.5, 0, 14, S * 0.17); Rc(0, a * S * 0.5, S * 0.17, 14); });
        else if (pattern === 'axis') [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => C(a * S * 0.55, b * S * 0.55, 32));
        else if (pattern === 'corners') [-1, 1].forEach(a => [-1, 1].forEach(b => Rc(a * S * 0.66, b * S * 0.66, S * 0.13, S * 0.13)));
        else if (pattern === 'room') {   // phòng giữa với 4 cửa
            const h = S * 0.46, g = S * 0.13, seg = (h - g) / 2;
            [-1, 1].forEach(a => [-1, 1].forEach(b => { Rc(b * (g + seg), a * h, seg, 14); Rc(a * h, b * (g + seg), 14, seg); }));
        }
    }
    arena = { shape: square ? 'square' : 'circle', obstacles: obs, pattern, size: S };
    ARENA_R = S;
}
function hitsObs(x, y, rad) {
    for (const o of arena.obstacles) {
        if (o.t === 'c') { if (Math.hypot(x - o.x, y - o.y) < o.r + rad) return true; }
        else {
            const cx = Math.max(o.x - o.hw, Math.min(o.x + o.hw, x)), cy = Math.max(o.y - o.hh, Math.min(o.y + o.hh, y));
            if (Math.hypot(x - cx, y - cy) < rad) return true;
        }
    }
    return false;
}
function pushOutObs(e, rad) {
    let moved = false;
    for (const o of arena.obstacles) {
        if (o.t === 'c') {
            let dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy); const m = o.r + rad;
            if (d < m) { if (d < 0.001) { dx = 1; dy = 0; d = 1; } e.x = o.x + dx / d * m; e.y = o.y + dy / d * m; moved = true; }
        } else {
            const cx = Math.max(o.x - o.hw, Math.min(o.x + o.hw, e.x)), cy = Math.max(o.y - o.hh, Math.min(o.y + o.hh, e.y));
            const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy);
            if (d < rad) {
                if (d < 0.001) {
                    const px = o.hw + rad - Math.abs(e.x - o.x), py = o.hh + rad - Math.abs(e.y - o.y);
                    if (px < py) e.x += (e.x >= o.x ? 1 : -1) * px; else e.y += (e.y >= o.y ? 1 : -1) * py;
                } else { e.x = cx + dx / d * rad; e.y = cy + dy / d * rad; }
                moved = true;
            }
        }
    }
    return moved;
}
function clampArena(o, rad) {
    const lim = ARENA_R - rad;
    if (arena.shape === 'square') { o.x = Math.max(-lim, Math.min(lim, o.x)); o.y = Math.max(-lim, Math.min(lim, o.y)); }
    else { const d = Math.hypot(o.x, o.y); if (d > lim) { o.x *= lim / d; o.y *= lim / d; } }
}
function spawnPoint(rad) {
    for (let i = 0; i < 50; i++) {
        let x, y;
        if (arena.shape === 'square') {
            const L = ARENA_R - rad - 10; x = (Math.random() * 2 - 1) * L; y = (Math.random() * 2 - 1) * L;
            if (Math.hypot(x, y) < ARENA_R * 0.35) continue;
        } else { const a = Math.random() * Math.PI * 2, r = ARENA_R * (0.5 + Math.random() * 0.4); x = Math.cos(a) * r; y = Math.sin(a) * r; }
        if (!hitsObs(x, y, rad + 8)) return { x, y };
    }
    return { x: ARENA_R * 0.6, y: 0 };
}
function drawObstacles() {
    const col = floorColor;
    arena.obstacles.forEach(o => {
        if (o.t === 'c') {
            ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fillStyle = '#1e293b'; ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = hexA(col, 0.9); ctx.stroke();
            ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 0.62, 0, Math.PI * 2); ctx.fillStyle = '#334155'; ctx.fill();
            ctx.lineWidth = 2; ctx.strokeStyle = hexA(col, 0.5); ctx.stroke();
        } else {
            ctx.fillStyle = '#1e293b'; ctx.fillRect(o.x - o.hw, o.y - o.hh, o.hw * 2, o.hh * 2);
            if (o.hw > 8 && o.hh > 8) { ctx.fillStyle = '#334155'; ctx.fillRect(o.x - o.hw + 4, o.y - o.hh + 4, o.hw * 2 - 8, o.hh * 2 - 8); }
            ctx.lineWidth = 3; ctx.strokeStyle = hexA(col, 0.9); ctx.strokeRect(o.x - o.hw, o.y - o.hh, o.hw * 2, o.hh * 2);
        }
    });
}
const bossInfo = n => TOWER_BOSSES[n] || TOWER_BOSSES[CONFIG.tower.maxFloor];
let floorAffixes = [], floorColor = '#38bdf8';
function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
function rollAffixes(n) {
    if (isBossFloor(n) || n < CONFIG.tower.affixFromFloor) return [];
    if (Math.random() > CONFIG.tower.affixChance) return [];
    const keys = Object.keys(AFFIX), cnt = n >= CONFIG.tower.doubleAffixFloor ? 2 : 1, out = [];
    while (out.length < cnt) { const k = keys[Math.floor(Math.random() * keys.length)]; if (!out.includes(k)) out.push(k); }
    return out;
}
function stunPlayer(sec) {
    if (player.ccImmuneT > 0) return;
    if (player.stunT > 0 || player.stunImmune > 0) return;
    player.stunT = Math.round(sec * 60);
    player.stunImmune = player.stunT + Math.round(CONFIG.stun.immuneSec * 60);
    createFloatingText(player.x, player.y - 36, 'CHOÁNG!', '#facc15', 16);
    playSound('crit');
}
function tickStatus(e) {
    if (e.immuneT > 0) { e.immuneT -= 1 / 60; e.burnT = 0; e.poisonT = 0; e.freezeTimer = 0; }
    if (e.burnT > 0) e.burnT -= 1 / 60;
    if (e.poisonT > 0) e.poisonT -= 1 / 60;
    if (e.burnT > 0 || e.poisonT > 0) {
        e.dotTick = (e.dotTick || 0) + 1;
        if (e.dotTick >= 30) {
            e.dotTick = 0;
            let dmg = 0;
            if (e.burnT > 0) dmg += e.burnDps * 0.5;
            if (e.poisonT > 0) dmg += e.poisonDps * 0.5 * (1 + CONFIG.cardsMore.toxStack.perStack * ((e.poisonStacks || 1) - 1));
            e.hp -= dmg; e.hitTimer = 4;
            createFloatingText(e.x, e.y - e.radius, Math.round(dmg), e.burnT > 0 ? '#fb923c' : '#84cc16', 11);
        }
    }
}
// ===== (MỚI) MODIFY / HỒI SINH / CHỚP / CẦU PHÉP / ĐÂM =====
const ENEMY_KEYS = ['slime', 'bat', 'orc', 'soldier', 'tank', 'archer', 'mage', 'boss'];
const ENEMY_LABEL = { slime: 'Slime', bat: 'Dơi', orc: 'Orc', soldier: 'Lính', tank: 'Tank', archer: 'Cung thủ', mage: 'Pháp sư', boss: 'Boss' };
function DEFAULT_MOD() {
    const R = CONFIG.revive, en = {};
    ENEMY_KEYS.forEach(k => { en[k] = true; });
    return { floors: CONFIG.tower.maxFloor, enemies: en, cardsOff: [], catOff: { active: false, passive: false, fusion: false }, rarityOff: {},
        skillPoints: true, monsterRevive: false, reviveEnabled: R.enabled, checkpoint: R.point, checkpointFloor: R.floor, reviveUses: R.uses };
}
function normalizeMod(m) {
    m = (m && typeof m === 'object') ? m : {};
    const out = DEFAULT_MOD();
    const ni = (v, lo, hi, dv) => { v = Math.round(Number(v)); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : dv; };
    out.floors = ni(m.floors, 1, CONFIG.tower.maxFloor, out.floors);
    Object.keys(out.enemies).forEach(k => { if (m.enemies && k in m.enemies) out.enemies[k] = !!m.enemies[k]; });
    ['active', 'passive', 'fusion'].forEach(k => { if (m.catOff && k in m.catOff) out.catOff[k] = !!m.catOff[k]; });
    if (m.rarityOff) Object.keys(m.rarityOff).forEach(k => { if (m.rarityOff[k]) out.rarityOff[k] = true; });
    if (Array.isArray(m.cardsOff)) out.cardsOff = m.cardsOff.filter(x => typeof x === 'string');
    ['skillPoints', 'monsterRevive', 'reviveEnabled', 'checkpoint'].forEach(k => { if (k in m) out[k] = !!m[k]; });
    out.checkpointFloor = ni(m.checkpointFloor, 1, out.floors, Math.min(CONFIG.revive.floor, out.floors));
    out.reviveUses = ni(m.reviveUses, 0, 99, out.reviveUses);
    return out;
}
let MOD = DEFAULT_MOD(), modRun = false, pendingMod = null, lastModUsed = null, gameOverForced = false;
let runState = { revivesLeft: 0, checkpointReached: false };
let respawnQueue = [];
const isBossFloor = n => n % CONFIG.tower.bossEvery === 0 && MOD.enemies.boss !== false;
function cardAllowed(c) {
    const sk = player.skills[c.id], cat = sk ? sk.type : 'passive';
    return !MOD.cardsOff.includes(c.id) && !MOD.catOff[cat] && !MOD.rarityOff[c.rarity];
}
function fusionAllowed(id) { return !MOD.cardsOff.includes(id) && !MOD.catOff.fusion && !MOD.rarityOff.mythic; }
const activeSkillMana = sk => Math.round((sk.mana || 0) * (1 + Math.max(0, (sk.level || 1) - 1) * CONFIG.activeSkills.manaGrowthPerLevel));

// ----- Hồi sinh -----
function reviveAvailable() {
    return gameMode === 'tower' && MOD.reviveEnabled && runState.revivesLeft > 0 && (!MOD.checkpoint || runState.checkpointReached);
}
function applyStatLevels() {
    const S = CONFIG.stats, sl = player.statLv;
    player.defense = S.def * sl.def; player.statAtk = sl.atk; player.skillPower = 1 + S.skill * sl.skill;
    player.maxMana = CONFIG.player.mana + S.mana * sl.mana; player.manaRegen = CONFIG.player.manaRegen + S.manaRegen * sl.mana;
    recalcPassives();
}
function showRevivePrompt() {
    gameState = 'REVIVE';
    let m = document.getElementById('reviveModal');
    if (!m) {
        m = document.createElement('div'); m.id = 'reviveModal';
        m.style.cssText = 'position:fixed;inset:0;z-index:75;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.88);padding:12px';
        m.innerHTML = `<div class="glass-panel" style="max-width:340px;width:100%;border-radius:24px;padding:18px;text-align:center;border:1px solid rgba(245,158,11,.5);background:rgba(15,23,42,.96)">
            <div style="font-size:34px">💀</div>
            <div style="font-weight:900;font-size:18px;color:#fbbf24;margin:4px 0">BẠN ĐÃ NGÃ XUỐNG!</div>
            <div id="reviveInfo" style="font-size:12px;color:#cbd5e1;line-height:1.55;margin-bottom:12px"></div>
            <div style="display:flex;gap:8px">
              <button id="reviveYes" style="flex:1;padding:11px;border-radius:14px;background:linear-gradient(to right,#f59e0b,#d97706);color:#0f172a;font-weight:900;font-size:13px">✨ HỒI SINH</button>
              <button id="reviveNo" style="flex:0 0 auto;padding:11px 14px;border-radius:14px;background:#334155;color:#e2e8f0;font-weight:800;font-size:12px">Bỏ cuộc</button>
            </div></div>`;
        document.body.appendChild(m);
        document.getElementById('reviveYes').addEventListener('click', doRevive);
        document.getElementById('reviveNo').addEventListener('click', () => {
            m.style.display = 'none'; gameOverForced = true; gameState = 'PLAYING'; triggerGameOver(false); gameOverForced = false;
        });
    }
    const at = MOD.checkpoint ? MOD.checkpointFloor : towerFloor;
    document.getElementById('reviveInfo').innerHTML = `Hồi sinh tại <b style="color:#fde047">tầng ${at}</b> (còn <b>${runState.revivesLeft}</b> lần).<br>Hồi đầy máu & mana, nhưng <b style="color:#fca5a5">mọi điểm kỹ năng −${CONFIG.revive.penalty}</b>.`;
    m.style.display = 'flex';
}
function doRevive() {
    const m = document.getElementById('reviveModal'); if (m) m.style.display = 'none';
    runState.revivesLeft = Math.max(0, runState.revivesLeft - 1);
    const pen = CONFIG.revive.penalty;
    Object.keys(player.statLv).forEach(k => { player.statLv[k] = Math.max(0, player.statLv[k] - pen); });
    player.skillPoints = Math.max(0, player.skillPoints - pen);
    applyStatLevels();
    player.hp = player.maxHp; player.mana = player.maxMana;
    player.stunT = 0; player.stunImmune = 0; player.shield = 0; player.shieldTimer = 0; player.thrust = null; player.ccImmuneT = 0;
    gameState = 'PLAYING';
    updateStatsBtn(); updateActiveButtonsUI();
    startFloor(MOD.checkpoint ? MOD.checkpointFloor : towerFloor);
    createFloatingText(player.x, player.y - 40, 'HỒI SINH!', '#fbbf24', 18);
}

// ----- Chớp tê liệt (thẻ) -----
function directHit(e, dmg, color) {
    e.hp -= dmg; e.hitTimer = 6;
    createFloatingText(e.x, e.y - e.radius, Math.round(dmg), color, 12);
}
function paralyze(e, sec) {
    if (e.immuneT > 0) return;
    e.paraT = Math.max(e.paraT || 0, Math.round(sec * (e.type === 'boss' ? 0.5 : 1) * 60));
}
function chainBolt(a, b) {
    const n = 6, pts = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n, j = (i === 0 || i === n) ? 0 : 12;
        pts.push({ x: a.x + (b.x - a.x) * t + (Math.random() - 0.5) * j, y: a.y + (b.y - a.y) * t + (Math.random() - 0.5) * j });
    }
    skillFx.push({ t: 'chain', pts, color: '#fde047', life: 14, maxLife: 14 });
}
function tryShock(enemy) {
    const lv = player.skills.shock.level; if (lv <= 0) return;
    const S = CONFIG.cardsNew.shock;
    if (Math.random() >= S.chance + S.chancePerLevel * (lv - 1)) return;
    if (!payUse('shock')) return;
    const dmg = (S.dmgBase + S.dmgPerLevel * lv) * player.getDamageMultiplier();
    directHit(enemy, dmg, '#fde047'); paralyze(enemy, S.paralyzeSec);
    createParticles(enemy.x, enemy.y, '#fde047', 8);
    if (Math.random() < S.chainChance + S.chainChancePerLevel * (lv - 1)) {
        let from = enemy; const done = new Set([enemy]);
        for (let i = 0; i < lv; i++) {
            let best = null, bd = S.chainRange;
            enemies.forEach(o => {
                if (done.has(o) || o.hp <= 0) return;
                const d = Math.hypot(o.x - from.x, o.y - from.y);
                if (d < bd) { bd = d; best = o; }
            });
            if (!best) break;
            done.add(best); chainBolt(from, best);
            directHit(best, dmg, '#fde047'); paralyze(best, S.paralyzeSec);
            from = best;
        }
    }
}

// ----- Cầu phép tự động (thẻ) -----
function updateSpellOrbs() {
    const lv = player.skills.spellorb.level;
    if (lv <= 0) { player.orbT = null; return; }
    const O = CONFIG.cardsNew.spellOrb;
    if (player.orbT === null || player.orbT === undefined) player.orbT = O.interval;
    player.orbT -= 1 / 60;
    if (player.orbT > 0) return;
    if (!enemies.length) { player.orbT = 0.5; return; }
    if (!payUse('spellorb')) { player.orbT = 0.5; return; }
    player.orbT = O.interval;
    const sorted = enemies.slice().sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
    for (let i = 0; i < lv; i++) {
        const tgt = sorted[i % sorted.length];
        const a0 = Math.atan2(tgt.y - player.y, tgt.x - player.x) + (i - (lv - 1) / 2) * 0.35;
        projectiles.push({
            x: player.x + Math.cos(a0) * 14, y: player.y + Math.sin(a0) * 14,
            vx: Math.cos(a0) * O.speed, vy: Math.sin(a0) * O.speed, radius: O.radius,
            rawDamage: O.dmgBase + O.dmgPerLevel * lv, color: '#c084fc', life: 150, trail: [], homing: true, target: tgt
        });
    }
    playSound('shoot');
}

// ----- Đâm xung phong (kỹ năng bấm) -----
function startThrust(sk) {
    const T = CONFIG.activeSkills.thrust;
    let tgt = null, bd = 700;
    enemies.forEach(e => { const d = Math.hypot(e.x - player.x, e.y - player.y); if (d < bd) { bd = d; tgt = e; } });
    if (tgt) player.facingAngle = Math.atan2(tgt.y - player.y, tgt.x - player.x);
    player.stunT = 0;
    player.thrust = { phase: 'windup', t: Math.round(T.windupSec * 60), lvl: sk.level, hit: new Set(), dashT: 0, ang: player.facingAngle };
    player.ccImmuneT = T.windupSec + 0.6;
    createFloatingText(player.x, player.y - 36, 'LẤY ĐÀ!', '#f472b6', 15);
}

// ----- Thanh máu boss chồng -----
const BOSS_BAR_COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef'];
function updateBossBar(b) {
    const BB = CONFIG.bossBar;
    const bars = Math.max(1, Math.min(BB.maxBars, Math.ceil(b.maxHp / BB.segmentHp)));
    const seg = b.maxHp / bars, hp = Math.max(0, b.hp);
    const idx = Math.min(bars - 1, Math.max(0, Math.ceil(hp / seg) - 1));       // thanh hiện tại (0 = thanh cuối cùng)
    const pct = Math.max(0, Math.min(1, (hp - idx * seg) / seg));
    const fg = document.getElementById('bossHpBar'), txt = document.getElementById('bossHpText'), track = fg.parentElement;
    let under = document.getElementById('bossHpUnder');
    if (!under) {
        track.style.position = 'relative'; track.style.overflow = 'hidden';
        under = document.createElement('div'); under.id = 'bossHpUnder';
        under.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:none;z-index:0';
        track.insertBefore(under, fg);
        fg.style.position = 'relative'; fg.style.zIndex = '1'; txt.style.zIndex = '2';
    }
    fg.style.background = BOSS_BAR_COLORS[idx % BOSS_BAR_COLORS.length];
    fg.style.width = `${pct * 100}%`;
    // chỉ vẽ thanh bên dưới khi thanh hiện tại không còn nguyên vẹn
    if (idx > 0 && pct < 0.999) { under.style.display = 'block'; under.style.background = BOSS_BAR_COLORS[(idx - 1) % BOSS_BAR_COLORS.length]; }
    else under.style.display = 'none';
    txt.innerText = `${Math.ceil(hp)} / ${Math.ceil(b.maxHp)}` + (bars > 1 ? `   ×${idx + 1}` : '');
}

// ----- Giao diện MODIFY (tạo bằng JS, không cần sửa HTML) -----
function openModifyModal() {
    let cfg = normalizeMod(SAVE.mod);
    const store = () => { SAVE.mod = cfg; persist(); };
    const old = document.getElementById('modifyModal'); if (old) old.remove();
    const ov = document.createElement('div'); ov.id = 'modifyModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.93);padding:8px';
    const panel = document.createElement('div'); panel.className = 'glass-panel';
    panel.style.cssText = 'width:100%;max-width:580px;max-height:calc(var(--app-h, 100vh) - 16px);display:flex;flex-direction:column;border-radius:22px;border:1px solid rgba(217,70,239,.55);overflow:hidden;background:rgba(15,23,42,.97)';
    ov.appendChild(panel);
    const head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px 6px';
    head.innerHTML = '<div style="font-weight:900;color:#e879f9;font-size:15px">🛠 LEO THÁP — MODIFY</div>';
    const closeB = document.createElement('button'); closeB.innerText = 'Đóng';
    closeB.style.cssText = 'padding:5px 14px;border-radius:12px;background:#334155;color:#e2e8f0;font-weight:800;font-size:12px';
    closeB.onclick = () => ov.remove(); head.appendChild(closeB); panel.appendChild(head);
    const body = document.createElement('div'); body.style.cssText = 'overflow-y:auto;padding:4px 14px 10px;flex:1;min-height:0'; panel.appendChild(body);
    const foot = document.createElement('div'); foot.style.cssText = 'padding:8px 14px calc(10px + env(safe-area-inset-bottom, 0px));border-top:1px solid #334155'; panel.appendChild(foot);

    const chipCss = on => `padding:5px 10px;border-radius:999px;border:1px solid ${on ? '#d946ef' : '#475569'};background:${on ? '#d946ef' : '#1e293b'};color:${on ? '#fff' : '#94a3b8'};font-size:11px;font-weight:800;margin:0 5px 5px 0`;
    const chip = (label, on, fn) => { const b = document.createElement('button'); b.style.cssText = chipCss(on); b.innerText = label; b.onclick = fn; return b; };
    const sec = (t, hint) => { const d = document.createElement('div'); d.style.cssText = 'margin:10px 0 5px;font-weight:900;font-size:12px;color:#fbbf24;text-transform:uppercase;letter-spacing:.04em'; d.innerHTML = t + (hint ? `<span style="font-weight:600;color:#64748b;text-transform:none;margin-left:6px">${hint}</span>` : ''); body.appendChild(d); const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center'; body.appendChild(w); return w; };
    const numInput = (get, set, lo, hi) => {
        const i = document.createElement('input'); i.type = 'number'; i.min = lo; i.max = hi; i.value = get();
        i.style.cssText = 'width:74px;padding:5px 8px;border-radius:10px;background:#0f172a;border:1px solid #475569;color:#fff;font-weight:800;font-size:13px;margin-right:8px';
        i.onchange = () => { set(Math.max(lo, Math.min(hi, Math.round(Number(i.value) || lo)))); cfg = normalizeMod(cfg); store(); render(); };
        return i;
    };
    const toggleRow = (label, key, desc) => {
        const w = sec(label, desc);
        w.appendChild(chip(cfg[key] ? 'BẬT' : 'TẮT', cfg[key], () => { cfg[key] = !cfg[key]; store(); render(); }));
    };

    function render() {
        body.innerHTML = '';
        let w = sec('Số tầng', `(1–${CONFIG.tower.maxFloor})`);
        w.appendChild(numInput(() => cfg.floors, v => { cfg.floors = v; }, 1, CONFIG.tower.maxFloor));
        w = sec('Loại quái', 'bật/tắt');
        ENEMY_KEYS.forEach(k => w.appendChild(chip(ENEMY_LABEL[k], cfg.enemies[k] !== false, () => { cfg.enemies[k] = !(cfg.enemies[k] !== false); store(); render(); })));
        w = sec('Thẻ chọn — theo loại', 'tắt = không xuất hiện');
        [['active', 'Chủ động'], ['passive', 'Nội tại'], ['fusion', 'Thần thoại (Cyan)']].forEach(([k, n]) => w.appendChild(chip(n, !cfg.catOff[k], () => { cfg.catOff[k] = !cfg.catOff[k]; store(); render(); })));
        w = sec('Thẻ chọn — theo độ hiếm');
        Object.keys(rarityConfig).forEach(k => w.appendChild(chip(rarityConfig[k].name, !cfg.rarityOff[k], () => { if (cfg.rarityOff[k]) delete cfg.rarityOff[k]; else cfg.rarityOff[k] = true; store(); render(); })));
        w = sec('Thẻ chọn — từng thẻ');
        const ids = cardPool.map(c => c.id).concat(fusionRecipes.map(r => r.id));
        w.appendChild(chip('Bật hết', false, () => { cfg.cardsOff = []; store(); render(); }));
        w.appendChild(chip('Tắt hết', false, () => { cfg.cardsOff = ids.slice(); store(); render(); }));
        ids.forEach(id => {
            const on = !cfg.cardsOff.includes(id);
            w.appendChild(chip((player.skills[id] || {}).name || id, on, () => { const i = cfg.cardsOff.indexOf(id); if (i >= 0) cfg.cardsOff.splice(i, 1); else cfg.cardsOff.push(id); store(); render(); }));
        });
        toggleRow('Điểm kỹ năng', 'skillPoints', 'nhận điểm mỗi cấp để cộng chỉ số');
        toggleRow('Quái hồi sinh', 'monsterRevive', `mỗi quái sống lại 1 lần sau ${CONFIG.modify.monsterReviveSec}s`);
        toggleRow('Chế độ hồi sinh (người chơi)', 'reviveEnabled');
        toggleRow('Điểm hồi sinh', 'checkpoint', 'tắt = hồi sinh ngay tại tầng đang chơi');
        w = sec('Tầng đặt điểm hồi sinh');
        w.appendChild(numInput(() => cfg.checkpointFloor, v => { cfg.checkpointFloor = v; }, 1, cfg.floors));
        w = sec('Số lần được hồi sinh');
        w.appendChild(numInput(() => cfg.reviveUses, v => { cfg.reviveUses = v; }, 0, 99));
    }
    render();

    const msg = document.createElement('div'); msg.style.cssText = 'font-size:11px;color:#86efac;min-height:15px;margin-bottom:4px'; foot.appendChild(msg);
    const toast = t => { msg.innerText = t; };
    const ta = document.createElement('textarea'); ta.rows = 3; ta.placeholder = 'Mã modify (JSON) — Export sẽ hiện ở đây, hoặc dán mã vào rồi bấm Import';
    ta.style.cssText = 'display:none;width:100%;padding:6px 8px;border-radius:10px;background:#0f172a;border:1px solid #475569;color:#e2e8f0;font-size:10px;margin-bottom:6px;font-family:monospace';
    foot.appendChild(ta);
    const row1 = document.createElement('div'); row1.style.cssText = 'display:flex;gap:6px;margin-bottom:6px'; foot.appendChild(row1);
    const btn = (label, css, fn) => { const b = document.createElement('button'); b.innerText = label; b.style.cssText = 'padding:9px 10px;border-radius:12px;font-weight:900;font-size:12px;' + css; b.onclick = fn; return b; };
    const applyText = t => { const o = JSON.parse(t); cfg = normalizeMod(o && o.modify ? o.modify : o); store(); render(); toast('✔ Đã nhập modify'); };
    row1.appendChild(btn('⬆ Export modify', 'flex:1;background:#0ea5e9;color:#fff', () => {
        const txt = JSON.stringify({ type: 'cbvh-modify', version: 1, modify: cfg });
        ta.style.display = 'block'; ta.value = txt; ta.select();
        try { navigator.clipboard.writeText(txt).then(() => toast('✔ Đã sao chép modify vào bộ nhớ tạm'), () => toast('Mã đã hiện ở ô bên trên — hãy sao chép thủ công')); } catch (e) { toast('Mã đã hiện ở ô bên trên — hãy sao chép thủ công'); }
        try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = 'modify.json'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
    }));
    const fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = '.json,application/json'; fileIn.style.display = 'none';
    fileIn.onchange = () => { const f = fileIn.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { applyText(String(rd.result)); } catch (e) { toast('✖ File không hợp lệ'); } }; rd.readAsText(f); };
    foot.appendChild(fileIn);
    row1.appendChild(btn('⬇ Import modify', 'flex:1;background:#8b5cf6;color:#fff', () => {
        if (ta.value.trim()) { try { applyText(ta.value); } catch (e) { toast('✖ Mã JSON không hợp lệ'); } return; }
        try {
            navigator.clipboard.readText().then(t => { try { applyText(t); } catch (e) { ta.style.display = 'block'; toast('Bộ nhớ tạm không có mã hợp lệ — dán mã vào ô rồi bấm Import'); } },
                () => { ta.style.display = 'block'; toast('Dán mã vào ô rồi bấm Import (hoặc chọn file 📁)'); });
        } catch (e) { ta.style.display = 'block'; toast('Dán mã vào ô rồi bấm Import (hoặc chọn file 📁)'); }
    }));
    row1.appendChild(btn('📁', 'flex:0 0 auto;background:#334155;color:#e2e8f0', () => fileIn.click()));
    foot.appendChild(btn('▶ BẮT ĐẦU LEO THÁP (MODIFY)', 'width:100%;background:linear-gradient(to right,#c026d3,#7c3aed);color:#fff;font-size:13px;padding:11px', () => {
        pendingMod = normalizeMod(cfg); modRun = true; ov.remove(); resetGame('tower');
    }));
    document.body.appendChild(ov);
}

// ===== (MỚI) MANA DUY TRÌ + THẺ BĂNG/ĐỘC/LỬA/NƯỚC + BỘ SƯU TẬP =====
function upkeepCost(key) {
    const u = CONFIG.upkeep[key]; if (!u) return 0;
    const lv = Math.max(1, (player.skills[key] || {}).level || 1);
    return (u.perSec || u.perUse || 0) + (u.perLevel || 0) * (lv - 1);
}
let lastManaWarn = 0;
function warnMana() {
    if (Date.now() - lastManaWarn < 2500) return;
    lastManaWarn = Date.now();
    createFloatingText(player.x, player.y - 46, 'THIẾU MANA!', '#60a5fa', 12);
}
function payUse(key) { const c = upkeepCost(key); if (player.mana >= c) { player.mana -= c; return true; } warnMana(); return false; }
function payPerSec(key) { const c = upkeepCost(key) / 60; if (player.mana >= c) { player.mana -= c; return true; } warnMana(); return false; }

let iceZones = [], fireTrails = [];
function onActiveHit(enemy) {                          // Mưa sao băng: kỹ năng đặc biệt trúng địch
    const lv = player.skills.icerain.level;
    if (lv <= 0 || player.iceCd > 0) return;
    const IR = CONFIG.cardsMore.iceRain;
    if (player.mana < IR.minMana) { warnMana(); return; }
    player.iceCd = IR.cd;
    iceZones.push({ x: enemy.x, y: enemy.y, r: IR.radius, t: IR.sec, tick: 15, drain: 0, seed: Math.random() * 100 });
    createFloatingText(enemy.x, enemy.y - 30, 'MƯA SAO BĂNG!', '#7dd3fc', 14);
}
function triggerLastBlast() {                          // Nổ: 1 lần / ván
    const LB = CONFIG.cardsMore.lastBlast, lv = player.skills.lastblast.level;
    player.blastUsed = true;
    player.mana -= player.mana * LB.manaPct;
    const raw = WEAPONS[player.weapon].dmg * (LB.dmgPct + LB.perLevel * (lv - 1));
    skillFx.push({ t: 'ring', x: player.x, y: player.y, r: LB.radius, color: '#fb923c', life: 22, maxLife: 22 });
    createParticles(player.x, player.y, '#fb923c', 30);
    enemies.slice().forEach(e => { if (Math.hypot(e.x - player.x, e.y - player.y) < LB.radius + e.radius) applyDamageToEnemy(e, raw); });
    screenShakeTime = Math.max(screenShakeTime, 14);
    createFloatingText(player.x, player.y - 40, 'BÙNG NỔ!', '#fb923c', 20);
    playSound('crit');
}
function updateFieldZones() {
    if (player.iceCd > 0) player.iceCd -= 1 / 60;
    const w = WEAPONS[player.weapon];
    // --- vùng băng + mưa băng ---
    const IR = CONFIG.cardsMore.iceRain;
    iceZones.forEach(z => {
        z.t -= 1 / 60;
        z.drain += 1 / 60;
        if (z.drain >= 1) {                              // mỗi giây rút 5% mana hiện tại
            z.drain -= 1;
            if (player.mana < IR.minMana) { z.t = 0; warnMana(); }
            else player.mana -= player.mana * IR.manaPctPerSec;
        }
        if (--z.tick <= 0) {
            z.tick = 30;
            const pct = IR.dmgPct + IR.perLevel * (Math.max(1, player.skills.icerain.level) - 1);
            enemies.forEach(e => { if (Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.radius) applyDamageToEnemy(e, w.dmg * pct * 0.5, false, true); });
        }
    });
    iceZones = iceZones.filter(z => z.t > 0);
    // --- vệt lửa ---
    const FT = CONFIG.cardsMore.fireTrail;
    fireTrails.forEach(tr => {
        tr.t -= 1 / 60;
        if (--tr.tick <= 0) {
            tr.tick = 30;
            const pct = FT.dmgPct + FT.perLevel * (Math.max(1, player.skills.firetrail.level) - 1);
            enemies.forEach(e => { if (tr.pts.some(p => Math.hypot(e.x - p.x, e.y - p.y) < FT.width + e.radius)) applyDamageToEnemy(e, w.dmg * pct * 0.5, false, true); });
        }
    });
    fireTrails = fireTrails.filter(tr => tr.t > 0);
    // --- nước suối (hồi máu dần, tốn mana bằng lượng máu hồi) ---
    if (player.springT > 0) {
        player.springT -= 1 / 60;
        const SP = CONFIG.cardsMore.spring, lv = Math.max(1, player.skills.spring.level);
        const heal = player.maxHp * (SP.healPctPerSec + SP.perLevel * (lv - 1)) / 60;
        if (player.hp < player.maxHp) {
            if (player.mana >= heal) {
                player.mana -= heal; player.hp = Math.min(player.maxHp, player.hp + heal);
                if (Math.random() < 0.12) createParticles(player.x + (Math.random() - 0.5) * 30, player.y + 8, '#38bdf8', 1);
            } else warnMana();
        }
    }
    // --- nổ khi sắp chết ---
    if (player.skills.lastblast.level > 0 && !player.blastUsed && player.hp > 0 && player.hp < player.maxHp * CONFIG.cardsMore.lastBlast.hpPct) triggerLastBlast();
}
function drawFieldZones() {
    const t = Date.now() / 1000;
    iceZones.forEach(z => {
        const fade = Math.min(1, z.t / 0.6);
        ctx.save();
        ctx.globalAlpha = 0.18 * fade; ctx.fillStyle = '#7dd3fc';
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.75 * fade; ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2; ctx.beginPath();
        const n = settings.lowEnd ? 7 : 14;
        for (let i = 0; i < n; i++) {
            const px = z.x + (((i * 37 + z.seed * 11) % 100) / 100 - 0.5) * 1.8 * z.r;
            const py = z.y - z.r + ((t * 320 + i * 41) % (z.r * 2));
            ctx.moveTo(px + 3, py - 12); ctx.lineTo(px, py);
        }
        ctx.stroke(); ctx.restore();
    });
    fireTrails.forEach(tr => {
        const fade = Math.min(1, tr.t / 0.8);
        tr.pts.forEach(p => {
            ctx.save(); ctx.globalAlpha = 0.45 * fade; ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(p.x, p.y, CONFIG.cardsMore.fireTrail.width * (0.8 + Math.random() * 0.25), 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 0.6 * fade; ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(p.x, p.y - 4, 13 + Math.random() * 6, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        });
    });
    if (player.springT > 0) {
        ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 6); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(player.x, player.y, player.radius + 9, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
}

// ----- Bộ sưu tập thẻ -----
const RARITY_COL = { common: '#94a3b8', rare: '#3b82f6', epic: '#a855f7', master: '#f59e0b', legendary: '#ef4444', mythic: '#22d3ee' };
const CARD_CATS = [['all', 'Tất cả'], ['special', 'Kỹ năng đặc biệt'], ['stat', 'Thuộc tính'], ['water', 'Nước'], ['fire', 'Lửa'], ['ice', 'Băng'], ['poison', 'Độc'], ['lightning', 'Sét'], ['attack', 'Tấn công']];
const CARD_META = {
    dagger: ['special', 'attack'], lightning: ['special', 'lightning'], laser: ['special', 'attack'], nova: ['special', 'ice'], meteor: ['special', 'fire'], shield: ['special'], thrust: ['special', 'attack'],
    orbit: ['attack'], aura: ['attack'], damage: ['stat'], move_speed: ['stat'], max_hp: ['stat'], magnet: ['stat'], more_xp: ['stat'], regen: ['stat', 'water'], lifesteal: ['stat'],
    freeze: ['ice'], crit: ['stat'], true_dmg: ['stat'], fire: ['fire', 'attack'], poison: ['poison', 'attack'], wave: ['water', 'attack'], shock: ['lightning', 'attack'], spellorb: ['attack'],
    icerain: ['ice'], deepfreeze: ['ice'], toxstack: ['poison'], firetrail: ['fire'], lastblast: ['fire'], spring: ['water'],
    fusion_blade: ['special', 'attack'], fusion_storm: ['special', 'attack'], fusion_thunder: ['special', 'lightning', 'attack'], fusion_vamp: ['special']
};
function unlockCard(id) { if (!SAVE.cards[id]) { SAVE.cards[id] = 1; persist(); } }
function collectionEntries() {
    const out = cardPool.map(c => ({ id: c.id, rarity: c.rarity, name: player.skills[c.id].name, icon: player.skills[c.id].icon, desc: () => { try { return c.getProps().desc; } catch (e) { return ''; } } }));
    fusionRecipes.forEach(r => out.push({ id: r.id, rarity: 'mythic', name: r.name, icon: r.icon, desc: () => r.desc }));
    return out;
}
function openCollection() {
    let tab = 'all', sel = null;
    const old = document.getElementById('collectionModal'); if (old) old.remove();
    const ov = document.createElement('div'); ov.id = 'collectionModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.93);padding:8px';
    const panel = document.createElement('div'); panel.className = 'glass-panel';
    panel.style.cssText = 'width:100%;max-width:640px;max-height:calc(var(--app-h, 100vh) - 16px);display:flex;flex-direction:column;border-radius:22px;border:1px solid rgba(245,158,11,.5);overflow:hidden;background:rgba(15,23,42,.97)';
    ov.appendChild(panel);
    const head = document.createElement('div'); head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px 4px';
    const title = document.createElement('div'); title.style.cssText = 'font-weight:900;color:#fbbf24;font-size:15px'; head.appendChild(title);
    const closeB = document.createElement('button'); closeB.innerText = 'Đóng'; closeB.style.cssText = 'padding:5px 14px;border-radius:12px;background:#334155;color:#e2e8f0;font-weight:800;font-size:12px';
    closeB.onclick = () => ov.remove(); head.appendChild(closeB); panel.appendChild(head);
    const tabs = document.createElement('div'); tabs.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:4px 14px 6px;flex:none'; panel.appendChild(tabs);
    const body = document.createElement('div'); body.style.cssText = 'overflow-y:auto;padding:4px 14px 8px;flex:1;min-height:0'; panel.appendChild(body);
    const detail = document.createElement('div'); detail.style.cssText = 'flex:none;padding:8px 14px calc(10px + env(safe-area-inset-bottom, 0px));border-top:1px solid #334155;font-size:12px;color:#cbd5e1;min-height:58px;line-height:1.45'; panel.appendChild(detail);
    function render() {
        const all = collectionEntries(), got = all.filter(e => SAVE.cards[e.id]).length;
        title.innerText = `🃏 BỘ SƯU TẬP THẺ  ${got}/${all.length}`;
        tabs.innerHTML = '';
        CARD_CATS.forEach(([k, n]) => {
            const b = document.createElement('button'); b.innerText = n;
            const on = tab === k;
            b.style.cssText = `flex:none;padding:5px 11px;border-radius:999px;font-size:11px;font-weight:800;border:1px solid ${on ? '#f59e0b' : '#475569'};background:${on ? '#f59e0b' : '#1e293b'};color:${on ? '#0f172a' : '#cbd5e1'}`;
            b.onclick = () => { tab = k; sel = null; render(); }; tabs.appendChild(b);
        });
        const list = all.filter(e => tab === 'all' || (CARD_META[e.id] || []).includes(tab));
        body.innerHTML = '';
        const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px';
        list.forEach(e => {
            const col = RARITY_COL[e.rarity], un = !!SAVE.cards[e.id];
            const t = document.createElement('button');
            t.style.cssText = `border:2px solid ${col};background:${hexA(col, un ? 0.16 : 0.08)};border-radius:12px;padding:8px 4px;text-align:center;min-height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;${sel === e.id ? 'box-shadow:0 0 0 2px #fff;' : ''}`;
            t.innerHTML = un
                ? `<div style="font-size:24px;color:${col}"><i class="fa-solid ${e.icon}"></i></div><div style="font-size:10px;font-weight:800;color:#fff;line-height:1.2">${e.name}</div><div style="font-size:9px;font-weight:700;color:${col}">${rarityConfig[e.rarity].name}</div>`
                : `<div style="font-size:34px;font-weight:900;color:${col}">?</div>`;
            t.onclick = () => { sel = e.id; render(); };
            grid.appendChild(t);
        });
        if (!list.length) grid.innerHTML = '<div style="color:#64748b;font-size:12px">Không có thẻ nào trong mục này.</div>';
        body.appendChild(grid);
        const e = all.find(x => x.id === sel);
        if (!e) detail.innerHTML = '<span style="color:#64748b">Chạm vào một thẻ để xem chi tiết. Thẻ có dấu “?” chưa được mở khoá — hãy chọn nó trong lúc chơi.</span>';
        else if (!SAVE.cards[e.id]) detail.innerHTML = `<b style="color:${RARITY_COL[e.rarity]}">? ? ?</b> — Độ hiếm: <b>${rarityConfig[e.rarity].name}</b>. Chưa mở khoá: hãy chọn thẻ này trong lúc chơi.`;
        else detail.innerHTML = `<b style="color:${RARITY_COL[e.rarity]}">${e.name}</b> · ${rarityConfig[e.rarity].name}<br>${e.desc()}`;
    }
    render();
    document.body.appendChild(ov);
}
(function () {   // nút 🃏 trên màn hình chờ
    const so = document.getElementById('startOverlay');
    if (!so || document.getElementById('collectionBtn')) return;
    const b = document.createElement('button'); b.id = 'collectionBtn'; b.className = 'glass-panel w-11 h-11 rounded-xl text-xl';
    b.setAttribute('aria-label', 'Bộ sưu tập thẻ'); b.textContent = '🃏';
    b.style.cssText = 'position:fixed; top:max(10px, env(safe-area-inset-top)); right:calc(max(12px, env(safe-area-inset-right)) + 104px); z-index:45';
    b.addEventListener('click', openCollection);
    so.appendChild(b);
})();

// ===== (MỚI) TƯỢNG THẺ / CỔNG / SỰ KIỆN / CỬA HÀNG TƯƠNG TÁC / BUFF =====
let statues = [], portals = [], merchant = null, altar = null, floorEvent = null, pendingStatue = null, floorCleared = false, buffTickFloor = 0;
const EVENTS = {
    twin:     { name: 'Tượng Đôi', icon: '🗿', desc: 'Hai tượng thẻ: chọn 2 thẻ trong tầng này.' },
    blood:    { name: 'Giao Ước Máu', icon: '🩸', desc: 'Hiến máu để đổi lấy 1 thẻ.' },
    curse:    { name: 'Lời Nguyền Vàng', icon: '💀', desc: 'Nhận vàng, đổi lại bị nguyền rủa vài tầng.' },
    blessing: { name: 'Phước Lành', icon: '✨', desc: 'Nhận một buff ngẫu nhiên trong vài tầng.' },
    treasure: { name: 'Kho Báu', icon: '💰', desc: 'Nhận vàng và hồi một ít máu.' },
    fountain: { name: 'Suối Thần', icon: '⛲', desc: 'Hồi phần lớn máu và đầy mana.' },
    gamble:   { name: 'Bàn Cờ May Rủi', icon: '🎲', desc: '50% thưởng lớn, 50% bị phạt.' }
};
function pickEvent() {
    const W = CONFIG.events.weights, keys = Object.keys(W);
    let r = Math.random() * keys.reduce((a, k) => a + W[k], 0);
    for (const k of keys) { r -= W[k]; if (r <= 0) return k; }
    return keys[0];
}
function towerToast(html, ms = 3500) {
    let el = document.getElementById('towerToast');
    if (!el) {
        el = document.createElement('div'); el.id = 'towerToast';
        el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(max(8px, env(safe-area-inset-top)) + 40px);z-index:30;max-width:86vw;padding:8px 14px;border-radius:14px;background:rgba(15,23,42,.92);border:1px solid rgba(250,204,21,.5);color:#fde68a;font-size:12px;font-weight:700;text-align:center;line-height:1.45;pointer-events:none;transition:opacity .4s;opacity:0';
        document.body.appendChild(el);
    }
    el.innerHTML = html; el.style.opacity = '1';
    clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = '0'; }, ms);
}
// ----- buff / debuff theo số tầng -----
function buffAdd(key) { let v = 0; (player.buffs || []).forEach(b => { if (b.key === key) v += b.val; }); return v; }
function addBuff(key, val, floors, label, bad) { (player.buffs = player.buffs || []).push({ key, val, floors, label, bad: !!bad }); refreshBuffHud(); }
function tickBuffs() {
    if (!player.buffs) return;
    player.buffs.forEach(b => { b.floors--; });
    player.buffs = player.buffs.filter(b => b.floors > 0);
    refreshBuffHud();
}
function refreshBuffHud() {
    let el = document.getElementById('buffHud');
    if (!el) {
        el = document.createElement('div'); el.id = 'buffHud';
        el.style.cssText = 'position:fixed;left:max(8px, env(safe-area-inset-left));top:calc(max(8px, env(safe-area-inset-top)) + 58px);z-index:20;font-size:11px;font-weight:800;line-height:1.5;pointer-events:none;text-shadow:0 1px 2px #000';
        document.body.appendChild(el);
    }
    const list = player.buffs || [];
    el.style.display = (gameMode === 'tower' && list.length) ? 'block' : 'none';
    el.innerHTML = list.map(b => `<div style="color:${b.bad ? '#fca5a5' : '#86efac'}">${b.label} · ${b.floors} tầng</div>`).join('');
}
// ----- vị trí & vật thể trong tầng -----
function freeSpot(x, y, r) {
    if (!hitsObs(x, y, r)) return { x, y };
    for (let k = 1; k < 20; k++) for (let a = 0; a < 6.28; a += 0.8) {
        const px = x + Math.cos(a) * k * 30, py = y + Math.sin(a) * k * 30;
        if (!hitsObs(px, py, r) && Math.hypot(px, py) < ARENA_R - 40) return { x: px, y: py };
    }
    return { x, y };
}
const mkObj = (x, y) => Object.assign(freeSpot(x, y, 40), { used: false });
function spawnClearObjects() {            // sau khi dọn sạch tầng thường/boss
    statues = [mkObj(0, 0)];
    merchant = (towerFloor % CONFIG.tower.shopEvery === 0 && towerFloor < TOWER_MAX) ? mkObj(0, 150) : null;
    towerToast(`✅ Tầng ${towerFloor} hoàn thành!<br>Lại gần tượng 🗿 và bấm <b>ĐÁNH</b> để chọn thẻ.` + (merchant ? '<br>🧙 Thương nhân đang chờ bạn.' : ''), 5000);
}
function spawnEventObjects() {            // đầu tầng sự kiện
    const ev = floorEvent;
    if (ev === 'twin') statues = [mkObj(-90, 0), mkObj(90, 0)];
    else altar = mkObj(0, 0);
    towerToast(`${EVENTS[ev].icon} <b>${EVENTS[ev].name}</b> — ${EVENTS[ev].desc}<br>Lại gần và bấm <b>ĐÁNH</b> để tương tác.`, 6000);
}
function openPortals() {
    const next = towerFloor + 1, E = CONFIG.events;
    const withEvent = !floorEvent && towerFloor >= E.minFloor && next < TOWER_MAX && !isBossFloor(next) && next % CONFIG.tower.shopEvery !== 0 && Math.random() < E.portalChance;
    portals = withEvent
        ? [Object.assign(freeSpot(-90, 0, 30), { type: 'normal', armed: false }), Object.assign(freeSpot(90, 0, 30), { type: 'event', armed: false })]
        : [Object.assign(freeSpot(0, 0, 30), { type: 'normal', armed: false })];
    towerToast(withEvent ? '🌀 Cổng lên tầng đã mở — và một cổng <b style="color:#e879f9">SỰ KIỆN</b> bí ẩn!' : `🌀 Cổng lên tầng ${next} đã mở!`, 4000);
    createParticles(player.x, player.y, '#22d3ee', 14);
}
function tryInteract() {
    const R = CONFIG.events.interactRange;
    const near = o => o && !o.used && Math.hypot(o.x - player.x, o.y - player.y) < R + player.radius;
    const st = statues.find(near);
    if (st) { pendingStatue = st; triggerLevelUp(`TƯỢNG THẺ — TẦNG ${towerFloor}`); return true; }
    if (near(altar)) { useAltar(); return true; }
    if (near(merchant)) { openShop(); return true; }
    return false;
}
function useAltar() {
    const ev = floorEvent, E = CONFIG.events, f = towerFloor;
    altar.used = true;
    const gold = n => { n = Math.round(n); player.gold += n; createFloatingText(player.x, player.y - 40, `+${n} vàng`, '#fbbf24', 16); return n; };
    const heal = p => { player.hp = Math.min(player.maxHp, player.hp + player.maxHp * p); createFloatingText(player.x, player.y - 62, `+${Math.round(p * 100)}% máu`, '#4ade80', 16); };
    const hurtPct = p => { const loss = Math.max(0, Math.min(player.hp - 1, player.hp * p)); player.hp -= loss; createFloatingText(player.x, player.y - 62, `-${Math.round(loss)} máu`, '#f87171', 16); return Math.round(loss); };
    let msg = '';
    if (ev === 'blood') {
        const l = hurtPct(E.blood.hpPct);
        statues = [mkObj(0, 0)]; msg = `🩸 Bạn hiến ${l} máu… một tượng thẻ xuất hiện!`;
    } else if (ev === 'curse') {
        const g = gold(E.curse.goldBase + E.curse.goldPerFloor * f);
        addBuff('taken', E.curse.taken, E.curse.floors, `☠ Nguyền rủa: nhận +${Math.round(E.curse.taken * 100)}% sát thương`, true);
        msg = `💀 +${g} vàng, nhưng bạn bị nguyền rủa ${E.curse.floors} tầng!`;
    } else if (ev === 'blessing') {
        const B = E.blessing, opts = [
            ['dmg', B.dmg, `⚔ Phước lành: +${Math.round(B.dmg * 100)}% sát thương`],
            ['speed', B.speed, `💨 Phước lành: +${Math.round(B.speed * 100)}% tốc chạy`],
            ['taken', B.taken, `🛡 Phước lành: giảm ${Math.round(-B.taken * 100)}% sát thương nhận`],
            ['regen', B.regen, `💚 Phước lành: +${B.regen} máu/giây`]
        ];
        const o = opts[Math.floor(Math.random() * opts.length)];
        addBuff(o[0], o[1], B.floors, o[2], false); msg = `✨ ${o[2]} trong ${B.floors} tầng!`;
    } else if (ev === 'treasure') {
        const g = gold(E.treasure.goldBase + E.treasure.goldPerFloor * f); heal(E.treasure.heal); msg = `💰 Kho báu: +${g} vàng và hồi máu!`;
    } else if (ev === 'fountain') {
        heal(E.fountain.heal); player.mana = player.maxMana; msg = '⛲ Suối thần hồi phục máu và mana!';
    } else if (ev === 'gamble') {
        if (Math.random() < 0.5) { const g = gold(E.gamble.goldBase + E.gamble.goldPerFloor * f); msg = `🎲 May mắn! +${g} vàng!`; }
        else { const l = hurtPct(E.gamble.penaltyHp); addBuff('dmg', E.gamble.weak, E.gamble.weakFloors, `🎲 Xui xẻo: ${Math.round(E.gamble.weak * 100)}% sát thương`, true); msg = `🎲 Xui xẻo! -${l} máu và yếu đi ${E.gamble.weakFloors} tầng.`; }
    }
    towerToast(msg, 5000); playSound('levelup');
    if (!statues.length) openPortals();
}
function enterPortal(p) {
    const next = towerFloor + 1;
    portals = []; statues = []; merchant = null; altar = null;
    startFloor(next, p.type === 'event' ? pickEvent() : null);
}
function updateTowerObjects() {
    if (gameMode !== 'tower' || !portals.length) return;
    const R = CONFIG.events.portalRange + player.radius;
    for (const p of portals) {
        const d = Math.hypot(p.x - player.x, p.y - player.y);
        if (!p.armed) { if (d > R + 40) p.armed = true; continue; }   // phải bước ra khỏi cổng một lần trước khi cổng kích hoạt
        if (d < R) { enterPortal(p); break; }
    }
}
function drawTowerObjects() {
    if (gameMode !== 'tower') return;
    const t = Date.now() / 1000, R = CONFIG.events.interactRange + player.radius;
    const label = (txt, x, y, col) => { ctx.save(); ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore(); };
    const emoji = (e, x, y, sz) => { ctx.save(); ctx.font = sz + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); ctx.restore(); };
    const stand = (o, col) => {
        ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 3); ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(o.x, o.y, 44, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(o.x, o.y, 30, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    };
    const hint = o => { if (Math.hypot(o.x - player.x, o.y - player.y) < R) label('ĐÁNH để tương tác', o.x, o.y + 62, '#fde047'); };
    statues.forEach(o => { stand(o, '#f59e0b'); emoji('🗿', o.x, o.y - 4 + Math.sin(t * 2) * 2, 40); label('TƯỢNG THẺ', o.x, o.y - 42, '#fbbf24'); hint(o); });
    if (altar && !altar.used) { stand(altar, '#e879f9'); emoji(EVENTS[floorEvent].icon, altar.x, altar.y - 4 + Math.sin(t * 2) * 2, 40); label(EVENTS[floorEvent].name, altar.x, altar.y - 42, '#f0abfc'); hint(altar); }
    if (merchant) { stand(merchant, '#22c55e'); emoji('🧙', merchant.x, merchant.y - 4, 40); label('CỬA HÀNG', merchant.x, merchant.y - 42, '#86efac'); hint(merchant); }
    portals.forEach(p => {
        const col = p.type === 'event' ? '#e879f9' : '#22d3ee', pu = 1 + 0.08 * Math.sin(t * 4);
        ctx.save(); ctx.translate(p.x, p.y);
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 40 * pu); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, hexA(col, 0.6)); g.addColorStop(1, hexA(col, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 40 * pu, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(t * (1.2 + i * 0.6) * (i % 2 ? -1 : 1)); ctx.beginPath(); ctx.arc(0, 0, 20 + i * 8, 0, 4.2); ctx.stroke(); ctx.restore(); }
        ctx.restore();
        label(p.type === 'event' ? 'CỔNG SỰ KIỆN' : `CỔNG LÊN TẦNG ${towerFloor + 1}`, p.x, p.y - 52, col);
    });
}

let hazards = [], playerStrikes = [];

// Player Data & Skill Registry
const player = {
    x: 0,
    y: 0,
    radius: CONFIG.player.radius,
    speed: CONFIG.player.speed,
    hp: CONFIG.player.maxHp,
    maxHp: CONFIG.player.maxHp,
    level: 1,
    xp: 0,
    nextXp: CONFIG.player.firstLevelXp,
    regen: CONFIG.player.regen,            // HP regen per second
    magnetRadius: CONFIG.player.magnetRadius,     // Magnet attraction radius
    xpMultiplier: CONFIG.player.xpMultiplier,     // More XP multiplier
    facingAngle: 0,
    normalAttackCd: 0,
    lastBossSpawnLevel: 0, // Fix boss repeated spawn bug!
    mana: CONFIG.player.mana, maxMana: CONFIG.player.mana, manaRegen: CONFIG.player.manaRegen,
    defense: 0, skillPoints: 0, skillPower: 1, statAtk: 0,
    statLv: { hp: 0, def: 0, atk: 0, skill: 0, mana: 0 },
    weapon: 'sword', comboStep: 0, comboTimer: 0, gold: 0, shield: 0, shieldTimer: 0, stunT: 0, stunImmune: 0, swingT: 0,

    // Skill Slots
    activeSlots: [null, null],
    activeCdTimers: [0, 0],

    // Skill Registry
    skills: {
        // Active Skills
        dagger: { id: 'dagger', name: 'Dao Ma Thuật', level: 1, maxLevel: 5, icon: 'fa-wand-magic-sparkles', type: 'active', cd: 1.5, mana: 12 },
        lightning: { id: 'lightning', name: 'Sét Đánh', level: 0, maxLevel: 5, icon: 'fa-bolt-lightning', type: 'active', cd: 3.0, mana: 20 },
        laser: { id: 'laser', name: 'Tia Laser Tối Thượng', level: 0, maxLevel: 5, icon: 'fa-sun', type: 'active', cd: 4.5, mana: 30 },
        nova: { id: 'nova', name: 'Băng Giá Bùng Nổ', level: 0, maxLevel: 5, icon: 'fa-icicles', type: 'active', cd: 5.0, mana: 25 },
        meteor: { id: 'meteor', name: 'Thiên Thạch Giáng Thế', level: 0, maxLevel: 5, icon: 'fa-meteor', type: 'active', cd: 6.0, mana: 28 },
        shield: { id: 'shield', name: 'Khiên Năng Lượng', level: 0, maxLevel: 5, icon: 'fa-shield-halved', type: 'active', cd: 12.0, mana: 22 },

        thrust: { id: 'thrust', name: 'Đâm Xung Phong', level: 0, maxLevel: 5, icon: 'fa-angles-right', type: 'active', cd: 30, mana: 60 },

        // Passive / Auto Skills
        orbit: { id: 'orbit', name: 'Vòng Xoáy Lưỡi Đao', level: 0, maxLevel: 5, icon: 'fa-circle-notch', type: 'passive' },
        aura: { id: 'aura', name: 'Hào Quang Thánh Sĩ', level: 0, maxLevel: 5, icon: 'fa-fire', type: 'passive' },
        damage: { id: 'damage', name: 'Sức Mạnh Cuồng Thần', level: 0, maxLevel: 5, icon: 'fa-hand-fist', type: 'passive' },
        move_speed: { id: 'move_speed', name: 'Thần Tốc', level: 0, maxLevel: 5, icon: 'fa-person-running', type: 'passive' },
        max_hp: { id: 'max_hp', name: 'Sinh Lực Bền Vững', level: 0, maxLevel: 5, icon: 'fa-heart-pulse', type: 'passive' },

        // NEW Passive Skills
        magnet: { id: 'magnet', name: 'Nam Châm Thần Hỏa', level: 0, maxLevel: 5, icon: 'fa-magnet', type: 'passive' },
        more_xp: { id: 'more_xp', name: 'Tri Thức Uyển Chuyển', level: 0, maxLevel: 5, icon: 'fa-graduation-cap', type: 'passive' },
        regen: { id: 'regen', name: 'Tự Chữa Lành', level: 0, maxLevel: 5, icon: 'fa-kit-medical', type: 'passive' },
        lifesteal: { id: 'lifesteal', name: 'Huyết Ma Thuật', level: 0, maxLevel: 5, icon: 'fa-vial', type: 'passive' },
        freeze: { id: 'freeze', name: 'Băng Trầm Băng Hàn', level: 0, maxLevel: 5, icon: 'fa-snowflake', type: 'passive' },
        crit: { id: 'crit', name: 'Tâm Mắt Khát Máu', level: 0, maxLevel: 5, icon: 'fa-crosshairs', type: 'passive' },
        true_dmg: { id: 'true_dmg', name: 'Sát Thương Chuẩn', level: 0, maxLevel: 5, icon: 'fa-shield-virus', type: 'passive' },
        fire: { id: 'fire', name: 'Hỏa Ấn Thiêu Đốt', level: 0, maxLevel: 5, icon: 'fa-fire-flame-curved', type: 'passive' },
        poison: { id: 'poison', name: 'Độc Tố Ăn Mòn', level: 0, maxLevel: 5, icon: 'fa-skull-crossbones', type: 'passive' },
        wave: { id: 'wave', name: 'Sóng Chém Xung Kích', level: 0, maxLevel: 5, icon: 'fa-water', type: 'passive' },
        shock: { id: 'shock', name: 'Chớp Tê Liệt', level: 0, maxLevel: 5, icon: 'fa-bolt', type: 'passive' },
        spellorb: { id: 'spellorb', name: 'Cầu Phép Tự Động', level: 0, maxLevel: 5, icon: 'fa-hat-wizard', type: 'passive' },
        icerain: { id: 'icerain', name: 'Mưa Sao Băng', level: 0, maxLevel: 5, icon: 'fa-snowflake', type: 'passive' },
        deepfreeze: { id: 'deepfreeze', name: 'Cực Hàn', level: 0, maxLevel: 5, icon: 'fa-temperature-low', type: 'passive' },
        toxstack: { id: 'toxstack', name: 'Độc Tầng', level: 0, maxLevel: 5, icon: 'fa-layer-group', type: 'passive' },
        firetrail: { id: 'firetrail', name: 'Lửa Lướt', level: 0, maxLevel: 5, icon: 'fa-fire', type: 'passive' },
        lastblast: { id: 'lastblast', name: 'Nổ', level: 0, maxLevel: 5, icon: 'fa-bomb', type: 'passive' },
        spring: { id: 'spring', name: 'Nước Suối', level: 0, maxLevel: 5, icon: 'fa-droplet', type: 'passive' },

        // Mythic Fusions (Cyan)
        fusion_blade: { id: 'fusion_blade', name: 'Ma Kiếm Vô Song', level: 0, maxLevel: 1, icon: 'fa-ring', type: 'fusion', color: 'cyan' },
        fusion_storm: { id: 'fusion_storm', name: 'Thiên Tai Phong Bão', level: 0, maxLevel: 1, icon: 'fa-tornado', type: 'fusion', color: 'cyan' },
        fusion_thunder: { id: 'fusion_thunder', name: 'Lôi Thần Trừng Phạt', level: 0, maxLevel: 1, icon: 'fa-cloud-showers-heavy', type: 'fusion', color: 'cyan' },
        fusion_vamp: { id: 'fusion_vamp', name: 'Huyết Hào Quang', level: 0, maxLevel: 1, icon: 'fa-ankh', type: 'fusion', color: 'cyan' }
    },

    // Helper methods for damage calculations
    getDamageMultiplier() {
        // Fix bug: Properly apply damage boost (+25% per level)
        return Math.max(0.2, 1 + (this.skills.damage.level * CONFIG.passives.damagePerLevel) + this.statAtk * CONFIG.stats.atk + buffAdd('dmg'));
    },
    getCritChance() {
        return CONFIG.passives.critBase + (this.skills.crit.level * CONFIG.passives.critPerLevel);
    },
    getCritMultiplier() {
        return CONFIG.passives.critMult;
    },
    getTrueDmgChance() {
        return this.skills.true_dmg.level * CONFIG.passives.trueDmgPerLevel;
    },
    getLifestealPercent() {
        return this.skills.lifesteal.level * CONFIG.passives.lifestealPerLevel;
    },
    getFreezeChance() {
        return this.skills.freeze.level * CONFIG.passives.freezeChancePerLevel;
    }
};

['dagger', 'lightning', 'laser', 'nova', 'meteor', 'shield', 'thrust'].forEach(id => {
    player.skills[id].cd = CONFIG.activeSkills[id].cd;
    player.skills[id].mana = CONFIG.activeSkills[id].mana;
});
let pendingSkillToEquip = null;

// Fusion Combo Recipes
const fusionRecipes = [
    {
        id: 'fusion_blade',
        name: 'Ma Kiếm Vô Song',
        desc: 'Phóng ra 8 Ma Kiếm Thần Thoại xoay càn quét toàn màn hình',
        req1: { id: 'dagger', name: 'Dao Ma Thuật', level: 5 },
        req2: { id: 'damage', name: 'Sức Mạnh Cuồng Thần', level: 5 },
        icon: 'fa-ring'
    },
    {
        id: 'fusion_storm',
        name: 'Thiên Tai Phong Bão',
        desc: 'Siêu bão Cyan hút quái vật và gây sát thương liên tục',
        req1: { id: 'orbit', name: 'Vòng Xoáy Lưỡi Đao', level: 5 },
        req2: { id: 'aura', name: 'Hào Quang Thánh Sĩ', level: 5 },
        icon: 'fa-tornado'
    },
    {
        id: 'fusion_thunder',
        name: 'Lôi Thần Trừng Phạt',
        desc: 'Mưa sấm sét Cyan giáng liên tục tàn phá diện rộng',
        req1: { id: 'lightning', name: 'Sét Đánh', level: 5 },
        req2: { id: 'move_speed', name: 'Thần Tốc', level: 5 },
        icon: 'fa-cloud-showers-heavy'
    },
    {
        id: 'fusion_vamp',
        name: 'Huyết Hào Quang',
        desc: 'Hào quang Cyan thiêu đốt quái và hồi máu liên tục cho người chơi',
        req1: { id: 'aura', name: 'Hào Quang Thánh Sĩ', level: 5 },
        req2: { id: 'max_hp', name: 'Sinh Lực Bền Vững', level: 5 },
        icon: 'fa-ankh'
    }
];

// Rarity Definitions
const rarityConfig = {
    common: { name: 'Thường', class: 'rarity-common', badgeBg: 'bg-slate-700 text-slate-200' },
    rare: { name: 'Hiếm', class: 'rarity-rare', badgeBg: 'bg-blue-600 text-white' },
    epic: { name: 'Cực Phẩm', class: 'rarity-epic', badgeBg: 'bg-purple-600 text-white' },
    master: { name: 'Tinh Diệu', class: 'rarity-master', badgeBg: 'bg-amber-500 text-slate-950 font-extrabold' },
    legendary: { name: 'Huyền Thoại', class: 'rarity-legendary', badgeBg: 'bg-red-600 text-white font-extrabold' },
    mythic: { name: 'Thần Thoại', class: 'rarity-mythic', badgeBg: 'bg-cyan-400 text-slate-950 font-black' }
};

// Cards Pool
const cardPool = [
    {
        id: 'dagger', rarity: 'common',
        getProps: () => ({ title: player.skills.dagger.level === 0 ? 'Dao Ma Thuật (Chủ Động)' : `Dao Ma Thuật (Lv.${player.skills.dagger.level + 1})`, desc: 'Kích hoạt: Phóng liên hoàn dao ma thuật sát thương lớn.', icon: 'fa-wand-magic-sparkles' }),
        canAppear: () => player.skills.dagger.level < player.skills.dagger.maxLevel,
        apply: () => handleAcquireActiveSkill('dagger')
    },
    {
        id: 'lightning', rarity: 'rare',
        getProps: () => ({ title: player.skills.lightning.level === 0 ? 'Sét Đánh (Chủ Động)' : `Sét Đánh (Lv.${player.skills.lightning.level + 1})`, desc: 'Kích hoạt: Giáng sấm sét tàn phá đám quái.', icon: 'fa-bolt-lightning' }),
        canAppear: () => player.skills.lightning.level < player.skills.lightning.maxLevel,
        apply: () => handleAcquireActiveSkill('lightning')
    },
    {
        id: 'laser', rarity: 'master',
        getProps: () => ({ title: player.skills.laser.level === 0 ? 'Tia Laser Tối Thượng' : `Tia Laser Tối Thượng (Lv.${player.skills.laser.level + 1})`, desc: 'Kích hoạt: Bắn chùm tia laser xuyên phá thiêu rụi kẻ địch.', icon: 'fa-sun' }),
        canAppear: () => player.skills.laser.level < player.skills.laser.maxLevel,
        apply: () => handleAcquireActiveSkill('laser')
    },
    {
        id: 'nova', rarity: 'epic',
        getProps: () => ({ title: player.skills.nova.level === 0 ? 'Băng Giá Bùng Nổ (Chủ Động)' : `Băng Giá Bùng Nổ (Lv.${player.skills.nova.level + 1})`, desc: 'Kích hoạt: Nổ băng quanh người, gây sát thương và đóng băng quái xung quanh.', icon: 'fa-icicles' }),
        canAppear: () => player.skills.nova.level < player.skills.nova.maxLevel,
        apply: () => handleAcquireActiveSkill('nova')
    },
    {
        id: 'meteor', rarity: 'master',
        getProps: () => ({ title: player.skills.meteor.level === 0 ? 'Thiên Thạch Giáng Thế (Chủ Động)' : `Thiên Thạch Giáng Thế (Lv.${player.skills.meteor.level + 1})`, desc: 'Kích hoạt: Triệu hồi thiên thạch giáng xuống kẻ địch sau một nhịp báo trước.', icon: 'fa-meteor' }),
        canAppear: () => player.skills.meteor.level < player.skills.meteor.maxLevel,
        apply: () => handleAcquireActiveSkill('meteor')
    },
    {
        id: 'shield', rarity: 'rare',
        getProps: () => ({ title: player.skills.shield.level === 0 ? 'Khiên Năng Lượng (Chủ Động)' : `Khiên Năng Lượng (Lv.${player.skills.shield.level + 1})`, desc: 'Kích hoạt: Tạo khiên hấp thụ sát thương trong 6 giây.', icon: 'fa-shield-halved' }),
        canAppear: () => player.skills.shield.level < player.skills.shield.maxLevel,
        apply: () => handleAcquireActiveSkill('shield')
    },
    {
        id: 'orbit', rarity: 'rare',
        getProps: () => ({ title: player.skills.orbit.level === 0 ? 'Vòng Xoáy Lưỡi Đao' : `Vòng Xoáy Lưỡi Đao (Lv.${player.skills.orbit.level + 1})`, desc: 'Tự động: Lưỡi đao xoay quanh bảo vệ người chơi.', icon: 'fa-circle-notch' }),
        canAppear: () => player.skills.orbit.level < player.skills.orbit.maxLevel,
        apply: () => player.skills.orbit.level++
    },
    {
        id: 'aura', rarity: 'epic',
        getProps: () => ({ title: player.skills.aura.level === 0 ? 'Hào Quang Thánh Sĩ' : `Hào Quang Thánh Sĩ (Lv.${player.skills.aura.level + 1})`, desc: 'Tự động: Tạo vòng lửa thiêu đốt quái vật áp sát.', icon: 'fa-fire' }),
        canAppear: () => player.skills.aura.level < player.skills.aura.maxLevel,
        apply: () => player.skills.aura.level++
    },
    {
        id: 'damage', rarity: 'epic',
        getProps: () => ({ title: player.skills.damage.level === 0 ? 'Sức Mạnh Cuồng Thần' : `Sức Mạnh Cuồng Thần (Lv.${player.skills.damage.level + 1})`, desc: `Nội tại: Gia tăng +${Math.round(CONFIG.passives.damagePerLevel * 100)}% Tổng sát thương cho mọi chiêu thức.`, icon: 'fa-hand-fist' }),
        canAppear: () => player.skills.damage.level < player.skills.damage.maxLevel,
        apply: () => player.skills.damage.level++
    },
    {
        id: 'move_speed', rarity: 'common',
        getProps: () => ({ title: player.skills.move_speed.level === 0 ? 'Thần Tốc' : `Thần Tốc (Lv.${player.skills.move_speed.level + 1})`, desc: `Nội tại: Tăng +${Math.round((CONFIG.passives.moveSpeedMult - 1) * 100)}% Tốc độ di chuyển.`, icon: 'fa-person-running' }),
        canAppear: () => player.skills.move_speed.level < player.skills.move_speed.maxLevel,
        apply: () => { player.skills.move_speed.level++; player.speed *= CONFIG.passives.moveSpeedMult; }
    },
    {
        id: 'max_hp', rarity: 'master',
        getProps: () => ({ title: player.skills.max_hp.level === 0 ? 'Sinh Lực Bền Vững' : `Sinh Lực Bền Vững (Lv.${player.skills.max_hp.level + 1})`, desc: `Nội tại: Tăng +${CONFIG.passives.maxHpPerLevel} HP tối đa và hồi ngay ${Math.round(CONFIG.passives.maxHpHealPct * 100)}% HP.`, icon: 'fa-heart-pulse' }),
        canAppear: () => player.skills.max_hp.level < player.skills.max_hp.maxLevel,
        apply: () => { player.skills.max_hp.level++; player.maxHp += CONFIG.passives.maxHpPerLevel; player.hp = Math.min(player.maxHp, player.hp + player.maxHp * CONFIG.passives.maxHpHealPct); }
    },

    // NEW SUPPORT & PASSIVE CARDS
    {
        id: 'magnet', rarity: 'common',
        getProps: () => ({ title: player.skills.magnet.level === 0 ? 'Nam Châm Thần Hỏa' : `Nam Châm Thần Hỏa (Lv.${player.skills.magnet.level + 1})`, desc: `Bổ trợ: Mở rộng +${CONFIG.passives.magnetPerLevel}px phạm vi tự động hút XP từ xa.`, icon: 'fa-magnet' }),
        canAppear: () => player.skills.magnet.level < player.skills.magnet.maxLevel,
        apply: () => { player.skills.magnet.level++; player.magnetRadius += CONFIG.passives.magnetPerLevel; }
    },
    {
        id: 'more_xp', rarity: 'rare',
        getProps: () => ({ title: player.skills.more_xp.level === 0 ? 'Tri Thức Uyển Chuyển' : `Tri Thức Uyển Chuyển (Lv.${player.skills.more_xp.level + 1})`, desc: `Bổ trợ: Tăng thêm +${Math.round(CONFIG.passives.xpPerLevel * 100)}% lượng XP nhận được khi nhặt ngọc.`, icon: 'fa-graduation-cap' }),
        canAppear: () => player.skills.more_xp.level < player.skills.more_xp.maxLevel,
        apply: () => { player.skills.more_xp.level++; player.xpMultiplier += CONFIG.passives.xpPerLevel; }
    },
    {
        id: 'regen', rarity: 'epic',
        getProps: () => ({ title: player.skills.regen.level === 0 ? 'Tự Chữa Lành' : `Tự Chữa Lành (Lv.${player.skills.regen.level + 1})`, desc: `Nội tại: Hồi phục +${CONFIG.passives.regenPerLevel} HP mỗi giây liên tục.`, icon: 'fa-kit-medical' }),
        canAppear: () => player.skills.regen.level < player.skills.regen.maxLevel,
        apply: () => { player.skills.regen.level++; player.regen += CONFIG.passives.regenPerLevel; }
    },
    {
        id: 'lifesteal', rarity: 'master',
        getProps: () => ({ title: player.skills.lifesteal.level === 0 ? 'Huyết Ma Thuật' : `Huyết Ma Thuật (Lv.${player.skills.lifesteal.level + 1})`, desc: `Nội tại: Chuyển ${Math.round(CONFIG.passives.lifestealPerLevel * 100)}% sát thương gây ra thành máu hồi phục.`, icon: 'fa-vial' }),
        canAppear: () => player.skills.lifesteal.level < player.skills.lifesteal.maxLevel,
        apply: () => player.skills.lifesteal.level++
    },
    {
        id: 'freeze', rarity: 'rare',
        getProps: () => ({ title: player.skills.freeze.level === 0 ? 'Băng Trầm Băng Hàn' : `Băng Trầm Băng Hàn (Lv.${player.skills.freeze.level + 1})`, desc: `Nội tại: +${Math.round(CONFIG.passives.freezeChancePerLevel * 100)}% tỷ lệ đóng băng quái vật trong ${CONFIG.freeze.sec} giây.`, icon: 'fa-snowflake' }),
        canAppear: () => player.skills.freeze.level < player.skills.freeze.maxLevel,
        apply: () => player.skills.freeze.level++
    },
    {
        id: 'crit', rarity: 'legendary',
        getProps: () => ({ title: player.skills.crit.level === 0 ? 'Tâm Mắt Khát Máu' : `Tâm Mắt Khát Máu (Lv.${player.skills.crit.level + 1})`, desc: `Nội tại: +${Math.round(CONFIG.passives.critPerLevel * 100)}% Tỷ lệ Chí Mạng (Chí mạng BỎ QUA lớp phòng ngự).`, icon: 'fa-crosshairs' }),
        canAppear: () => player.skills.crit.level < player.skills.crit.maxLevel,
        apply: () => player.skills.crit.level++
    },
    {
        id: 'true_dmg', rarity: 'legendary',
        getProps: () => ({ title: player.skills.true_dmg.level === 0 ? 'Sát Thương Chuẩn' : `Sát Thương Chuẩn (Lv.${player.skills.true_dmg.level + 1})`, desc: `Nội tại: +${Math.round(CONFIG.passives.trueDmgPerLevel * 100)}% Tỷ lệ đòn đánh là Sát Thương Chuẩn (Bỏ qua giáp).`, icon: 'fa-shield-virus' }),
        canAppear: () => player.skills.true_dmg.level < player.skills.true_dmg.maxLevel,
        apply: () => player.skills.true_dmg.level++
    }
    ,{
        id: 'fire', rarity: 'epic',
        getProps: () => ({ title: player.skills.fire.level === 0 ? 'Hỏa Ấn Thiêu Đốt' : `Hỏa Ấn Thiêu Đốt (Lv.${player.skills.fire.level + 1})`, desc: `Nội tại: Mỗi đòn đánh thường gây CHÁY ${CONFIG.status.fire.sec}s (${CONFIG.status.fire.dpsBase + CONFIG.status.fire.dpsPerLevel * (player.skills.fire.level + 1)} sát thương/giây).`, icon: 'fa-fire-flame-curved' }),
        canAppear: () => player.skills.fire.level < player.skills.fire.maxLevel,
        apply: () => player.skills.fire.level++
    }
    ,{
        id: 'poison', rarity: 'epic',
        getProps: () => ({ title: player.skills.poison.level === 0 ? 'Độc Tố Ăn Mòn' : `Độc Tố Ăn Mòn (Lv.${player.skills.poison.level + 1})`, desc: `Nội tại: Mỗi đòn đánh thường gây ĐỘC ${CONFIG.status.poison.sec}s, thêm sát thương theo máu tối đa của mục tiêu.`, icon: 'fa-skull-crossbones' }),
        canAppear: () => player.skills.poison.level < player.skills.poison.maxLevel,
        apply: () => player.skills.poison.level++
    }
    ,{
        id: 'wave', rarity: 'master',
        getProps: () => ({ title: player.skills.wave.level === 0 ? 'Sóng Chém Xung Kích' : `Sóng Chém Xung Kích (Lv.${player.skills.wave.level + 1})`, desc: `Nội tại: Mỗi đòn đánh thường tạo ${player.skills.wave.level + 1} làn sóng nước hình quạt bay thẳng về trước (mỗi cấp +1 làn sóng, +${Math.round(CONFIG.cardsNew.wave.dmgGrowth * 100)}% sát thương/làn).`, icon: 'fa-water' }),
        canAppear: () => player.skills.wave.level < player.skills.wave.maxLevel,
        apply: () => player.skills.wave.level++
    }
    ,{
        id: 'shock', rarity: 'epic',
        getProps: () => {
            const lv = player.skills.shock.level + 1, S = CONFIG.cardsNew.shock;
            return { title: player.skills.shock.level === 0 ? 'Chớp Tê Liệt' : `Chớp Tê Liệt (Lv.${lv})`, desc: `Nội tại: Đòn đánh thường có ${Math.round((S.chance + S.chancePerLevel * (lv - 1)) * 100)}% gây TÊ LIỆT ${S.paralyzeSec}s (${S.dmgBase + S.dmgPerLevel * lv} sát thương) và ${Math.round((S.chainChance + S.chainChancePerLevel * (lv - 1)) * 100)}% truyền điện qua ${lv} quái gần nhất.`, icon: 'fa-bolt' };
        },
        canAppear: () => player.skills.shock.level < player.skills.shock.maxLevel,
        apply: () => player.skills.shock.level++
    }
    ,{
        id: 'spellorb', rarity: 'master',
        getProps: () => {
            const lv = player.skills.spellorb.level + 1, O = CONFIG.cardsNew.spellOrb;
            return { title: player.skills.spellorb.level === 0 ? 'Cầu Phép Tự Động' : `Cầu Phép Tự Động (Lv.${lv})`, desc: `Nội tại: Mỗi ${O.interval}s ném ${lv} quả cầu phép vào quái gần nhất (${O.dmgBase + O.dmgPerLevel * lv} sát thương/quả).`, icon: 'fa-hat-wizard' };
        },
        canAppear: () => player.skills.spellorb.level < player.skills.spellorb.maxLevel,
        apply: () => player.skills.spellorb.level++
    }
    ,{
        id: 'thrust', rarity: 'master',
        getProps: () => {
            const lv = player.skills.thrust.level + 1, T = CONFIG.activeSkills.thrust;
            return { title: player.skills.thrust.level === 0 ? 'Đâm Xung Phong (Chủ Động)' : `Đâm Xung Phong (Lv.${lv})`, desc: `Kích hoạt: Lùi lấy đà ${T.windupSec}s (miễn khống) rồi lao thẳng gây ${Math.round((T.dmgPct + T.dmgPctPerLevel * (lv - 1)) * 100)}% sát thương hiện tại. Tốn ${activeSkillMana({ mana: T.mana, level: lv })} mana.`, icon: 'fa-angles-right' };
        },
        canAppear: () => player.skills.thrust.level < player.skills.thrust.maxLevel,
        apply: () => handleAcquireActiveSkill('thrust')
    }
    ,{
        id: 'icerain', rarity: 'master',
        getProps: () => {
            const lv = player.skills.icerain.level + 1, IR = CONFIG.cardsMore.iceRain;
            return { title: player.skills.icerain.level === 0 ? 'Mưa Sao Băng' : `Mưa Sao Băng (Lv.${lv})`, desc: `Khi kỹ năng đặc biệt trúng địch: tạo vùng băng giá ${IR.sec}s, mưa băng gây ${Math.round((IR.dmgPct + IR.perLevel * (lv - 1)) * 100)}% sát thương cơ bản/giây. Hồi ${IR.cd}s, mỗi giây rút ${Math.round(IR.manaPctPerSec * 100)}% mana hiện tại.`, icon: 'fa-snowflake' };
        },
        canAppear: () => player.skills.icerain.level < player.skills.icerain.maxLevel && player.activeSlots.some(Boolean),
        apply: () => player.skills.icerain.level++
    }
    ,{
        id: 'deepfreeze', rarity: 'rare',
        getProps: () => {
            const lv = player.skills.deepfreeze.level + 1, DF = CONFIG.cardsMore.deepFreeze;
            return { title: player.skills.deepfreeze.level === 0 ? 'Cực Hàn' : `Cực Hàn (Lv.${lv})`, desc: `Quái đang bị ĐÓNG BĂNG nhận thêm ${Math.round((DF.bonus + DF.perLevel * (lv - 1)) * 100)}% sát thương.`, icon: 'fa-temperature-low' };
        },
        canAppear: () => player.skills.deepfreeze.level < player.skills.deepfreeze.maxLevel && (player.skills.freeze.level > 0 || player.skills.nova.level > 0),
        apply: () => player.skills.deepfreeze.level++
    }
    ,{
        id: 'toxstack', rarity: 'epic',
        getProps: () => {
            const lv = player.skills.toxstack.level + 1, TS = CONFIG.cardsMore.toxStack;
            return { title: player.skills.toxstack.level === 0 ? 'Độc Tầng' : `Độc Tầng (Lv.${lv})`, desc: `Quái dính độc thêm lần nữa sẽ cộng 1 tầng (tối đa ${lv + 1} tầng). Mỗi tầng tăng ${Math.round(TS.perStack * 100)}% sát thương độc.`, icon: 'fa-layer-group' };
        },
        canAppear: () => player.skills.toxstack.level < player.skills.toxstack.maxLevel && player.skills.poison.level > 0,
        apply: () => player.skills.toxstack.level++
    }
    ,{
        id: 'firetrail', rarity: 'epic',
        getProps: () => {
            const lv = player.skills.firetrail.level + 1, FT = CONFIG.cardsMore.fireTrail;
            return { title: player.skills.firetrail.level === 0 ? 'Lửa Lướt' : `Lửa Lướt (Lv.${lv})`, desc: `Khi dùng Đâm Xung Phong: để lại vệt lửa ${FT.sec}s trên đường đi, gây ${Math.round((FT.dmgPct + FT.perLevel * (lv - 1)) * 100)}% sát thương cơ bản/giây cho quái trong vùng.`, icon: 'fa-fire' };
        },
        canAppear: () => player.skills.firetrail.level < player.skills.firetrail.maxLevel && player.skills.thrust.level > 0,
        apply: () => player.skills.firetrail.level++
    }
    ,{
        id: 'lastblast', rarity: 'master',
        getProps: () => {
            const lv = player.skills.lastblast.level + 1, LB = CONFIG.cardsMore.lastBlast;
            return { title: player.skills.lastblast.level === 0 ? 'Nổ' : `Nổ (Lv.${lv})`, desc: `1 lần/ván: khi máu dưới ${Math.round(LB.hpPct * 100)}% tự bùng nổ gây ${Math.round((LB.dmgPct + LB.perLevel * (lv - 1)) * 100)}% sát thương cơ bản xung quanh, rút ${Math.round(LB.manaPct * 100)}% mana hiện tại.`, icon: 'fa-bomb' };
        },
        canAppear: () => player.skills.lastblast.level < player.skills.lastblast.maxLevel && !player.blastUsed,
        apply: () => player.skills.lastblast.level++
    }
    ,{
        id: 'spring', rarity: 'rare',
        getProps: () => {
            const lv = player.skills.spring.level + 1, SP = CONFIG.cardsMore.spring;
            return { title: player.skills.spring.level === 0 ? 'Nước Suối' : `Nước Suối (Lv.${lv})`, desc: `Khi kích hoạt Khiên: hồi dần ${((SP.healPctPerSec + SP.perLevel * (lv - 1)) * 100).toFixed(2)}% máu tối đa/giây trong ${SP.sec}s, mỗi giây rút lượng mana bằng máu hồi được.`, icon: 'fa-droplet' };
        },
        canAppear: () => player.skills.spring.level < player.skills.spring.maxLevel && player.skills.shield.level > 0,
        apply: () => player.skills.spring.level++
    }
];

// (mới) thêm dòng mô tả mana duy trì cho các thẻ nội tại/bị động
cardPool.forEach(c => {
    if (!CONFIG.upkeep[c.id]) return;
    const g = c.getProps;
    c.getProps = () => {
        const p = g(), u = CONFIG.upkeep[c.id], lv = player.skills[c.id].level + 1;
        const cost = (u.perSec || u.perUse || 0) + (u.perLevel || 0) * (lv - 1);
        p.desc += ` [Mana: -${+cost.toFixed(2)}${u.perSec ? '/giây' : '/lần'}; thiếu mana sẽ tạm vô hiệu]`;
        return p;
    };
});

// Damage Calculation Engine with Defense, Crit & True Damage
function applyDamageToEnemy(enemy, rawDamage, isMelee = false, isTick = false, isBasic = false, isActive = false, noLeech = false) {
    const dmgMult = player.getDamageMultiplier();
    let baseDamage = rawDamage * dmgMult;

    let isCrit = Math.random() < player.getCritChance();
    let isTrueDmg = Math.random() < player.getTrueDmgChance();

    if (isCrit) {
        baseDamage *= player.getCritMultiplier();
    }

    // Defense Logic: Crit or True Damage completely bypasses defense!
    let finalDamage = baseDamage;
    if (!isCrit && !isTrueDmg) {
        finalDamage = Math.max(1, baseDamage - enemy.defense);
    }

    if (enemy.shieldTimer > 0) finalDamage *= (1 - CONFIG.bossSkills.shieldReduce);
    if (enemy.dizzyT > 0) finalDamage *= 1 + CONFIG.tower.dizzyDmgBonus;
    if (enemy.freezeTimer > 0 && player.skills.deepfreeze.level > 0) {      // Cực hàn
        const DF = CONFIG.cardsMore.deepFreeze;
        finalDamage *= 1 + DF.bonus + DF.perLevel * (player.skills.deepfreeze.level - 1);
    }
    // Apply damage
    enemy.hp -= finalDamage;
    enemy.hitTimer = 6;

    // Apply Freeze chance
    // (đòn tick liên tục như Hào Quang/Lưỡi Đao không đóng băng; có thời gian miễn nhiễm để không bị khóa cứng)
    if (!isTick && !(enemy.freezeImmune > 0) && Math.random() < player.getFreezeChance()) {
        enemy.freezeTimer = Math.round((enemy.type === 'boss' ? CONFIG.freeze.bossSec : CONFIG.freeze.sec) * 60);
        enemy.freezeImmune = Math.round(CONFIG.freeze.immuneSec * 60);
    }
    // Cháy / Độc từ đòn đánh thường
    if (isBasic && !isTick && !(enemy.immuneT > 0)) {
        const fl = player.skills.fire.level, pl = player.skills.poison.level;
        if (fl > 0 && payUse('fire')) { const F = CONFIG.status.fire; enemy.burnT = F.sec; enemy.burnDps = F.dpsBase + F.dpsPerLevel * fl; }
        if (pl > 0 && payUse('poison')) {
            const P = CONFIG.status.poison, ts = player.skills.toxstack.level;
            if (enemy.poisonT > 0) { if (ts > 0) enemy.poisonStacks = Math.min(ts + 1, (enemy.poisonStacks || 1) + 1); }   // Độc tầng
            else enemy.poisonStacks = 1;
            enemy.poisonT = P.sec; enemy.poisonDps = P.dpsBase + P.dpsPerLevel * pl + enemy.maxHp * P.maxHpPctPerLevel * pl; }
    }

    if (isBasic && !isTick) tryShock(enemy);

    // Apply Lifesteal
    const lifestealPct = player.getLifestealPercent();
    if (lifestealPct > 0 && isBasic && !noLeech) {       // Huyết Ma Thuật: chỉ đòn đánh thường
        const healAmt = finalDamage * lifestealPct;
        player.hp = Math.min(player.maxHp, player.hp + healAmt);
    }

    if (isActive && !isTick) onActiveHit(enemy);
    if (isTick) return finalDamage;
    // Visual Text & Particles
    if (isCrit) {
        screenShakeTime = 6;
        playSound('crit');
        createFloatingText(enemy.x, enemy.y, `CRIT! ${Math.round(finalDamage)}`, '#fbbf24', 16);
        createParticles(enemy.x, enemy.y, '#fbbf24', 12);
    } else if (isTrueDmg) {
        createFloatingText(enemy.x, enemy.y, `TRUE ${Math.round(finalDamage)}`, '#22d3ee', 15);
        createParticles(enemy.x, enemy.y, '#22d3ee', 10);
    } else {
        createFloatingText(enemy.x, enemy.y, `${Math.round(finalDamage)}`, '#f8fafc', 12);
        createParticles(enemy.x, enemy.y, enemy.color, 5);
    }

    return finalDamage;
}

// Active Skill Equipment Logic
function handleAcquireActiveSkill(skillId) {
    const sk = player.skills[skillId];
    if (player.activeSlots.includes(skillId)) { sk.level++; updateActiveButtonsUI(); return; }
    const empty = player.activeSlots.indexOf(null);
    if (empty !== -1) {
        player.activeSlots[empty] = skillId;
        player.activeCdTimers[empty] = 0;
        sk.level++;
        updateActiveButtonsUI();
        return;
    }
    // Ô đầy: chỉ nhận kỹ năng khi người chơi chọn thay thế (chưa cộng cấp ở đây)
    pendingSkillToEquip = skillId;
    openSwapModal();
}

function openSwapModal() {
    gameState = 'SWAP';
    const modal = document.getElementById('swapSkillModal');
    const container = document.getElementById('swapChoicesContainer');
    const newSk = player.skills[pendingSkillToEquip];

    container.innerHTML = '';
    player.activeSlots.forEach((slotSkillId, idx) => {
        const currentSk = player.skills[slotSkillId];
        const btn = document.createElement('button');
        btn.className = 'w-full p-3 rounded-2xl bg-slate-900 border border-slate-700 hover:border-amber-400 flex items-center justify-between text-left transition';
        btn.innerHTML = `
            <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center text-base">
                    <i class="fa-solid ${currentSk.icon}"></i>
                </div>
                <div>
                    <div class="text-xs font-bold text-white">Thay thế Ô ${idx + 1}: ${currentSk.name}</div>
                    <div class="text-[10px] text-gray-400">Đồng ý trang bị <b>${newSk.name}</b> vào Ô ${idx + 1}</div>
                </div>
            </div>
            <i class="fa-solid fa-chevron-right text-amber-400 text-xs"></i>
        `;
        btn.addEventListener('click', () => {
            const oldId = player.activeSlots[idx];
            if (oldId) player.skills[oldId].level = 0;
            player.activeSlots[idx] = pendingSkillToEquip;
            player.skills[pendingSkillToEquip].level++;
            player.activeCdTimers[idx] = 0;
            updateActiveSkillsBar();
            modal.classList.add('hidden');
            updateActiveButtonsUI();
            gameState = 'PLAYING';
            afterCardResolved();
        });
        container.appendChild(btn);
    });

    modal.classList.remove('hidden');
}

document.getElementById('cancelSwapBtn').addEventListener('click', () => {
    document.getElementById('swapSkillModal').classList.add('hidden');
    gameState = 'PLAYING';
    afterCardResolved();
});

// ===== VŨ KHÍ & COMBO =====
const WEAPONS = {
    sword:  { name: 'Kiếm',      emoji: '🗡️', color: '#60a5fa', dmg: 90,  cd: 0.32, melee: true },
    hammer: { name: 'Búa',       emoji: '🔨', color: '#eab308', dmg: 100, cd: 0.50, melee: true },
    dual:   { name: 'Song Kiếm', emoji: '⚔️', color: '#38bdf8', dmg: 80,  cd: 0.28, melee: true },
    bow:    { name: 'Cung',      emoji: '🏹', color: '#4ade80', dmg: 140, cd: 0.60, melee: false }
};
const COMBO_PCT = CONFIG.comboPct;
WEAPONS.dual.color2 = '#fb923c';   // song kiếm: xanh dương + cam
WEAPONS.spear = { name: 'Giáo',    emoji: '🔱', color: '#f472b6', melee: true };
WEAPONS.axe   = { name: 'Rìu',     emoji: '🪓', color: '#ef4444', melee: true };
WEAPONS.staff = { name: 'Trượng',  emoji: '🪄', color: '#c084fc', melee: false, combo: true };
Object.keys(WEAPONS).forEach(k => Object.assign(WEAPONS[k], CONFIG.weapons[k]));

function getStrikeShapes(weapon, step, a, px, py) {
    const line = (len, half, col, ang = a) => ({ t: 'line', ang, len, half, col });
    const arc = (r, half, ang, dir = 1, col) => ({ t: 'arc', ang, r, half, dir, col });
    const circ = (off, r, col) => ({ t: 'circle', cx: px + Math.cos(a) * off, cy: py + Math.sin(a) * off, r, col });
    const BL = '#38bdf8', OR = '#fb923c';
    switch (weapon) {
        case 'sword':  return [[line(135, 18)], [arc(105, 1.35, a)], [line(150, 38)]][step];
        case 'hammer': return [[circ(62, 46)], [arc(100, 1.3, a)], [circ(0, 115)]][step];
        case 'spear':  return [[line(195, 14)], [arc(150, 0.5, a)], [line(170, 16), line(170, 16, null, a - 0.5), line(170, 16, null, a + 0.5)]][step];
        case 'axe':    return [[arc(100, 0.95, a)], [circ(95, 58)], [arc(135, 2.3, a)]][step];
        default: return [ // dual: xanh dương + cam
            [arc(90, 1.2, a, 1, BL)],
            [arc(95, 0.5, a + 0.7, -1, BL), arc(95, 0.5, a - 0.7, 1, OR)],
            [arc(95, 0.95, a, 1, BL), arc(95, 0.95, a + Math.PI, 1, OR)]
        ][step];
    }
}

function shapeHits(sh, px, py, e) {
    const dx = e.x - px, dy = e.y - py, dist = Math.hypot(dx, dy);
    // Quái sát/trùng lên người chơi luôn bị trúng
    if (dist <= player.radius + e.radius + 6) return true;
    if (sh.t === 'line') {
        const c = Math.cos(sh.ang), sn = Math.sin(sh.ang);
        const along = dx * c + dy * sn, side = Math.abs(-dx * sn + dy * c);
        return along >= 0 && along <= sh.len + e.radius && side <= sh.half + e.radius;
    }
    if (sh.t === 'arc') {
        if (dist > sh.r + e.radius) return false;
        let d = ((Math.atan2(dy, dx) - sh.ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (d > Math.PI) d = Math.PI * 2 - d;
        return d <= sh.half + Math.atan2(e.radius, dist);
    }
    return Math.hypot(e.x - sh.cx, e.y - sh.cy) <= sh.r + e.radius;
}

// ===== VẼ HÌNH VŨ KHÍ =====
function drawWeaponShape(c, id, sc = 1) {
    c.save(); c.scale(sc, sc); c.lineCap = 'round'; c.lineJoin = 'round';
    const W = WEAPONS[id];
    const sk = getWeaponSkin(id);
    if (sk) {   // skin vũ khí bằng ảnh (song kiếm vẽ 2 thanh: src + src2)
        const ims = [getImg(sk.src)];
        if (id === 'dual') ims.push(getImg(sk.src2 || sk.src));
        if (ims.every(Boolean)) {
            const Ln = sk.length || 56, pv = sk.pivot != null ? sk.pivot : 0.15;
            c.translate(sk.offsetX || 0, sk.offsetY || 0); c.rotate((sk.rotate || 0) * Math.PI / 180);
            if (id === 'dual') {
                const sp = sk.spread != null ? sk.spread : 0.4;
                [[ims[0], -sp, -5], [ims[1], sp, 5]].forEach(([im, ang, oy]) => {
                    c.save(); c.translate(0, oy); c.rotate(ang);
                    const Hn = Ln * im.height / im.width;
                    c.drawImage(im, -Ln * pv, -Hn / 2, Ln, Hn);
                    c.restore();
                });
            } else {
                const im = ims[0], Hn = Ln * im.height / im.width;
                c.drawImage(im, -Ln * pv, -Hn / 2, Ln, Hn);
            }
            c.restore(); return;
        }
    }
    const blade = (len, wd, col1, col2) => {
        const g = c.createLinearGradient(0, -wd, 0, wd); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, col1);
        c.fillStyle = g; c.beginPath();
        c.moveTo(10, -wd); c.lineTo(10 + len - 6, -wd * 0.8); c.lineTo(10 + len, 0); c.lineTo(10 + len - 6, wd * 0.8); c.lineTo(10, wd); c.closePath(); c.fill();
        c.strokeStyle = col2; c.lineWidth = 1.2; c.stroke();
    };
    const hilt = () => {
        c.fillStyle = '#78350f'; c.fillRect(-4, -2.2, 14, 4.4);
        c.fillStyle = '#fbbf24'; c.fillRect(8, -7, 3.5, 14);
        c.beginPath(); c.arc(-4, 0, 3, 0, Math.PI * 2); c.fill();
    };
    const shaft = (x0, x1, w) => { c.strokeStyle = '#78350f'; c.lineWidth = w; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.stroke(); };
    if (id === 'sword') { hilt(); blade(34, 3.4, '#93c5fd', '#2563eb'); }
    else if (id === 'hammer') {
        shaft(-2, 38, 4);
        c.fillStyle = '#94a3b8'; c.fillRect(30, -11, 16, 22);
        c.fillStyle = W.color; c.fillRect(30, -11, 4, 22); c.fillRect(42, -11, 4, 22);
        c.strokeStyle = '#334155'; c.lineWidth = 1.2; c.strokeRect(30, -11, 16, 22);
    } else if (id === 'dual') {
    // Cây kiếm bên trái (dưới)
    c.save();
    c.translate(-6, 12); // Dịch sang bên trái và xuống dưới tay trái
        // Xoay hướng ra ngoài một chút
    hilt(); 
    blade(28, 3, '#7dd3fc', '#0284c7'); 
    c.restore();

    // Cây kiếm bên phải (trên)
    c.save();
    c.translate(6, -12);  // Dịch sang bên phải và lên trên tay phải        // Xoay hướng ra ngoài một chút
    hilt(); 
    blade(28, 3, '#fdba74', '#ea580c'); 
    c.restore();
            }  else if (id === 'bow') {
        c.strokeStyle = '#92400e'; c.lineWidth = 3.5; c.beginPath(); c.arc(4, 0, 24, -1.15, 1.15); c.stroke();
        const bx = 4 + 24 * Math.cos(1.15), by = 24 * Math.sin(1.15);
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx, -by); c.lineTo(bx - 6, 0); c.lineTo(bx, by); c.stroke();
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 6, 0); c.lineTo(30, 0); c.stroke();
        c.fillStyle = W.color; c.beginPath(); c.moveTo(36, 0); c.lineTo(28, -4); c.lineTo(28, 4); c.closePath(); c.fill();
    } else if (id === 'spear') {
        shaft(-8, 50, 3.5);
        c.fillStyle = W.color; c.beginPath(); c.moveTo(44, -4); c.lineTo(52, 0); c.lineTo(44, 4); c.closePath(); c.fill();
        c.fillStyle = '#e2e8f0'; c.strokeStyle = '#64748b'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(50, -5.5); c.lineTo(70, 0); c.lineTo(50, 5.5); c.closePath(); c.fill(); c.stroke();
    } else if (id === 'axe') {
        shaft(-2, 38, 4);
        const g = c.createLinearGradient(30, 0, 50, 0); g.addColorStop(0, '#fca5a5'); g.addColorStop(1, '#b91c1c');
        c.fillStyle = g; c.strokeStyle = '#7f1d1d'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(30, -3); c.bezierCurveTo(30, -17, 46, -21, 50, -12); c.bezierCurveTo(44, -6, 44, 6, 50, 12);
        c.bezierCurveTo(46, 21, 30, 17, 30, 3); c.closePath(); c.fill(); c.stroke();
    } else if (id === 'staff') {
        shaft(-6, 44, 3.2);
        c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.beginPath(); c.arc(48, 0, 8, 0, Math.PI * 2); c.stroke();
        const g = c.createRadialGradient(47, -2, 1, 48, 0, 7); g.addColorStop(0, '#f5d0fe'); g.addColorStop(1, W.color);
        c.fillStyle = g; c.shadowColor = W.color; c.shadowBlur = 8; c.beginPath(); c.arc(48, 0, 6, 0, Math.PI * 2); c.fill();
    }
    c.restore();
}
const _wIconCache = {};
function weaponIconURL(id) {
    if (_wIconCache[id]) return _wIconCache[id];
    const _sk = getWeaponSkin(id), _ready = !_sk || (!!getImg(_sk.src) && (!_sk.src2 || !!getImg(_sk.src2)));
    try {
        const cv = document.createElement('canvas'); cv.width = cv.height = 64;
        const c = cv.getContext('2d');
        c.translate(32, 32); c.rotate(-Math.PI / 4);
        const off = { sword: -24, hammer: -24, dual: -22, bow: -6, spear: -30, axe: -24, staff: -28 }[id] || -24;
        c.translate(off, 0);
        drawWeaponShape(c, id, id === 'spear' ? 0.8 : 0.9);
        const _u = cv.toDataURL(); if (_ready) _wIconCache[id] = _u; return _u;
    } catch (e) { return ''; }
}

// Phụ kiện là một phần của nhân vật: xoay theo hướng nhìn như vũ khí.
// Quy ước ảnh: nhân vật quay sang PHẢI, +x = phía trước, -y = phía trên đầu.
// Khi quay sang trái, lật dọc để vương miện vẫn nằm phía trên.
function drawAccessories(c, facing, layer) {
    const list = curSkin().accessories || [];
    if (!list.length) return;
    c.save();
    c.rotate(facing);
    if (Math.cos(facing) < 0) c.scale(1, -1);
    list.forEach(id => {
        const a = (ASSETS.accessories || []).find(x => x.id === id);
        if (!a || (a.layer || 'front') !== layer) return;
        const im = getImg(a.src); if (!im) return;
        c.save();
        c.translate(a.offsetX || 0, a.offsetY || 0);
        c.rotate((a.rotate || 0) * Math.PI / 180);
        const w = a.width || 32, h = a.height || w * im.height / im.width;
        c.drawImage(im, -w / 2, -h / 2, w, h);
        c.restore();
    });
    c.restore();
}
function drawPlayerSprite(c, facing, swingT, weaponId) {
    drawAccessories(c, facing, 'back');
    const pc = ASSETS.player, pim = pc && pc.src && getImg(pc.src);
    if (pim) {
        const sz = pc.size || player.radius * 2.4;
        c.save(); if (pc.rotateWithFacing) c.rotate(facing); c.drawImage(pim, -sz / 2, -sz / 2, sz, sz); c.restore();
    } else {
        c.beginPath(); c.arc(0, 0, player.radius, 0, Math.PI * 2);
        c.fillStyle = curSkin().color; c.fill();
        c.strokeStyle = 'rgba(15,23,42,.35)'; c.lineWidth = 2; c.stroke();
    }
    c.save();
    c.rotate(facing);
    if (!pim) {
        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(8, -3, 3, 0, Math.PI * 2); c.arc(8, 3, 3, 0, Math.PI * 2); c.fill();
    }
    const sw = swingT > 0 ? swingT / 9 : 0;
    c.save();
    if (weaponId === 'bow' || weaponId === 'staff') { c.translate(14 - sw * 4, weaponId === 'staff' ? 9 : 0); if (weaponId === 'staff') c.rotate(-0.15 * sw); }
    else if (weaponId === 'dual') { c.translate(8 + sw * 4, 0); c.rotate(-0.7 * sw); }
    else { c.translate(12 + sw * 5, 9); c.rotate(-1.1 * sw + 0.1); }
    drawWeaponShape(c, weaponId, 0.85);
    c.restore();
    c.restore();
    drawAccessories(c, facing, 'front');
}

function updateWeaponUI() {
    const w = WEAPONS[player.weapon];
    document.getElementById('weaponIcon').innerHTML = `<img src="${weaponIconURL(player.weapon)}" style="width:36px;height:36px" alt="">`;
    document.getElementById('weaponLabel').innerText = w.name;
    const btn = document.getElementById('normalAttackBtn');
    btn.style.borderColor = w.color;
    if (w.color2) { btn.style.borderRightColor = w.color2; btn.style.borderBottomColor = w.color2; }
    const pips = document.getElementById('comboPips');
    pips.innerHTML = '';
    if (w.melee || w.combo) for (let i = 0; i < 3; i++) {
        const d = document.createElement('span');
        d.style.cssText = `width:6px;height:6px;border-radius:50%;background:${i < player.comboStep ? w.color : 'rgba(255,255,255,.2)'}`;
        pips.appendChild(d);
    }
}

function spawnWave(a, w) {
    const lv = player.skills.wave.level;
    if (lv <= 0) return;
    if (!payUse('wave')) return;
    const WV = CONFIG.status.wave, WN = CONFIG.cardsNew.wave;
    const dmg = w.dmg * WV.pctPerLevel * (1 + WN.dmgGrowth * (lv - 1));
    for (let i = 0; i < lv; i++) {          // mỗi cấp +1 làn sóng, xếp hình quạt
        const ang = a + (i - (lv - 1) / 2) * WN.spread;
        projectiles.push({
            x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
            vx: Math.cos(ang) * WV.speed, vy: Math.sin(ang) * WV.speed, ang,
            radius: WV.radius, rawDamage: dmg, color: '#38bdf8',
            life: WV.life, isPiercing: true, hitSet: new Set(), isWave: true, isBasic: true, noLeech: true, phase: Math.random() * 6
        });
    }
}

function triggerNormalAttack() {
    if (gameState !== 'PLAYING' || player.normalAttackCd > 0) return;
    if (gameMode === 'tower' && tryInteract()) { player.normalAttackCd = 0.35; return; }   // tương tác tượng / bàn thờ / thương nhân
    const w = WEAPONS[player.weapon];
    player.normalAttackCd = w.cd;
    let a = player.facingAngle;
    // Tự nhắm mục tiêu gần nhất
    let tgt = null, bd = w.melee ? CONFIG.autoAim.melee : CONFIG.autoAim.ranged;
    enemies.forEach(e => { const d = Math.hypot(e.x - player.x, e.y - player.y); if (d < bd) { bd = d; tgt = e; } });
    if (tgt) { a = Math.atan2(tgt.y - player.y, tgt.x - player.x); player.facingAngle = a; }
    player.swingT = 9;

    if (player.weapon === 'bow') { // Cung
        projectiles.push({
            x: player.x, y: player.y,
            vx: Math.cos(a) * w.arrowSpeed, vy: Math.sin(a) * w.arrowSpeed,
            radius: w.arrowRadius, rawDamage: w.dmg, color: w.color,
            life: w.arrowLife, isPiercing: true, hitSet: new Set(), isArrow: true, trail: [], isBasic: true
        });
        spawnWave(a, w);
        playSound('shoot');
        return;
    }

    const step = player.comboStep, pct = COMBO_PCT[step];

    if (player.weapon === 'staff') { // Trượng: cầu phép / 3 cầu / nổ vùng
        const orb = ang => projectiles.push({
            x: player.x, y: player.y,
            vx: Math.cos(ang) * w.orbSpeed, vy: Math.sin(ang) * w.orbSpeed,
            radius: w.orbRadius, rawDamage: w.dmg * pct, color: w.color, life: w.orbLife, trail: [], isBasic: true
        });
        if (step === 0) orb(a);
        else if (step === 1) { orb(a - 0.3); orb(a); orb(a + 0.3); }
        else {
            const near = tgt && bd < 450;
            const tx = near ? tgt.x : player.x + Math.cos(a) * 220, ty = near ? tgt.y : player.y + Math.sin(a) * 220;
            skillFx.push({ t: 'ring', x: tx, y: ty, r: 105, color: w.color, life: 18, maxLife: 18 });
            createParticles(tx, ty, w.color, 18);
            screenShakeTime = Math.max(screenShakeTime, 3);
            enemies.slice().forEach(e => { if (Math.hypot(e.x - tx, e.y - ty) < 105 + e.radius) applyDamageToEnemy(e, w.dmg * pct, false, false, true); });
        }
        player.comboStep = (step + 1) % 3;
        player.comboTimer = CONFIG.comboResetSec;
        updateWeaponUI();
        spawnWave(a, w);
        playSound('shoot');
        return;
    }

    const shapes = getStrikeShapes(player.weapon, step, a, player.x, player.y);
    enemies.slice().forEach(e => {
        if (shapes.some(sh => shapeHits(sh, player.x, player.y, e))) {
            applyDamageToEnemy(e, w.dmg * pct, true, false, true);
        }
    });
    shapes.forEach(sh => slashFx.push({ ...sh, x: player.x, y: player.y, life: 14, maxLife: 14, color: sh.col || w.color }));
    if (step === 2) screenShakeTime = Math.max(screenShakeTime, 3);
    player.comboStep = (step + 1) % 3;
    player.comboTimer = CONFIG.comboResetSec;
    updateWeaponUI();
    spawnWave(a, w);
    playSound('slash');
}

function addBolt(x, y, color = '#facc15') {
    const topY = y - 520, startX = x + (Math.random() - 0.5) * 80, n = 8, pts = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        pts.push({ x: i === n ? x : startX + (x - startX) * t + (Math.random() - 0.5) * 50, y: topY + (y - topY) * t });
    }
    skillFx.push({ t: 'bolt', pts, x, y, color, life: 16, maxLife: 16 });
}

// Trigger Active Slot Execution
function triggerActiveSlot(slotIndex) {
    if (gameState !== 'PLAYING') return;

    const skillId = player.activeSlots[slotIndex];
    if (!skillId) return;

    const sk = player.skills[skillId];
    if (player.activeCdTimers[slotIndex] > 0) return;
    const manaCost = activeSkillMana(sk);
    if (player.mana < manaCost) {
        createFloatingText(player.x, player.y - 28, 'THIẾU MANA!', '#60a5fa', 13);
        return;
    }
    player.mana -= manaCost;

    if (skillId === 'dagger') {
        let targets = [...enemies].sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
        const A = CONFIG.activeSkills.dagger;
        const count = A.countBase + sk.level * A.countPerLevel;
        for (let i = 0; i < count; i++) {
            let angle = player.facingAngle + (Math.random() - 0.5) * 0.5;
            if (targets[i]) angle = Math.atan2(targets[i].y - player.y, targets[i].x - player.x);

            projectiles.push({
                x: player.x, y: player.y,
                vx: Math.cos(angle) * A.speed, vy: Math.sin(angle) * A.speed,
                radius: 6, rawDamage: A.dmg * (1 + (sk.level - 1) * A.dmgGrowth) * player.skillPower,
                color: '#38bdf8', life: A.life, trail: [], isActive: true
            });
        }
        playSound('shoot');
    } else if (skillId === 'lightning') {
        const L = CONFIG.activeSkills.lightning;
        const count = L.countBase + sk.level * L.countPerLevel;
        for (let i = 0; i < count; i++) {
            if (enemies.length === 0) break;
            const target = enemies[Math.floor(Math.random() * enemies.length)];
            if (target) {
                applyDamageToEnemy(target, L.dmg * sk.level * player.skillPower, false, false, false, true);
                addBolt(target.x, target.y);
                createParticles(target.x, target.y, '#facc15', 12);
            }
        }
        playSound('active');
    } else if (skillId === 'laser') {
        const sorted = [...enemies].sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
        const closest = sorted[0];
        const angle = closest ? Math.atan2(closest.y - player.y, closest.x - player.x) : player.facingAngle;
        const LZ = CONFIG.activeSkills.laser;
        skillFx.push({ t: 'beam', x: player.x, y: player.y, ang: angle, len: LZ.range, half: LZ.halfAngle, color: '#fb7185', life: 16, maxLife: 16 });
        enemies.forEach(e => {
            let d = Math.abs(Math.atan2(e.y - player.y, e.x - player.x) - angle) % (Math.PI * 2);
            if (d > Math.PI) d = Math.PI * 2 - d;
            if (d < LZ.halfAngle && Math.hypot(e.x - player.x, e.y - player.y) < LZ.range) {
                applyDamageToEnemy(e, LZ.dmg * sk.level * player.skillPower, false, false, false, true);
            }
        });
        screenShakeTime = Math.max(screenShakeTime, 4);
        playSound('active');
    } else if (skillId === 'nova') {
        const NV = CONFIG.activeSkills.nova;
        const r = NV.radiusBase + sk.level * NV.radiusPerLevel;
        skillFx.push({ t: 'ring', x: player.x, y: player.y, r, color: '#7dd3fc', life: 18, maxLife: 18 });
        enemies.forEach(e => {
            if (Math.hypot(e.x - player.x, e.y - player.y) < r + e.radius) {
                applyDamageToEnemy(e, NV.dmg * sk.level * player.skillPower, false, false, false, true);
                if (!(e.freezeImmune > 0)) { e.freezeTimer = Math.round(NV.freezeSec * (e.type === 'boss' ? 0.5 : 1) * 60); e.freezeImmune = Math.round(CONFIG.freeze.immuneSec * 60); }
            }
        });
        createParticles(player.x, player.y, '#7dd3fc', 26);
        screenShakeTime = Math.max(screenShakeTime, 5);
        playSound('active');
    } else if (skillId === 'meteor') {
        const MT = CONFIG.activeSkills.meteor;
        const count = MT.countBase + Math.ceil(sk.level / MT.levelsPerExtra);
        const pool = [...enemies].sort(() => Math.random() - 0.5);
        for (let i = 0; i < count; i++) {
            const t = pool[i];
            const px = t ? t.x : player.x + Math.cos(player.facingAngle) * 170 + (Math.random() - 0.5) * 80;
            const py = t ? t.y : player.y + Math.sin(player.facingAngle) * 170 + (Math.random() - 0.5) * 80;
            playerStrikes.push({ x: px, y: py, r: MT.radius, delay: MT.delayFrames, maxDelay: MT.delayFrames, dmg: MT.dmg * sk.level * player.skillPower });
        }
        playSound('active');
    } else if (skillId === 'shield') {
        player.shield = CONFIG.activeSkills.shield.absorbBase + CONFIG.activeSkills.shield.absorbPerLevel * sk.level;
        player.shieldTimer = CONFIG.activeSkills.shield.duration;
        if (player.skills.spring.level > 0) player.springT = CONFIG.cardsMore.spring.sec;   // Nước suối
        skillFx.push({ t: 'ring', x: player.x, y: player.y, r: 70, color: '#60a5fa', life: 18, maxLife: 18 });
        createFloatingText(player.x, player.y - 30, `KHIÊN ${Math.round(player.shield)}`, '#60a5fa', 15);
        playSound('active');
    } else if (skillId === 'thrust') {
        if (player.thrust) { player.mana += manaCost; return; }
        startThrust(sk);
    }

    const baseCd = sk.cd || 3.0;
    player.activeCdTimers[slotIndex] = Math.max(CONFIG.activeSkills.minCd, baseCd - (sk.level - 1) * CONFIG.activeSkills.cdReducePerLevel);
    playSound('active');
}

// Update Active Skill & Attack Buttons UI
function updateActiveButtonsUI() {
    // Normal Attack Overlay
    const normalOverlay = document.getElementById('normalAttackCdOverlay');
    if (player.normalAttackCd > 0) {
        normalOverlay.classList.remove('hidden');
        normalOverlay.innerText = `${player.normalAttackCd.toFixed(1)}s`;
    } else {
        normalOverlay.classList.add('hidden');
    }

    // Active Slots Overlay
    [0, 1].forEach(idx => {
        const btn = document.getElementById(`activeBtnSlot${idx}`);
        const icon = document.getElementById(`activeIconSlot${idx}`);
        const cdOverlay = document.getElementById(`activeCdOverlay${idx}`);
        const skillId = player.activeSlots[idx];

        if (skillId && player.skills[skillId].level > 0) {
            const sk = player.skills[skillId];
            icon.className = `fa-solid ${sk.icon} text-xl`;
            document.getElementById(`activeKeyHintSlot${idx}`).innerText = `${activeSkillMana(sk)} MP`;
            btn.style.opacity = player.mana < activeSkillMana(sk) ? '0.55' : '1';
            btn.classList.remove('text-gray-500', 'border-slate-700');
            btn.classList.add('text-amber-400', 'border-amber-500/60');

            const cd = player.activeCdTimers[idx];
            if (cd > 0) {
                cdOverlay.classList.remove('hidden');
                cdOverlay.innerText = `${cd.toFixed(1)}s`;
            } else {
                cdOverlay.classList.add('hidden');
            }
        } else {
            icon.className = 'fa-solid fa-lock text-xl';
            btn.classList.remove('text-amber-400', 'border-amber-500/60');
            btn.classList.add('text-gray-500', 'border-slate-700');
            cdOverlay.classList.add('hidden');
        }
    });
}

// Listeners
// Dùng pointerdown (không dùng click) để bấm được nút khi ngón tay khác đang giữ joystick
function bindTap(id, fn) {
    const el = document.getElementById(id);
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
    el.addEventListener('click', e => e.preventDefault());
    el.addEventListener('contextmenu', e => e.preventDefault());
}
bindTap('normalAttackBtn', () => triggerNormalAttack());
bindTap('activeBtnSlot0', () => triggerActiveSlot(0));
bindTap('activeBtnSlot1', () => triggerActiveSlot(1));

window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'KeyF') triggerNormalAttack();
    if (e.code === 'Digit1' || e.code === 'Numpad1' || e.code === 'KeyJ') triggerActiveSlot(0);
    if (e.code === 'Digit2' || e.code === 'Numpad2' || e.code === 'KeyK') triggerActiveSlot(1);
});
window.addEventListener('keyup', e => keys[e.code] = false);

// Touch Control Setup
const touchZone = document.getElementById('touchZone');
let joyTouchId = null;
function findJoyTouch(list) {
    for (const t of list) if (t.identifier === joyTouchId) return t;
    return null;
}
touchZone.addEventListener('touchstart', e => {
    if (joyTouchId !== null) return;
    const touch = e.changedTouches[0];
    joyTouchId = touch.identifier;
    touchStartPos = { x: touch.clientX, y: touch.clientY };
    touchCurrentPos = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

touchZone.addEventListener('touchmove', e => {
    if (joyTouchId === null) return;
    const touch = findJoyTouch(e.changedTouches);
    if (touch) touchCurrentPos = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

function endJoy(e) {
    if (joyTouchId === null) return;
    if (findJoyTouch(e.changedTouches)) {
        joyTouchId = null;
        touchStartPos = null;
        touchCurrentPos = null;
    }
}
touchZone.addEventListener('touchend', endJoy);
touchZone.addEventListener('touchcancel', endJoy);

let projectiles = [];
let slashFx = [];
let skillFx = [];
let goldDrops = [];
let bossProjectiles = [];
let enemies = [];
let xpGems = [];
let particles = [];
let damageTexts = [];
let activeBoss = null;
let orbitAngle = 0;

// Enemy & Boss Class Definition
class Enemy {
    constructor(x, y, type, affix = null) {
        const L = difficultyLevel();
        this.x = x;
        this.y = y;
        this.type = type;
        this.freezeTimer = 0;
        this.freezeImmune = 0;

        const C = CONFIG.enemies[type];
        this.radius = C.radius; this.speed = C.speed;
        this.xpValue = C.xp; this.damage = C.damage; this.color = C.color;
        this.defense = C.def + Math.floor(L * C.defPerLevel);
        if (type === 'boss') {
            const bossTier = Math.floor(L / CONFIG.survival.bossEveryLevels);
            this.maxHp = C.hp * Math.pow(C.hpTierMult, bossTier - 1);
            this.name = `TRÙM TỐI CAO (LV.${L})`;
            if (gameMode === 'survival') {          // boss sinh tồn đầu game yếu hơn
                const BN = CONFIG.bossEarlyNerf, b0 = CONFIG.survival.bossEveryLevels;
                const k = Math.max(0, Math.min(1, (L - b0) / Math.max(1, BN.untilLevel - b0)));
                this.maxHp *= BN.hpMul + (1 - BN.hpMul) * k;
                this.dmgScale = BN.dmgMul + (1 - BN.dmgMul) * k;
                this.damage *= this.dmgScale;
            }
            // Boss skill timers & charge state
            this.skillTimer1 = 0; // Ring shockwave bullet skill
            this.skillTimer2 = 0; // Charge / Dash skill
            this.isCharging = false;
            this.chargeVx = 0; this.chargeVy = 0; this.chargeDuration = 0;
            this.windup = 0; this.chargeAngle = 0; this.shieldTimer = 0;
        } else {
            this.maxHp = C.hp * (1 + (L - 1) * C.hpGrowth);
        }
        if (C.range) {
            this.range = C.range; this.shootCd = C.shootCd;
            this.projDmg = C.projDmg * (1 + (L - 1) * C.projGrowth);
            this.projSpeed = C.projSpeed; this.projColor = C.projColor;
        }

        if (type === 'boss' && gameMode === 'tower') {
            const info = bossInfo(towerFloor);
            this.maxHp = CONFIG.tower.boss.hpPerStep * (towerFloor / CONFIG.tower.bossEvery);
            this.defense = CONFIG.tower.boss.defBase + Math.floor(towerFloor * CONFIG.tower.boss.defPerFloor);
            this.xpValue = CONFIG.tower.boss.xp;
            this.damage *= 1 + (towerFloor - 1) * CONFIG.bossSkills.dmgPerFloor;
            this.name = `TẦNG ${towerFloor}: ${info.name}`;
            this.color = info.color;
            this.towerSkills = info.skills;
            this.speed *= 1 + towerFloor * 0.004;
            this.skillIdx = 0; this.uniqueTimer = 2; this.spiralLeft = 0; this.spiralAng = 0;
        }
        this.gold = (type === 'boss' && gameMode === 'tower') ? CONFIG.tower.boss.gold : C.gold;
        if (gameMode === 'tower') {
            const dm = 1 + (towerFloor - 1) * CONFIG.tower.monsterDmgGrowth;
            this.damage *= dm; if (this.projDmg) this.projDmg *= dm;
        }
        const affs = Array.isArray(affix) ? affix : (affix ? [affix] : []);
        this.affixes = affs;
        this.shootTimer = Math.random() * 60;
        this.aimAngle = null;
        this.burnT = 0; this.poisonT = 0; this.burnDps = 0; this.poisonDps = 0; this.immuneT = 0; this.center = null;
        if (affs.includes('immune')) this.immuneT = 1e9;
        if (affs.includes('fast')) this.speed *= CONFIG.affix.fastSpeed;
        if (affs.includes('armored')) this.defense += CONFIG.affix.armorBonus;
        if (affs.includes('frenzy')) { this.damage *= CONFIG.affix.frenzyDmg; if (this.projDmg) this.projDmg *= CONFIG.affix.frenzyDmg; }
        this.hp = this.maxHp;
        this.hitTimer = 0;
    }

    update() {
        // Freeze status effect
        if (this.freezeImmune > 0) this.freezeImmune--;
        if (this.freezeTimer > 0) {
            this.freezeTimer--;
            if (this.hitTimer > 0) this.hitTimer--;
            return; // Frozen in place!
        }

        if (this.type === 'boss') {
            if (this.dizzyT > 0) { this.dizzyT--; if (this.hitTimer > 0) this.hitTimer--; }
            else if (this.center) this.updateCenter(); else this.updateBossSkills();
        } else {
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            const dist = Math.hypot(dx, dy);

            if (this.affixes.includes('regen')) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * CONFIG.affix.regenPct / 60);
            if (this.type === 'tank' && dist < 230) {   // Tank: giậm đất gây choáng
                this.stompT = (this.stompT || 0) + 1 / 60;
                if (this.stompT >= CONFIG.stun.tankStompInterval) {
                    this.stompT = 0;
                    hazards.push({ t: 'circle', x: this.x, y: this.y, r: CONFIG.stun.tankStompRadius, delay: 40, maxDelay: 40, dmg: CONFIG.stun.tankStompDmg, color: '#facc15', stun: CONFIG.stun.stompSec });
                }
            }

            if (this.range) {
                // Quái tầm xa: giữ khoảng cách và bắn
                let dir = 0;
                if (dist > this.range + 25) dir = 1; else if (dist < this.range - 50) dir = -1;
                if (dist > 0) {
                    this.x += (dx / dist) * this.speed * dir;
                    this.y += (dy / dist) * this.speed * dir;
                }
                this.shootTimer++;
                const warn = CONFIG.enemies.aimWarnFrames;
                // Khóa hướng bắn trước 36 khung hình và hiện đường dự đoán
                if (this.aimAngle == null && this.shootTimer >= this.shootCd - warn && dist < this.range + 120 && dist > 0) {
                    this.aimAngle = Math.atan2(dy, dx);
                    this.shootTimer = this.shootCd - warn;
                }
                if (this.aimAngle != null && this.shootTimer >= this.shootCd) {
                    bossProjectiles.push({
                        x: this.x, y: this.y,
                        vx: Math.cos(this.aimAngle) * this.projSpeed, vy: Math.sin(this.aimAngle) * this.projSpeed,
                        radius: this.type === 'mage' ? 10 : 5, damage: this.projDmg,
                        life: Math.ceil(AIM_LEN / this.projSpeed) + 5, color: this.projColor
                    });
                    this.shootTimer = 0;
                    this.aimAngle = null;
                }
            } else if (dist > 0) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        }

        if (this.hitTimer > 0) this.hitTimer--;
    }

    updateBossSkills() {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (this.shieldTimer > 0) this.shieldTimer -= 1 / 60;

        // Đang lướt
        if (this.isCharging) {
            this.x += this.chargeVx;
            this.y += this.chargeVy;
            this.chargeDuration--;
            createParticles(this.x, this.y, '#ef4444', 3);
            if (this.chargeDuration <= 0) this.isCharging = false;
            return;
        }

        // Gồng chuẩn bị lướt (có đường dự đoán, hướng đã khóa)
        if (this.windup > 0) {
            this.windup--;
            if (this.windup === 0) {
                this.isCharging = true;
                this.chargeDuration = CONFIG.bossSkills.chargeFrames;
                this.chargeVx = Math.cos(this.chargeAngle) * CONFIG.bossSkills.chargeSpeed;
                this.chargeVy = Math.sin(this.chargeAngle) * CONFIG.bossSkills.chargeSpeed;
                screenShakeTime = 10;
                createFloatingText(this.x, this.y, 'CÀN QUÉT!', '#ef4444', 18);
                playSound('boss');
            }
            return;
        }

        // Normal movement towards player
        if (dist > 0) {
            let speed = (this.hp < this.maxHp * CONFIG.bossSkills.enrageHpPct) ? this.speed * CONFIG.bossSkills.enrageSpeedMult : this.speed; // Enrage speed
            if (gameMode === 'tower') {   // chống dắt boss đi vòng: càng xa càng chạy nhanh
                const cu = CONFIG.bossSkills.catchUp;
                speed *= 1 + Math.min(cu.maxBonus, Math.max(0, (dist - cu.startDist) / cu.range) * cu.maxBonus);
            }
            this.x += (dx / dist) * speed;
            this.y += (dy / dist) * speed;
        }

        // Boss Skill 1: Radial Shockwave Bullets (Every 3.5s)
        this.skillTimer1 += 1 / 60;
        if (this.skillTimer1 >= CONFIG.bossSkills.radialInterval) {
            this.skillTimer1 = 0;
            const bulletCount = CONFIG.bossSkills.radialCount;
            for (let i = 0; i < bulletCount; i++) {
                const angle = (Math.PI * 2 / bulletCount) * i;
                bossProjectiles.push({
                    x: this.x, y: this.y,
                    vx: Math.cos(angle) * CONFIG.bossSkills.radialSpeed,
                    vy: Math.sin(angle) * CONFIG.bossSkills.radialSpeed,
                    radius: 7, damage: CONFIG.bossSkills.radialDmg * (gameMode === 'tower' ? 1 + (towerFloor - 1) * CONFIG.bossSkills.dmgPerFloor : (this.dmgScale || 1)), life: 180, color: '#f43f5e'
                });
            }
            playSound('boss');
        }

        // Boss Skill 2: Lướt có báo trước (mỗi 6s)
        this.skillTimer2 += 1 / 60;
        if (this.skillTimer2 >= CONFIG.bossSkills.chargeInterval && dist > 80) {
            this.skillTimer2 = 0;
            this.windup = CONFIG.bossSkills.windupFrames;
            this.chargeAngle = Math.atan2(dy, dx);
            createFloatingText(this.x, this.y - 60, '⚠ LƯỚT!', '#fbbf24', 16);
        }

        if (this.towerSkills) this.updateTowerSkills();
    }

    updateCenter() {
        const c = this.center, B = CONFIG.bossSkills;
        this.immuneT = Math.max(this.immuneT || 0, 0.25);   // đang thi triển: miễn debuff
        if (this.shieldTimer > 0) this.shieldTimer -= 1 / 60;
        this.tickLingering();
        c.t++;
        if (c.phase === 'go') {
            const d = Math.hypot(this.x, this.y);
            if (d < 16 || c.t > 200) {
                this.x = 0; this.y = 0; c.phase = 'cast'; c.t = 0;
                castBossSkill(this, c.name);
                screenShakeTime = Math.max(screenShakeTime, 8);
            } else {
                const st = Math.min(d, this.speed * B.centerSpeedMul);
                this.x -= this.x / d * st; this.y -= this.y / d * st;
                createParticles(this.x, this.y, '#fbbf24', 2);
            }
        } else if (c.t >= (B.centerHold[c.name] || 150)) { this.center = null; this.uniqueTimer = 0; }
    }

    tickLingering() {
        // Hố đen hút người chơi
        if (this.pullT > 0) {
            this.pullT--;
            const pdx = this.x - player.x, pdy = this.y - player.y, pd = Math.hypot(pdx, pdy);
            if (pd > 70 && !(player.ccImmuneT > 0)) { player.x += pdx / pd * 2.4; player.y += pdy / pd * 2.4; }
            if (this.pullT % 20 === 0) skillFx.push({ t: 'ring', x: this.x, y: this.y, r: 260, color: '#a855f7', life: 18, maxLife: 18 });
        }
        // Đạn xoắn ốc đang bắn (nhiều tay xoắn)
        if (this.spiralLeft > 0) {
            this.spiralLeft--;
            if (this.spiralLeft % 6 === 0) {
                this.spiralAng += 0.55;
                const arms = this.spiralArms || 1;
                for (let k = 0; k < arms; k++) {
                    const an = this.spiralAng + k * Math.PI * 2 / arms;
                    bossProjectiles.push({
                        x: this.x, y: this.y,
                        vx: Math.cos(an) * 4.5, vy: Math.sin(an) * 4.5,
                        radius: 6, damage: CONFIG.bossSkills.spiralDmg * (1 + (towerFloor - 1) * CONFIG.bossSkills.dmgPerFloor), life: 170, color: '#38bdf8'
                    });
                }
            }
            if (this.spiralLeft === 0) this.spiralArms = 1;
        }
    }

    updateTowerSkills() {
        this.tickLingering();
        this.uniqueTimer += 1 / 60;
        const BS = CONFIG.bossSkills;
        const enrage = this.hp < this.maxHp * 0.5;
        let interval = Math.max(BS.minInterval, BS.towerInterval - towerFloor * BS.intervalDropPerFloor);
        if (enrage) interval *= 0.75;
        if (this.uniqueTimer >= interval) {
            this.uniqueTimer = 0;
            const nm = this.towerSkills[this.skillIdx++ % this.towerSkills.length];
            if (CENTER_SKILLS.includes(nm)) {
                this.center = { name: nm, phase: 'go', t: 0 };
                createFloatingText(this.x, this.y - 70, 'VỀ TRUNG TÂM!', '#fbbf24', 16);
            } else castBossSkill(this, nm);
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Đường dự đoán: cung thủ / pháp sư
        if (this.aimAngle != null && this.range) {
            const prog = Math.min(1, Math.max(0, (this.shootTimer - (this.shootCd - CONFIG.enemies.aimWarnFrames)) / CONFIG.enemies.aimWarnFrames));
            ctx.save();
            ctx.rotate(this.aimAngle);
            ctx.strokeStyle = this.projColor; ctx.globalAlpha = 0.25 + 0.55 * prog;
            ctx.lineWidth = this.type === 'mage' ? 4 : 2.5;
            ctx.setLineDash([12, 8]);
            ctx.beginPath(); ctx.moveTo(this.radius, 0); ctx.lineTo(AIM_LEN, 0); ctx.stroke();
            ctx.restore();
        }
        // Đường dự đoán: boss lướt
        if (this.windup > 0) {
            const prog = 1 - this.windup / CONFIG.bossSkills.windupFrames, len = CONFIG.bossSkills.chargeSpeed * CONFIG.bossSkills.chargeFrames;
            ctx.save();
            ctx.rotate(this.chargeAngle);
            ctx.fillStyle = `rgba(239,68,68,${0.12 + 0.25 * prog})`;
            ctx.fillRect(0, -this.radius, len, this.radius * 2);
            ctx.strokeStyle = 'rgba(248,113,113,.9)'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
            ctx.strokeRect(0, -this.radius, len, this.radius * 2);
            ctx.restore();
        }

        // Frozen effect ring
        if (this.freezeTimer > 0) {
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        const spr = enemySprite(this);
        if (spr) {
            ctx.save();
            if (player.x < this.x && spr.flip) ctx.scale(-1, 1);
            if (this.hitTimer > 0) ctx.globalAlpha = 0.6;
            ctx.drawImage(spr.im, -spr.size / 2, -spr.size / 2, spr.size, spr.size);
            ctx.restore();
        } else {
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.hitTimer > 0 ? '#ffffff' : (this.freezeTimer > 0 ? '#7dd3fc' : this.color);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        if (this.type === 'boss') {
            // Boss Horns & Glow
            ctx.beginPath();
            ctx.arc(-16, -12, 8, 0, Math.PI * 2);
            ctx.arc(16, -12, 8, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(-4, -3, 3, 0, Math.PI * 2);
            ctx.arc(4, -3, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        }

        if (this.atkFlash > 0) {
            ctx.strokeStyle = 'rgba(239,68,68,' + (this.atkFlash / 10) + ')'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, this.radius + 3 + (10 - this.atkFlash), 0, Math.PI * 2); ctx.stroke();
        }
        if (this.paraT > 0) {
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const an = Math.random() * 6.28, r1 = this.radius, r2 = this.radius + 8 + Math.random() * 6;
                ctx.moveTo(Math.cos(an) * r1, Math.sin(an) * r1); ctx.lineTo(Math.cos(an + 0.25) * r2, Math.sin(an + 0.25) * r2);
            }
            ctx.stroke();
        }
        if (this.dizzyT > 0) {
            const tt = Date.now() / 150;
            ctx.fillStyle = '#fde047';
            for (let i = 0; i < 4; i++) { const an = tt + i * Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(an) * (this.radius * 0.7), -this.radius - 8 + Math.sin(an) * 5, 4, 0, Math.PI * 2); ctx.fill(); }
        }
        if (this.immuneT > 0 && this.immuneT < 1e8) {
            ctx.beginPath(); ctx.arc(0, 0, this.radius + 12, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(165,243,252,.9)'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
        }
        if (this.shieldTimer > 0) {
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 9, 0, Math.PI * 2);
            ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 5;
            ctx.stroke();
        }
        this.affixes.forEach((k, i) => {
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 3 + i * 4, 0, Math.PI * 2);
            ctx.strokeStyle = AFFIX[k].color;
            ctx.lineWidth = 2;
            ctx.stroke();
        });
        if (this.burnT > 0) {
            ctx.beginPath(); ctx.arc(0, 0, this.radius + 4 + Math.random() * 3, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(251,146,60,.9)'; ctx.lineWidth = 3; ctx.stroke();
        }
        if (this.poisonT > 0) {
            ctx.beginPath(); ctx.arc(0, 0, this.radius + 7, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(132,204,22,.85)'; ctx.lineWidth = 2 + ((this.poisonStacks || 1) - 1); ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.restore();
    }
}

function drawDonut(h) {
    ctx.save();
    const tele = !h.fired, prog = tele ? 1 - h.delay / h.maxDelay : 1;
    ctx.fillStyle = h.color; ctx.strokeStyle = h.color;
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.arc(h.x, h.y, h.inner, 0, Math.PI * 2, true);
    ctx.globalAlpha = tele ? 0.12 + 0.25 * prog : (h.flash / 12) * 0.75;
    ctx.fill('evenodd');
    if (tele) {
        ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(h.x, h.y, h.inner, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
}

function drawLingeringHazard(h) {
    ctx.save();
    const tele = h.delay > 0, prog = tele ? 1 - h.delay / h.maxDelay : 1;
    ctx.fillStyle = h.color; ctx.strokeStyle = h.color;
    if (h.t === 'zone') {
        ctx.globalAlpha = tele ? 0.1 + 0.2 * prog : 0.28 + 0.08 * Math.sin(Date.now() / 160);
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.85; ctx.lineWidth = 2; if (tele) ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
    } else {
        ctx.translate(h.x, h.y); ctx.rotate(h.ang);
        ctx.globalAlpha = tele ? 0.1 + 0.2 * prog : 0.5;
        ctx.fillRect(0, -h.w / 2, h.len, h.w);
        ctx.globalAlpha = 0.9; ctx.lineWidth = 2; if (tele) ctx.setLineDash([10, 8]);
        ctx.strokeRect(0, -h.w / 2, h.len, h.w);
        if (!tele) { ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.8; ctx.fillRect(0, -h.w / 6, h.len, h.w / 3); }
    }
    ctx.restore();
}

function castBossSkill(b, name) {
    const dx = player.x - b.x, dy = player.y - b.y;
    const f = towerFloor, B = CONFIG.bossSkills;
    const sc = 1 + (f - 1) * B.dmgPerFloor;     // sát thương chiêu tăng theo tầng
    const ang0 = Math.atan2(dy, dx);
    const dsc = Math.max(B.minDelayScale, 1 - f * B.delayScalePerFloor);   // báo trước nhanh dần theo tầng
    const addHz = h => { h.delay = Math.max(16, Math.round(h.delay * dsc)); h.maxDelay = h.delay; hazards.push(h); };
    const say = (t, c) => createFloatingText(b.x, b.y - 70, t, c, 16);
    if (name === 'summon') {
        const types = f <= 15 ? ['slime', 'soldier'] : (f <= 45 ? ['soldier', 'archer', 'tank', 'bat'] : ['tank', 'mage', 'orc', 'archer']);
        const n = B.summonCount + Math.floor(f / 25);
        for (let i = 0; i < n && enemies.length < 60; i++) {
            const ang = Math.random() * Math.PI * 2;
            enemies.push(new Enemy(b.x + Math.cos(ang) * 90, b.y + Math.sin(ang) * 90, types[Math.floor(Math.random() * types.length)]));
        }
        say('TRIỆU HỒI!', '#4ade80');
    } else if (name === 'meteors') {
        const n = f >= 50 ? B.finalMeteorCount : B.meteorCount;
        for (let i = 0; i < n; i++) {
            const ang = Math.random() * Math.PI * 2, rr = i === 0 ? 0 : 60 + Math.random() * 130;
            addHz({ t: 'circle', x: player.x + Math.cos(ang) * rr, y: player.y + Math.sin(ang) * rr, r: B.meteorRadius, delay: B.meteorDelay, maxDelay: B.meteorDelay, dmg: B.meteorDmg * sc, color: '#f97316' });
        }
        say('MƯA THIÊN THẠCH!', '#fb923c');
    } else if (name === 'beam') {
        const offs = f >= 50 ? [-0.4, 0, 0.4] : [0];
        offs.forEach(o => addHz({ t: 'beam', x: b.x, y: b.y, ang: ang0 + o, len: 760, w: B.beamWidth, delay: 60, maxDelay: 60, dmg: B.beamDmg * sc, color: '#f43f5e' }));
        say('TIA TỬ THẦN!', '#f43f5e');
    } else if (name === 'shield') {
        b.shieldTimer = B.shieldSec;
        say('GIÁP THÉP!', '#e2e8f0');
    } else if (name === 'slam') {
        addHz({ t: 'circle', x: b.x, y: b.y, r: B.slamRadius, delay: 55, maxDelay: 55, dmg: B.slamDmg * sc, color: '#facc15' });
        say('ĐẬP ĐẤT!', '#facc15');
    } else if (name === 'teleport') {
        const ang = Math.random() * Math.PI * 2;
        const dx2 = player.x + Math.cos(ang) * 130, dy2 = player.y + Math.sin(ang) * 130;
        addHz({ t: 'circle', x: dx2, y: dy2, r: 95, delay: 50, maxDelay: 50, dmg: B.teleportDmg * sc, color: '#38bdf8',
            onFire: h => { if (enemies.includes(b)) { b.x = h.x; b.y = h.y; } } });
        say('DỊCH CHUYỂN!', '#38bdf8');
    } else if (name === 'spiral') {
        b.spiralLeft = 150; b.spiralArms = 1; b.spiralAng = Math.random() * 6;
        say('XOẮN ỐC!', '#38bdf8');
    } else if (name === 'fan') {          // loạt đạn quạt (có đường báo trước)
        const n = 9, spread = 1.3;
        for (let i = 0; i < n; i++) {
            const a = ang0 - spread / 2 + spread * i / (n - 1);
            addHz({ t: 'beam', x: b.x, y: b.y, ang: a, len: 700, w: 8, delay: 40, maxDelay: 40, dmg: 0, color: '#fb923c',
                onFire: h => bossProjectiles.push({ x: b.x, y: b.y, vx: Math.cos(h.ang) * 6, vy: Math.sin(h.ang) * 6, radius: 6, damage: B.fanDmg * sc, life: 130, color: '#fb923c' }) });
        }
        say('LOẠT ĐẠN!', '#fb923c');
    } else if (name === 'cross') {        // tia chữ thập
        const n = f >= 60 ? 8 : 4, off = Math.random() * 0.8;
        for (let i = 0; i < n; i++) addHz({ t: 'beam', x: b.x, y: b.y, ang: ang0 + off + i * (Math.PI * 2 / n), len: 720, w: 38, delay: 55, maxDelay: 55, dmg: B.crossDmg * sc, color: '#facc15' });
        say('TIA CHỮ THẬP!', '#facc15');
    } else if (name === 'pool') {         // vũng độc kéo dài
        for (let i = 0; i < 4; i++) {
            const ang = Math.random() * Math.PI * 2, rr = i === 0 ? 0 : 70 + Math.random() * 120;
            addHz({ t: 'zone', x: player.x + Math.cos(ang) * rr, y: player.y + Math.sin(ang) * rr, r: 80, delay: 50, maxDelay: 50, life: 300, tickEvery: 30, tickLeft: 30, dmg: B.poolDmg * sc, color: '#84cc16' });
        }
        say('VŨNG ĐỘC!', '#84cc16');
    } else if (name === 'stunwave') {     // sóng gây choáng
        addHz({ t: 'circle', x: b.x, y: b.y, r: 170, delay: 60, maxDelay: 60, dmg: 10 * sc, color: '#facc15', stun: B.stunSec });
        say('SÓNG CHOÁNG!', '#facc15');
    } else if (name === 'pull') {         // hố đen hút người chơi
        b.pullT = 110;
        say('HỐ ĐEN!', '#a855f7');
    } else if (name === 'sweep') {        // chùm tia quét vòng tròn
        const dir = Math.random() < 0.5 ? -1 : 1;
        addHz({ t: 'sweep', x: b.x, y: b.y, ang: ang0, len: 760, w: 34, delay: 45, maxDelay: 45, life: 150, spin: 0.026 * dir, tickEvery: 8, tickLeft: 8, dmg: B.sweepDmg * sc, color: '#f43f5e' });
        say('TIA QUÉT!', '#f43f5e');
    } else if (name === 'megaNova') {     // (boss ở giữa sàn) 2 đợt: vùng trong rồi vòng ngoài
        addHz({ t: 'circle', x: b.x, y: b.y, r: 200, delay: 60, maxDelay: 60, dmg: B.megaDmg * sc, color: '#f97316' });
        addHz({ t: 'circle', x: b.x, y: b.y, r: 420, inner: 120, delay: 115, maxDelay: 115, dmg: B.megaDmg * sc, color: '#ef4444' });
        say('ĐẠI CHẤN ĐỘNG!', '#f97316');
    } else if (name === 'cageLasers') {   // (boss ở giữa sàn) 4 tia laser xoay
        const dir = Math.random() < 0.5 ? -1 : 1;
        for (let i = 0; i < 4; i++) addHz({ t: 'sweep', x: b.x, y: b.y, ang: i * Math.PI / 2, len: 420, w: 34, delay: 50, maxDelay: 50, life: 230, spin: 0.022 * dir, tickEvery: 8, tickLeft: 8, dmg: B.cageDmg * sc, color: '#f43f5e' });
        say('LỒNG LASER!', '#f43f5e');
    } else if (name === 'bulletStorm') {  // (boss ở giữa sàn) bão đạn 3 tay xoắn
        b.spiralLeft = 230; b.spiralArms = 3; b.spiralAng = Math.random() * 6;
        say('BÃO ĐẠN!', '#38bdf8');
    } else if (name === 'immune') {       // miễn mọi debuff
        b.immuneT = B.immuneSec; b.burnT = 0; b.poisonT = 0; b.freezeTimer = 0;
        say('MIỄN DEBUFF!', '#e2e8f0');
    }
    playSound('boss');
}

function createParticles(x, y, color, count = 8) {
    if (settings.lowEnd) { count = Math.ceil(count * 0.35); if (particles.length > 50) return; }
    else if (particles.length > 400) return;
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 20 + Math.random() * 15,
            maxLife: 35,
            color,
            radius: Math.random() * 3 + 2
        });
    }
}

function createFloatingText(x, y, text, color = '#facc15', size = 13) {
    if (settings.lowEnd && damageTexts.length > 8) return;
    damageTexts.push({
        x, y, text, color, size,
        life: 35, vy: -1.3
    });
}

// Update Skill Icons Bar
function updateActiveSkillsBar() {
    const container = document.getElementById('activeSkillsBar');
    container.innerHTML = '';

    Object.values(player.skills).forEach(sk => {
        if (sk.level > 0) {
            const badge = document.createElement('div');
            const isCyan = sk.color === 'cyan';
            badge.className = `flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black border flex-none ${
                isCyan ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 animate-pulse' : 'bg-slate-900/90 border-slate-700 text-slate-200'
            }`;
            badge.innerHTML = `<i class="fa-solid ${sk.icon}"></i> <span>Lv.${sk.level}</span>`;
            container.appendChild(badge);
        }
    });
}

// ===== Kỹ năng Cyan: có cooldown / chu kỳ bật-tắt =====
const FUSION_CFG = {
    fusion_blade:   { cd: CONFIG.fusion.blade.cd },
    fusion_thunder: { cd: CONFIG.fusion.thunder.cd },
    fusion_storm:   { active: CONFIG.fusion.storm.active, cd: CONFIG.fusion.storm.cd },
    fusion_vamp:    { active: CONFIG.fusion.vamp.active, cd: CONFIG.fusion.vamp.cd }
};
let fusionState = {};
function resetFusionState() {
    fusionState = { fusion_blade: { t: 1.5, on: false }, fusion_thunder: { t: 1, on: false }, fusion_storm: { t: CONFIG.fusion.storm.active, on: true }, fusion_vamp: { t: CONFIG.fusion.vamp.active, on: true } };
}
resetFusionState();
const stormOn = () => player.skills.fusion_storm.level > 0 && fusionState.fusion_storm.on;
const vampOn = () => player.skills.fusion_vamp.level > 0 && fusionState.fusion_vamp.on;

const _asb = document.getElementById('activeSkillsBar');
const fusionBarEl = document.createElement('div');
fusionBarEl.id = 'fusionBar';
fusionBarEl.className = 'flex gap-1 flex-wrap pointer-events-none';
_asb.parentNode.insertBefore(fusionBarEl, _asb.nextSibling);
let fusionBarTick = 0;
function updateFusionBar() {
    let html = '';
    Object.keys(FUSION_CFG).forEach(id => {
        const sk = player.skills[id];
        if (sk.level <= 0) return;
        const cfg = FUSION_CFG[id], st = fusionState[id], t = Math.max(0, st.t).toFixed(1);
        const label = cfg.active ? (st.on ? `BẬT ${t}s` : `HỒI ${t}s`) : (st.t > 0 ? `HỒI ${t}s` : 'SẴN SÀNG');
        const cls = (cfg.active && st.on) ? 'text-cyan-300 border-cyan-400' : 'text-slate-300 border-slate-600';
        html += `<div class="flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-[9px] font-black border bg-slate-950/80 ${cls}"><i class="fa-solid ${sk.icon}"></i>${label}</div>`;
    });
    if (fusionBarEl.innerHTML !== html) fusionBarEl.innerHTML = html;
}

function autoExecutePassiveWeapons() {
    Object.keys(FUSION_CFG).forEach(id => {
        if (player.skills[id].level <= 0) return;
        const cfg = FUSION_CFG[id], st = fusionState[id];
        st.t -= 1 / 60;
        if (cfg.active) {
            if (st.t <= 0) {
                st.on = !st.on; st.t = st.on ? cfg.active : cfg.cd;
                if (st.on) createFloatingText(player.x, player.y - 40, 'KÍCH HOẠT!', '#22d3ee', 14);
            }
            return;
        }
        if (st.t > 0) return;
        if (id === 'fusion_blade') {
            if (!payUse('fusion_blade')) { st.t = 0.5; return; }
            const FB = CONFIG.fusion.blade;
            for (let i = 0; i < FB.count; i++) {
                const angle = (Math.PI * 2 / FB.count) * i + gameTime;
                projectiles.push({
                    x: player.x, y: player.y,
                    vx: Math.cos(angle) * FB.speed, vy: Math.sin(angle) * FB.speed,
                    radius: 9, rawDamage: FB.dmg,
                    color: '#06b6d4', life: 100, isPiercing: true, hitSet: new Set(), trail: []
                });
            }
            playSound('shoot');
            st.t = cfg.cd;
        } else if (id === 'fusion_thunder') {
            if (enemies.length === 0) { st.t = 0.3; return; }
            if (!payUse('fusion_thunder')) { st.t = 0.5; return; }
            const pool = [...enemies].sort(() => Math.random() - 0.5);
            for (let i = 0; i < Math.min(CONFIG.fusion.thunder.count, pool.length); i++) {
                const target = pool[i];
                applyDamageToEnemy(target, CONFIG.fusion.thunder.dmg);
                addBolt(target.x, target.y, '#22d3ee');
                createParticles(target.x, target.y, '#06b6d4', 16);
            }
            st.t = cfg.cd;
        }
    });
}

// Level Up Trigger
function triggerLevelUp(titleText) {
    gameState = 'LEVEL_UP';
    playSound('levelup');

    const modal = document.getElementById('levelUpModal');
    const container = document.getElementById('cardsContainer');
    document.getElementById('modalLevelTitle').innerText = titleText || `THĂNG CẤP ${player.level}!`;
    container.innerHTML = '';

    // Check Fusion Mythic Cards
    let fusionCards = [];
    fusionRecipes.forEach(rec => {
        if (fusionAllowed(rec.id) && player.skills[rec.id].level === 0 &&
            player.skills[rec.req1.id].level >= rec.req1.level &&
            player.skills[rec.req2.id].level >= rec.req2.level) {

            fusionCards.push({
                isFusion: true, id: rec.id,
                rarity: 'mythic',
                title: `THẦN THOẠI: ${rec.name}`,
                desc: rec.desc,
                icon: rec.icon,
                apply: () => {
                    player.skills[rec.id].level = 1;
                    playSound('fusion');
                }
            });
        }
    });

    let available = cardPool.filter(c => c.canAppear() && cardAllowed(c));
    let choices = [];

    fusionCards.forEach(fc => choices.push(fc));

    // Chọn thẻ theo trọng số độ hiếm (Huyền Thoại rất hiếm)
    const rarityWeight = CONFIG.cardWeights;
    let pool = [...available];
    while (choices.length < 3 && pool.length) {
        const total = pool.reduce((a, c) => a + (rarityWeight[c.rarity] || 10), 0);
        let r = Math.random() * total, idx = 0;
        for (; idx < pool.length - 1; idx++) {
            r -= (rarityWeight[pool[idx].rarity] || 10);
            if (r <= 0) break;
        }
        const c = pool.splice(idx, 1)[0];
        const props = c.getProps();
        choices.push({ isFusion: false, rarity: c.rarity, title: props.title, desc: props.desc, icon: props.icon, apply: c.apply });
    }

    if (!choices.length) { gameState = 'PLAYING'; afterCardResolved(); return; }   // tất cả thẻ bị tắt trong modify

    choices.forEach(card => {
        const rStyle = rarityConfig[card.rarity] || rarityConfig.common;
        const cardEl = document.createElement('div');
        cardEl.className = `glass-panel card-hover ${rStyle.class} p-4 rounded-3xl cursor-pointer flex flex-col items-center text-center relative overflow-hidden border-2 h-full justify-between min-h-[220px]`;

        cardEl.innerHTML = `
            <div class="w-full flex justify-end">
                <span class="px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-wider ${rStyle.badgeBg}">
                    ${rStyle.name}
                </span>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-slate-900/80 border border-white/20 flex items-center justify-center text-white text-xl shadow-md my-1.5">
                <i class="fa-solid ${card.icon}"></i>
            </div>
            <h3 class="text-sm font-extrabold text-white mb-1 leading-tight">${card.title}</h3>
            <p class="text-[11px] text-slate-300 leading-snug flex-1 mb-2">${card.desc}</p>
            <button class="w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs uppercase tracking-wider border border-white/20">
                CHỌN THẺ NÀY
            </button>
        `;

        cardEl.addEventListener('click', () => {
            if (card.id) unlockCard(card.id);
            card.apply();
            updateActiveSkillsBar();
            modal.classList.add('hidden');
            if (gameState !== 'SWAP') { gameState = 'PLAYING'; afterCardResolved(); }
        });

        container.appendChild(cardEl);
    });

    modal.classList.remove('hidden');
}

function updateGame() {
    if (gameState !== 'PLAYING') return;

    gameTime += 1 / 60;

    if (player.normalAttackCd > 0) {
        player.normalAttackCd = Math.max(0, player.normalAttackCd - 1 / 60);
    }

    [0, 1].forEach(idx => {
        if (player.activeCdTimers[idx] > 0) {
            player.activeCdTimers[idx] = Math.max(0, player.activeCdTimers[idx] - 1 / 60);
        }
    });
    updateActiveButtonsUI();

    if (player.comboTimer > 0) {
        player.comboTimer -= 1 / 60;
        if (player.comboTimer <= 0) { player.comboStep = 0; updateWeaponUI(); }
    }

    // Player Movement
    let moveX = 0, moveY = 0;
    if (keys['KeyW'] || keys['ArrowUp']) moveY -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveY += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

    if (touchStartPos && touchCurrentPos) {
        const dx = touchCurrentPos.x - touchStartPos.x;
        const dy = touchCurrentPos.y - touchStartPos.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
            moveX = dx / dist;
            moveY = dy / dist;
        }
    }

    if (moveX !== 0 && moveY !== 0) {
        moveX *= 0.7071;
        moveY *= 0.7071;
    }

    if (player.ccImmuneT > 0) { player.ccImmuneT -= 1 / 60; player.stunT = 0; }
    const thr = player.thrust;
    if (thr) {
        const T = CONFIG.activeSkills.thrust;
        if (thr.phase === 'windup') {          // lùi lấy đà (cần gạt chỉ để nhắm hướng)
            if (moveX !== 0 || moveY !== 0) player.facingAngle = Math.atan2(moveY, moveX);
            moveX = 0; moveY = 0;
            player.x -= Math.cos(player.facingAngle) * T.backSpeed;
            player.y -= Math.sin(player.facingAngle) * T.backSpeed;
            if (--thr.t <= 0) {
                thr.phase = 'dash'; thr.dashT = T.dashFrames; thr.ang = player.facingAngle;
                if (player.skills.firetrail.level > 0 && payUse('firetrail')) {   // Lửa lướt
                    thr.trail = { pts: [{ x: player.x, y: player.y }], t: CONFIG.cardsMore.fireTrail.sec, tick: 20 };
                    fireTrails.push(thr.trail);
                }
                screenShakeTime = Math.max(screenShakeTime, 6);
                createFloatingText(player.x, player.y - 36, 'ĐÂM!', '#f472b6', 18);
                playSound('crit');
            }
        } else {                               // lao tới
            moveX = 0; moveY = 0;
            player.x += Math.cos(thr.ang) * T.dashSpeed; player.y += Math.sin(thr.ang) * T.dashSpeed;
            player.facingAngle = thr.ang;
            if (thr.trail && thr.dashT % 2 === 0) thr.trail.pts.push({ x: player.x, y: player.y });
            const wp = WEAPONS[player.weapon], pct = T.dmgPct + T.dmgPctPerLevel * (thr.lvl - 1);
            enemies.forEach(e => {
                if (thr.hit.has(e)) return;
                if (Math.hypot(e.x - player.x, e.y - player.y) < e.radius + T.hitWidth) {
                    thr.hit.add(e);
                    applyDamageToEnemy(e, wp.dmg * pct * player.skillPower, true, false, false, true);
                    createParticles(e.x, e.y, '#f472b6', 10);
                }
            });
            createParticles(player.x, player.y, '#f9a8d4', 2);
            if (--thr.dashT <= 0) { player.thrust = null; player.ccImmuneT = Math.max(player.ccImmuneT, 0.35); }
        }
    }
    if (player.stunT > 0) { player.stunT--; moveX = 0; moveY = 0; }
    if (player.stunImmune > 0) player.stunImmune--;
    if (player.swingT > 0) player.swingT--;
    const spMul = Math.max(0.3, 1 + buffAdd('speed'));
    player.x += moveX * player.speed * spMul;
    player.y += moveY * player.speed * spMul;
    if (moveX !== 0 || moveY !== 0) player.facingAngle = Math.atan2(moveY, moveX);
    if (gameMode === 'tower') {
        if (arena.obstacles.length) pushOutObs(player, player.radius);
        clampArena(player, player.radius);
        if (player.thrust && player.thrust.phase === 'dash' && arena.obstacles.length && hitsObs(player.x, player.y, player.radius + 3)) player.thrust.dashT = Math.min(player.thrust.dashT, 1);
    }

    // Passive Regen Skill
    if (player.hp < player.maxHp) player.hp = Math.min(player.maxHp, player.hp + (player.regen + buffAdd('regen')) / 60);
    player.mana = Math.min(player.maxMana, player.mana + player.manaRegen / 60);
    if (player.shieldTimer > 0) { player.shieldTimer -= 1 / 60; if (player.shieldTimer <= 0) player.shield = 0; }

    autoExecutePassiveWeapons();
    updateSpellOrbs();
    updateFieldZones();
    updateTowerObjects();
    if (++fusionBarTick % 6 === 0) updateFusionBar();

    // Orbit Blades Skill
    if ((player.skills.orbit.level > 0 || stormOn()) && (player.orbitOn = payPerSec(stormOn() ? 'fusion_storm' : 'orbit'))) {
        const isStorm = stormOn();
        orbitAngle += isStorm ? CONFIG.fusion.storm.speed : CONFIG.passives.orbit.speed;
        const orbitCount = isStorm ? CONFIG.fusion.storm.count : (CONFIG.passives.orbit.countBase + player.skills.orbit.level);
        const orbitRadius = isStorm ? CONFIG.fusion.storm.radius : CONFIG.passives.orbit.radius;

        for (let i = 0; i < orbitCount; i++) {
            const angle = orbitAngle + (Math.PI * 2 / orbitCount) * i;
            const bx = player.x + Math.cos(angle) * orbitRadius;
            const by = player.y + Math.sin(angle) * orbitRadius;

            enemies.forEach(e => {
                if (Math.hypot(e.x - bx, e.y - by) < e.radius + 14) {
                    applyDamageToEnemy(e, isStorm ? CONFIG.fusion.storm.dmg : CONFIG.passives.orbit.dmg, false, true);
                    if (isStorm) {
                        e.x += (player.x - e.x) * 0.03;
                        e.y += (player.y - e.y) * 0.03;
                    }
                }
            });
        }
    }

    // Aura Skill
    if ((player.skills.aura.level > 0 || vampOn()) && (player.auraOn = payPerSec(vampOn() ? 'fusion_vamp' : 'aura'))) {
        const isVamp = vampOn();
        const auraRadius = isVamp ? CONFIG.fusion.vamp.radius : (CONFIG.passives.aura.radiusBase + player.skills.aura.level * CONFIG.passives.aura.radiusPerLevel);

        enemies.forEach(e => {
            if (Math.hypot(e.x - player.x, e.y - player.y) < auraRadius + e.radius) {
                applyDamageToEnemy(e, isVamp ? CONFIG.fusion.vamp.dmg : CONFIG.passives.aura.dmg, false, true);
                if (isVamp && Math.random() < 0.05) {
                    player.hp = Math.min(player.maxHp, player.hp + CONFIG.fusion.vamp.heal);
                }
            }
        });
    }

    // Player Projectiles
    projectiles.forEach((p, index) => {
        if (p.homing) {          // cầu phép đuổi theo quái gần nhất
            let t = p.target;
            if (!t || t.hp <= 0 || !enemies.includes(t)) {
                t = null; let bd = 1e9;
                enemies.forEach(e => { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; t = e; } });
                p.target = t;
            }
            if (t) {
                const want = Math.atan2(t.y - p.y, t.x - p.x), cur = Math.atan2(p.vy, p.vx);
                const diff = ((want - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
                const turn = Math.max(-CONFIG.cardsNew.spellOrb.turn, Math.min(CONFIG.cardsNew.spellOrb.turn, diff)), sp = Math.hypot(p.vx, p.vy);
                p.vx = Math.cos(cur + turn) * sp; p.vy = Math.sin(cur + turn) * sp;
            }
        }
        if (p.isWave && p.life % 4 === 0 && !settings.lowEnd) createParticles(p.x - Math.cos(p.ang) * 10, p.y - Math.sin(p.ang) * 10, '#7dd3fc', 1);
        if (p.trail && !settings.lowEnd) { p.trail.push({ x: p.x, y: p.y }); if (p.trail.length > 12) p.trail.shift(); }
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (gameMode === 'tower' && arena.obstacles.length && hitsObs(p.x, p.y, Math.min(p.radius, 10) * 0.7)) {   // chướng ngại vật chắn đạn
            createParticles(p.x, p.y, '#94a3b8', 4); projectiles.splice(index, 1); return;
        }

        enemies.forEach(e => {
            if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
                if (p.hitSet) { if (p.hitSet.has(e)) return; p.hitSet.add(e); }
                applyDamageToEnemy(e, p.rawDamage, false, false, !!p.isBasic, !!p.isActive, !!p.noLeech);
                if (!p.isPiercing) p.life = 0;
            }
        });

        if (p.life <= 0) projectiles.splice(index, 1);
    });

    // Boss Radial Projectiles
    bossProjectiles.forEach((bp, index) => {
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.life--;
        if (gameMode === 'tower' && arena.obstacles.length && hitsObs(bp.x, bp.y, Math.min(bp.radius, 8) * 0.7)) {
            createParticles(bp.x, bp.y, bp.color, 4); bossProjectiles.splice(index, 1); return;
        }

        if (Math.hypot(player.x - bp.x, player.y - bp.y) < player.radius + bp.radius) {
            hurtPlayer(bp.damage);
            if (Math.random() < CONFIG.stun.projChance) stunPlayer(CONFIG.stun.projSec);
            createParticles(bp.x, bp.y, bp.color, 8);
            bp.life = 0;
            if (player.hp <= 0) triggerGameOver();
        }

        if (bp.life <= 0) bossProjectiles.splice(index, 1);
    });

    // Vùng nguy hiểm của boss (có báo trước)
    hazards.forEach(h => {
        if (h.t === 'zone' || h.t === 'sweep') {   // vùng tồn tại lâu
            if (h.delay > 0) { h.delay--; return; }
            h.life--;
            if (h.t === 'sweep') h.ang += h.spin;
            if (--h.tickLeft <= 0) {
                h.tickLeft = h.tickEvery;
                const pdx = player.x - h.x, pdy = player.y - h.y;
                let hit;
                if (h.t === 'zone') hit = Math.hypot(pdx, pdy) < h.r + player.radius;
                else {
                    const c = Math.cos(h.ang), sn = Math.sin(h.ang);
                    const along = pdx * c + pdy * sn, side = Math.abs(-pdx * sn + pdy * c);
                    hit = along >= 0 && along <= h.len && side <= h.w / 2 + player.radius;
                }
                if (hit) {
                    hurtPlayer(h.dmg);
                    if (h.stun) stunPlayer(h.stun);
                    createParticles(player.x, player.y, h.color, 5);
                    if (player.hp <= 0 && gameState === 'PLAYING') triggerGameOver();
                }
            }
            return;
        }
        if (h.fired) { h.flash--; return; }
        if (--h.delay > 0) return;
        h.fired = true; h.flash = 12;
        let hit = false;
        const pdx = player.x - h.x, pdy = player.y - h.y;
        if (h.t === 'circle') { const dd = Math.hypot(pdx, pdy); hit = dd < h.r + player.radius && dd > (h.inner || 0); }
        else {
            const c = Math.cos(h.ang), sn = Math.sin(h.ang);
            const along = pdx * c + pdy * sn, side = Math.abs(-pdx * sn + pdy * c);
            hit = along >= 0 && along <= h.len && side <= h.w / 2 + player.radius;
        }
        if (hit) { hurtPlayer(h.dmg); createParticles(player.x, player.y, h.color, 10); if (h.stun) stunPlayer(h.stun); else if (Math.random() < CONFIG.stun.hazardChance) stunPlayer(CONFIG.stun.hazardSec); }
        if (h.onFire) h.onFire(h);
        screenShakeTime = Math.max(screenShakeTime, 4);
        if (player.hp <= 0 && gameState === 'PLAYING') triggerGameOver();
    });
    hazards = hazards.filter(h => (h.t === 'zone' || h.t === 'sweep') ? h.life > 0 : (!h.fired || h.flash > 0));

    // Tower: đếm ngược banner tầng rồi mới spawn quái
    if (gameMode === 'tower' && introTimer > 0) {
        introTimer--;
        if (introTimer === 0) { document.getElementById('floorBanner').classList.add('hidden'); spawnFloor(); }
    }

    // Enemy Spawning (chỉ Sinh Tồn)
    if (gameMode === 'survival' && Math.random() < CONFIG.survival.spawnChance) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.max(canvas.width, canvas.height) / 2 + 60;
        const spawnX = player.x + Math.cos(angle) * dist;
        const spawnY = player.y + Math.sin(angle) * dist;

        let type = 'slime';
        const r = Math.random();
        if (player.level >= CONFIG.survival.batFromLevel && r < CONFIG.survival.batChance) type = 'bat';
        else if (player.level >= CONFIG.survival.orcFromLevel && r < CONFIG.survival.orcChance) type = 'orc';

        enemies.push(new Enemy(spawnX, spawnY, type));
    }

    // FIX BUG: Check lastBossSpawnLevel so boss only spawns ONCE at level 10, 20, 30, etc.
    if (gameMode === 'survival' && player.level % CONFIG.survival.bossEveryLevels === 0 && player.lastBossSpawnLevel !== player.level && !activeBoss) {
        player.lastBossSpawnLevel = player.level;
        const boss = new Enemy(player.x + 350, player.y, 'boss');
        enemies.push(boss);
        activeBoss = boss;
        playSound('boss');
        screenShakeTime = 15;
        document.getElementById('bossHpContainer').classList.remove('hidden');
        document.getElementById('bossName').innerText = boss.name;
    }

    // Update Enemies
    enemies.forEach((e, index) => {
        tickStatus(e);
        if (e.paraT > 0) { e.paraT--; if (e.hitTimer > 0) e.hitTimer--; } else e.update();
        if (gameMode === 'tower') {
            clampArena(e, e.radius);
            if (e.type !== 'bat' && arena.obstacles.length) {   // dơi bay qua được chướng ngại vật
                const pushed = pushOutObs(e, e.radius);
                if (pushed && e.isCharging) {                     // boss lướt trúng trụ -> choáng
                    e.isCharging = false; e.chargeDuration = 0;
                    e.dizzyT = Math.round(CONFIG.tower.dizzySec * 60);
                    createFloatingText(e.x, e.y - 70, 'ĐÂM TRỤ! CHOÁNG', '#fde047', 16);
                    screenShakeTime = 14; createParticles(e.x, e.y, '#fde047', 14);
                }
                e.stuckT = pushed ? (e.stuckT || 0) + 1 : Math.max(0, (e.stuckT || 0) - 2);
                if (e.stuckT > 25 && !(e.dizzyT > 0) && !(e.freezeTimer > 0)) {   // bị kẹt sau vật cản -> đi vòng
                    e.sideDir = e.sideDir || (Math.random() < 0.5 ? 1 : -1);
                    const sdx = player.x - e.x, sdy = player.y - e.y, sd = Math.hypot(sdx, sdy) || 1;
                    e.x += (-sdy / sd) * e.sideDir * e.speed * 1.1; e.y += (sdx / sd) * e.sideDir * e.speed * 1.1;
                    if (e.stuckT > 120) { e.sideDir = -e.sideDir; e.stuckT = 26; }
                }
            }
        }

        // Player Hit — đòn đánh cận chiến có hồi chiêu (đòn đau hơn nhưng không liên tục)
        e.atkCd = (e.atkCd || 0) - 1 / 60;
        if (e.atkFlash > 0) e.atkFlash--;
        if (e.atkCd <= 0 && !(e.paraT > 0) && !(e.freezeTimer > 0) && !(e.dizzyT > 0)
            && Math.hypot(player.x - e.x, player.y - e.y) < player.radius + e.radius + 2) {
            const AT = CONFIG.enemyAttack, ov = AT.types[e.type] || {};
            const cd = ov.cd || AT.cd, hm = ov.hitMul != null ? ov.hitMul : AT.hitMul;
            e.atkCd = cd; e.atkFlash = 10;
            hurtPlayer(e.damage * cd * hm);
            createParticles(player.x, player.y, '#f87171', 4);
            if (e.affixes.includes('stun')) stunPlayer(CONFIG.stun.contactSec);
            else if (Math.random() < (e.type === 'boss' ? CONFIG.stun.bossContactChancePerSec : CONFIG.stun.contactChancePerSec) * cd) stunPlayer(CONFIG.stun.contactSec);
            if (player.hp <= 0) triggerGameOver();
        }

        // Enemy Death
        if (e.hp <= 0) {
            killCount++;
            if (e.affixes.includes('explode')) {
                createParticles(e.x, e.y, '#fb923c', 22);
                if (Math.hypot(player.x - e.x, player.y - e.y) < CONFIG.affix.explodeRadius) hurtPlayer(CONFIG.affix.explodeDmg);
            }
            createParticles(e.x, e.y, e.color, 12);
            xpGems.push({ x: e.x, y: e.y, value: e.xpValue, radius: e.type === 'boss' ? 12 : 5 });
            if (gameMode === 'tower') goldDrops.push({ x: e.x + (Math.random() - 0.5) * 12, y: e.y + (Math.random() - 0.5) * 12, value: e.gold, radius: e.type === 'boss' ? 9 : 5 });

            if (e === activeBoss) {
                activeBoss = null;
                document.getElementById('bossHpContainer').classList.add('hidden');
            }
            if (gameMode === 'tower' && MOD.monsterRevive && e.type !== 'boss' && !e.revived) {
                respawnQueue.push({ t: Math.round(CONFIG.modify.monsterReviveSec * 60), x: e.x, y: e.y, type: e.type, affix: e.affixes.slice() });
            }
            enemies.splice(index, 1);
        }
    });
    for (let i = respawnQueue.length - 1; i >= 0; i--) {     // quái hồi sinh
        const q = respawnQueue[i];
        if (--q.t > 0) continue;
        respawnQueue.splice(i, 1);
        const ne = new Enemy(q.x, q.y, q.type, q.affix);
        ne.revived = true; ne.hp = ne.maxHp * CONFIG.modify.monsterReviveHpPct;
        enemies.push(ne);
        createParticles(ne.x, ne.y, '#a78bfa', 14);
        createFloatingText(ne.x, ne.y - 20, 'HỒI SINH', '#a78bfa', 12);
    }

    for (let i = goldDrops.length - 1; i >= 0; i--) {
        const g = goldDrops[i];
        const gd = Math.hypot(player.x - g.x, player.y - g.y);
        if (gd < player.magnetRadius) { g.x += (player.x - g.x) * 0.14; g.y += (player.y - g.y) * 0.14; }
        if (gd < player.radius + g.radius) { player.gold += g.value; playSound('gem'); goldDrops.splice(i, 1); }
    }

    if (gameMode === 'tower' && floorActive && introTimer <= 0 && enemies.length === 0 && respawnQueue.length === 0) {
        onFloorClear();
        return;
    }

    // XP Gems & Magnet Attraction
    xpGems.forEach((gem, index) => {
        const dist = Math.hypot(player.x - gem.x, player.y - gem.y);
        if (dist < player.magnetRadius) {
            gem.x += (player.x - gem.x) * 0.14;
            gem.y += (player.y - gem.y) * 0.14;
        }

        if (dist < player.radius + gem.radius) {
            const gainedXp = gem.value * player.xpMultiplier;
            player.xp += gainedXp;
            playSound('gem');
            xpGems.splice(index, 1);

            if (player.xp >= player.nextXp) {
                player.xp -= player.nextXp;
                player.level++;
                player.nextXp = Math.floor(player.nextXp * CONFIG.player.xpGrowth);
                onLevelUp();
            }
        }
    });

    // Update Boss HP UI
    if (activeBoss) updateBossBar(activeBoss);

    slashFx = slashFx.filter(f => --f.life > 0);
    playerStrikes = playerStrikes.filter(st => {
        if (--st.delay > 0) return true;
        skillFx.push({ t: 'ring', x: st.x, y: st.y, r: st.r, color: '#fb923c', life: 18, maxLife: 18 });
        createParticles(st.x, st.y, '#fb923c', 18);
        screenShakeTime = Math.max(screenShakeTime, 5);
        enemies.forEach(e => { if (Math.hypot(e.x - st.x, e.y - st.y) < st.r + e.radius) applyDamageToEnemy(e, st.dmg, false, false, false, true); });
        return false;
    });
    skillFx = skillFx.filter(f => --f.life > 0);

    // Particles & Floating Text
    particles.forEach((pt, index) => {
        pt.x += pt.vx; pt.y += pt.vy; pt.life--;
        if (pt.life <= 0) particles.splice(index, 1);
    });

    damageTexts.forEach((dt, index) => {
        dt.y += dt.vy; dt.life--;
        if (dt.life <= 0) damageTexts.splice(index, 1);
    });

    // Update HUD Stats
    document.getElementById('hpBar').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    document.getElementById('hpText').innerText = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    document.getElementById('xpBar').style.width = `${Math.min(100, (player.xp / player.nextXp) * 100)}%`;
    document.getElementById('playerLevelDisplay').innerText = `LV ${player.level}`;
    document.getElementById('killDisplay').innerText = killCount;
    document.getElementById('manaBar').style.width = `${(player.mana / player.maxMana) * 100}%`;
    document.getElementById('manaText').innerText = `${Math.floor(player.mana)} / ${player.maxMana}`;
    if (gameMode === 'tower') {
        document.getElementById('towerInfo').innerText = floorEvent
            ? `TẦNG ${towerFloor}/${TOWER_MAX} • SỰ KIỆN • 💰 ${player.gold}`
            : (floorCleared ? `TẦNG ${towerFloor}/${TOWER_MAX} • Hoàn thành • 💰 ${player.gold}` : `TẦNG ${towerFloor}/${TOWER_MAX} • Còn ${enemies.length} quái • 💰 ${player.gold}`);
    }

    const m = Math.floor(gameTime / 60).toString().padStart(2, '0');
    const s = Math.floor(gameTime % 60).toString().padStart(2, '0');
    document.getElementById('timeDisplay').innerText = `${m}:${s}`;
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();

    // Screen Shake Effect
    if (screenShakeTime > 0) {
        screenShakeTime--;
        if (!settings.noShake) {
            ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
        }
    }

    ctx.translate(canvas.width / 2 - player.x, canvas.height / 2 - player.y);

    // Ảnh nền (asset) cho Sinh Tồn
    const bgCfg = ASSETS.background || {};
    if (gameMode === 'survival' && bgCfg.survival) {
        const bim = getImg(bgCfg.survival), pat = bim && ctx.createPattern(bim, 'repeat');
        if (pat) { ctx.save(); ctx.fillStyle = pat; ctx.fillRect(player.x - canvas.width, player.y - canvas.height, canvas.width * 2, canvas.height * 2); ctx.restore(); }
    }
    // Grid Background
    const gridSize = 80;
    const startX = Math.floor((player.x - canvas.width) / gridSize) * gridSize;
    const endX = Math.floor((player.x + canvas.width) / gridSize) * gridSize;
    const startY = Math.floor((player.y - canvas.height) / gridSize) * gridSize;
    const endY = Math.floor((player.y + canvas.height) / gridSize) * gridSize;

    ctx.strokeStyle = gameMode === 'tower' ? hexA(floorColor, 0.14) : '#1e293b';
    ctx.lineWidth = 1;
    for (let x = startX; x <= endX; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, startY); ctx.lineTo(x, endY); ctx.stroke();
    }
    for (let y = startY; y <= endY; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(startX, y); ctx.lineTo(endX, y); ctx.stroke();
    }

    if (gameMode === 'tower') {
        const sq = arena.shape === 'square', S = ARENA_R;
        const shapePath = () => { ctx.beginPath(); if (sq) ctx.rect(-S, -S, S * 2, S * 2); else ctx.arc(0, 0, S, 0, Math.PI * 2); };
        // Ảnh nền (asset) cho sàn tháp
        const tbSrc = (bgCfg.towerByFloor && bgCfg.towerByFloor[towerFloor]) || bgCfg.tower;
        const tbim = tbSrc && getImg(tbSrc);
        if (tbim) { ctx.save(); shapePath(); ctx.clip(); ctx.drawImage(tbim, -S, -S, S * 2, S * 2); ctx.restore(); }
        // Sàn tháp: màu theo boss / hiệu ứng đặc biệt của tầng
        shapePath(); ctx.fillStyle = hexA(floorColor, 0.16); ctx.fill();
        ctx.strokeStyle = hexA(floorColor, 0.24); ctx.lineWidth = 2;
        [0.33, 0.66].forEach(k => { if (sq) ctx.strokeRect(-S * k, -S * k, S * k * 2, S * k * 2); else { ctx.beginPath(); ctx.arc(0, 0, S * k, 0, Math.PI * 2); ctx.stroke(); } });
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
            const end = sq ? S / Math.max(Math.abs(c), Math.abs(sn)) : S;
            ctx.beginPath(); ctx.moveTo(c * S * 0.33, sn * S * 0.33); ctx.lineTo(c * end, sn * end); ctx.stroke();
        }
        ctx.beginPath();
        ctx.rect(player.x - canvas.width, player.y - canvas.height, canvas.width * 2, canvas.height * 2);
        if (sq) ctx.rect(-S, -S, S * 2, S * 2); else ctx.arc(0, 0, S, 0, Math.PI * 2, true);
        ctx.fillStyle = '#070a12';
        ctx.fill('evenodd');
        shapePath();
        ctx.strokeStyle = floorColor;
        ctx.lineWidth = 4;
        ctx.shadowColor = floorColor; ctx.shadowBlur = 14;
        ctx.stroke();
        ctx.shadowBlur = 0;
        drawObstacles();
    }

    // Draw Aura FX
    if ((player.skills.aura.level > 0 || vampOn()) && player.auraOn !== false) {
        const isVamp = vampOn();
        const r = isVamp ? CONFIG.fusion.vamp.radius : (CONFIG.passives.aura.radiusBase + player.skills.aura.level * CONFIG.passives.aura.radiusPerLevel);
        ctx.beginPath();
        ctx.arc(player.x, player.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isVamp ? 'rgba(6, 182, 212, 0.15)' : 'rgba(239, 68, 68, 0.08)';
        ctx.fill();
        ctx.strokeStyle = isVamp ? '#06b6d4' : 'rgba(239, 68, 68, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    // Draw Magnet Circle Indicator
    if (player.skills.magnet.level > 0) {
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.magnetRadius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // Draw XP Gems
    xpGems.forEach(g => {
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
        ctx.fillStyle = g.radius > 5 ? '#facc15' : '#38bdf8';
        ctx.fill();
    });

    // Draw Hazards (vùng báo trước của boss)
    hazards.forEach(h => {
        if (h.t === 'zone' || h.t === 'sweep') { drawLingeringHazard(h); return; }
        if (h.t === 'circle' && h.inner) { drawDonut(h); return; }
        ctx.save();
        if (!h.fired) {
            const prog = 1 - h.delay / h.maxDelay;
            ctx.fillStyle = h.color; ctx.strokeStyle = h.color;
            if (h.t === 'circle') {
                ctx.globalAlpha = 0.12 + 0.25 * prog;
                ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
                ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
                ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
                ctx.setLineDash([]); ctx.globalAlpha = 0.6;
                ctx.beginPath(); ctx.arc(h.x, h.y, h.r * prog, 0, Math.PI * 2); ctx.stroke();
            } else {
                ctx.translate(h.x, h.y); ctx.rotate(h.ang);
                ctx.globalAlpha = 0.1 + 0.25 * prog;
                ctx.fillRect(0, -h.w / 2, h.len, h.w);
                ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
                ctx.strokeRect(0, -h.w / 2, h.len, h.w);
            }
        } else {
            const al = h.flash / 12;
            ctx.fillStyle = h.color; ctx.shadowColor = h.color; ctx.shadowBlur = 20;
            if (h.t === 'circle') {
                ctx.globalAlpha = al * 0.7;
                ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.translate(h.x, h.y); ctx.rotate(h.ang);
                ctx.globalAlpha = al * 0.85;
                ctx.fillRect(0, -h.w / 2, h.len, h.w);
                ctx.fillStyle = '#fff'; ctx.globalAlpha = al;
                ctx.fillRect(0, -h.w / 6, h.len, h.w / 3);
            }
        }
        ctx.restore();
    });

    drawTowerObjects();
    drawFieldZones();
    // Draw Player Meteors (báo trước + thiên thạch rơi)
    playerStrikes.forEach(st => {
        const prog = 1 - st.delay / st.maxDelay;
        ctx.save();
        ctx.fillStyle = '#fb923c'; ctx.strokeStyle = '#fb923c';
        ctx.globalAlpha = 0.1 + 0.2 * prog;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.8; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.shadowColor = '#f97316'; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(st.x, st.y - (1 - prog) * 320, 14, 0, Math.PI * 2); ctx.fillStyle = '#fdba74'; ctx.fill();
        ctx.restore();
    });

    // Draw Gold
    goldDrops.forEach(g => {
        ctx.beginPath(); ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24'; ctx.fill();
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.5; ctx.stroke();
    });

    // Draw Enemies
    enemies.forEach(e => e.draw());

    // Draw Player Projectiles
    projectiles.forEach(p => {
        if (p.isWave) {   // làn sóng nước: lưỡi liềm lượn sóng + bọt trắng + gợn phía sau
            const WV = CONFIG.status.wave, age = WV.life - p.life, fade = Math.min(1, p.life / 18);
            const R = 46, thick = 17, a0 = 1.0, cx = -R * 0.45, ph = age * 0.35 + (p.phase || 0);
            ctx.save();
            ctx.translate(p.x, p.y); ctx.rotate(p.ang);
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const outer = (rad, ripple) => {
                for (let i = 0; i <= 14; i++) {
                    const t = -a0 + 2 * a0 * i / 14, rr = rad + ripple * Math.sin(i * 1.7 + ph);
                    const x = cx + Math.cos(t) * rr, y = Math.sin(t) * rr;
                    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
                }
            };
            for (let k = 2; k >= 0; k--) {
                ctx.save();
                ctx.translate(-k * 14, 0);
                ctx.globalAlpha = fade * (k === 0 ? 0.95 : 0.3 / k);
                const g = ctx.createLinearGradient(-R, 0, R * 0.6, 0);
                g.addColorStop(0, 'rgba(3,105,161,0)'); g.addColorStop(0.5, 'rgba(56,189,248,0.62)'); g.addColorStop(1, 'rgba(224,242,254,0.96)');
                ctx.fillStyle = g;
                ctx.beginPath();
                outer(R - k * 3, 3);
                for (let i = 14; i >= 0; i--) {
                    const t = -a0 + 2 * a0 * i / 14, rr = R - k * 3 - thick * Math.cos(t / a0 * Math.PI / 2);
                    ctx.lineTo(cx + Math.cos(t) * rr, Math.sin(t) * rr);
                }
                ctx.closePath(); ctx.fill();
                ctx.restore();
            }
            ctx.globalAlpha = fade * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
            ctx.beginPath(); outer(R, 3); ctx.stroke();                       // bọt sóng
            ctx.fillStyle = '#e0f2fe';
            [-0.55, 0, 0.55].forEach((t, i) => {                              // giọt nước
                const rr = R + 7 + 3 * Math.sin(ph * 1.3 + i);
                ctx.beginPath(); ctx.arc(cx + Math.cos(t) * rr, Math.sin(t) * rr, 2.2, 0, Math.PI * 2); ctx.fill();
            });
            ctx.restore();
            return;
        }
        if (p.trail && p.trail.length > 1) {
            ctx.save();
            ctx.lineCap = 'round'; ctx.strokeStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 10;
            const n = p.trail.length;
            for (let i = 1; i < n; i++) {
                const k = i / n;
                ctx.globalAlpha = k * 0.7;
                ctx.lineWidth = Math.max(1, p.radius * 2 * k * (p.isArrow ? 0.8 : 1));
                ctx.beginPath();
                ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
                ctx.lineTo(p.trail[i].x, p.trail[i].y);
                ctx.stroke();
            }
            ctx.restore();
        }
        if (p.isArrow) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(Math.atan2(p.vy, p.vx));
            ctx.shadowColor = p.color; ctx.shadowBlur = 12;
            ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(8, 0); ctx.stroke();
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(6, -6); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill();
            ctx.restore();
        } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    });

    // Draw Boss Projectiles
    bossProjectiles.forEach(bp => {
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, bp.radius, 0, Math.PI * 2);
        ctx.fillStyle = bp.color;
        ctx.shadowColor = bp.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
    });

    // Draw Orbit Blades
    if ((player.skills.orbit.level > 0 || stormOn()) && player.orbitOn !== false) {
        const isStorm = stormOn();
        const count = isStorm ? CONFIG.fusion.storm.count : (CONFIG.passives.orbit.countBase + player.skills.orbit.level);
        const r = isStorm ? CONFIG.fusion.storm.radius : CONFIG.passives.orbit.radius;

        for (let i = 0; i < count; i++) {
            const angle = orbitAngle + (Math.PI * 2 / count) * i;
            const bx = player.x + Math.cos(angle) * r;
            const by = player.y + Math.sin(angle) * r;

            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(angle + Math.PI / 2);
            ctx.fillStyle = isStorm ? '#06b6d4' : '#f59e0b';
            ctx.beginPath();
            ctx.moveTo(0, -12); ctx.lineTo(6, 12); ctx.lineTo(-6, 12);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }

    // Draw Slash FX (quét qua nhanh)
    slashFx.forEach(f => {
        const el = f.maxLife - f.life;
        const e = 1 - Math.pow(1 - Math.min(1, el / 6), 3);
        const al = el < 6 ? 1 : Math.max(0, 1 - (el - 6) / (f.maxLife - 6));
        ctx.save();
        ctx.strokeStyle = f.color; ctx.fillStyle = f.color; ctx.lineCap = 'round';
        ctx.shadowColor = f.color; ctx.shadowBlur = 12;
        if (f.t === 'line') {
            const ex = f.x + Math.cos(f.ang) * f.len * e, ey = f.y + Math.sin(f.ang) * f.len * e;
            ctx.globalAlpha = al * 0.35; ctx.lineWidth = f.half * 2;
            ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(ex, ey); ctx.stroke();
            ctx.globalAlpha = al; ctx.lineWidth = 4; ctx.strokeStyle = '#fff';
            ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(ex, ey); ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(ex, ey, f.half * 0.5 + 4, 0, Math.PI * 2); ctx.fill();
        } else if (f.t === 'arc') {
            const dir = f.dir || 1;
            const start = f.ang - f.half * dir, head = start + 2 * f.half * dir * e;
            const a0 = Math.min(start, head), a1 = Math.max(start, head);
            ctx.globalAlpha = al * 0.25;
            ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, a0, a1); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = al; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(f.x, f.y, f.r, a0, a1); ctx.stroke();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(f.x + Math.cos(head) * f.r * 0.3, f.y + Math.sin(head) * f.r * 0.3);
            ctx.lineTo(f.x + Math.cos(head) * f.r, f.y + Math.sin(head) * f.r);
            ctx.stroke();
        } else {
            const rr = f.r * e;
            ctx.globalAlpha = al * 0.25;
            ctx.beginPath(); ctx.arc(f.cx, f.cy, rr, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = al; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(f.cx, f.cy, rr, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    });

    if (player.shield > 0) {
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.2 * Math.sin(Date.now() / 150);
        ctx.strokeStyle = '#60a5fa'; ctx.fillStyle = '#3b82f6'; ctx.lineWidth = 3;
        ctx.shadowColor = '#60a5fa'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(player.x, player.y, player.radius + 9, 0, Math.PI * 2);
        ctx.globalAlpha *= 0.4; ctx.fill(); ctx.globalAlpha = 0.8; ctx.stroke();
        ctx.restore();
    }

    // Draw Skill FX (sét, laser)
    skillFx.forEach(f => {
        const al = f.life / f.maxLife;
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.shadowColor = f.color; ctx.shadowBlur = 18;
        if (f.t === 'bolt') {
            ctx.globalAlpha = al * 0.35; ctx.fillStyle = f.color;
            ctx.beginPath(); ctx.arc(f.x, f.y, 22 + (1 - al) * 40, 0, Math.PI * 2); ctx.fill();
            [[f.color, 7], ['#ffffff', 2.5]].forEach(([c, w]) => {
                ctx.globalAlpha = al; ctx.strokeStyle = c; ctx.lineWidth = w;
                ctx.beginPath();
                f.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
                ctx.stroke();
            });
        } else if (f.t === 'chain') {
            [[f.color, 6], ['#ffffff', 2]].forEach(([c, w]) => {
                ctx.globalAlpha = al; ctx.strokeStyle = c; ctx.lineWidth = w;
                ctx.beginPath(); f.pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke();
            });
        } else if (f.t === 'ring') {
            const p = 1 - al, rr = f.r * (0.25 + 0.75 * (1 - Math.pow(1 - p, 3)));
            ctx.globalAlpha = al * 0.25; ctx.fillStyle = f.color;
            ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = al; ctx.strokeStyle = f.color; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, Math.PI * 2); ctx.stroke();
        } else {
            const L = f.len * Math.min(1, (f.maxLife - f.life) / 3);
            const ex = f.x + Math.cos(f.ang) * L, ey = f.y + Math.sin(f.ang) * L;
            ctx.globalAlpha = al * 0.12; ctx.fillStyle = f.color;
            ctx.beginPath(); ctx.moveTo(f.x, f.y);
            ctx.arc(f.x, f.y, L, f.ang - f.half, f.ang + f.half); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = al * 0.6; ctx.strokeStyle = f.color; ctx.lineWidth = 24 * al + 4;
            ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(ex, ey); ctx.stroke();
            ctx.globalAlpha = al; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8 * al + 1;
            ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(ex, ey); ctx.stroke();
        }
        ctx.restore();
    });

    // (mới) báo trước đường lao của kỹ năng Đâm
    if (player.thrust) {
        const th = player.thrust, T = CONFIG.activeSkills.thrust, len = T.dashSpeed * T.dashFrames;
        const ang = th.phase === 'dash' ? th.ang : player.facingAngle;
        const prog = th.phase === 'windup' ? 1 - th.t / Math.round(T.windupSec * 60) : 1;
        ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(ang);
        ctx.globalAlpha = th.phase === 'windup' ? 0.08 + 0.22 * prog : 0.4;
        ctx.fillStyle = '#f472b6'; ctx.fillRect(0, -T.hitWidth, len, T.hitWidth * 2);
        ctx.globalAlpha = 0.85; ctx.strokeStyle = '#f9a8d4'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
        ctx.strokeRect(0, -T.hitWidth, len, T.hitWidth * 2); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(0, 0, player.radius + 6 + prog * 10, 0, Math.PI * 2); ctx.globalAlpha = 0.5 + 0.4 * prog; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
    }
    // Draw Player
    ctx.save();
    ctx.translate(player.x, player.y);
    drawPlayerSprite(ctx, player.facingAngle, player.swingT, player.weapon);
    ctx.restore();
    if (player.stunT > 0) {
        const tt = Date.now() / 200;
        ctx.save(); ctx.fillStyle = '#fde047';
        for (let i = 0; i < 3; i++) {
            const ang = tt + i * 2.09;
            ctx.beginPath(); ctx.arc(player.x + Math.cos(ang) * 16, player.y - player.radius - 10 + Math.sin(ang) * 4, 3.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    // Draw Particles & Floating Texts
    particles.forEach(pt => {
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fillStyle = pt.color; ctx.globalAlpha = pt.life / pt.maxLife;
        ctx.fill(); ctx.globalAlpha = 1.0;
    });

    damageTexts.forEach(dt => {
        ctx.font = `black ${dt.size || 13}px Outfit, sans-serif`;
        ctx.fillStyle = dt.color;
        ctx.globalAlpha = dt.life / 35;
        ctx.fillText(dt.text, dt.x, dt.y);
        ctx.globalAlpha = 1.0;
    });

    ctx.restore();
}

function openPauseModal() {
    gameState = 'PAUSED';
    document.getElementById('saveQuitBtn').classList.toggle('hidden', gameMode !== 'tower');
    applyAdminVisibility();

    const skillsGrid = document.getElementById('inspectSkillsGrid');
    skillsGrid.innerHTML = '';
    Object.values(player.skills).forEach(sk => {
        if (sk.level > 0) {
            const isCyan = sk.color === 'cyan';
            const card = document.createElement('div');
            card.className = `p-2.5 rounded-xl border flex items-center gap-2.5 ${
                isCyan ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300' : 'bg-slate-900/80 border-slate-700 text-slate-200'
            }`;
            card.innerHTML = `
                <div class="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-sm">
                    <i class="fa-solid ${sk.icon}"></i>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="text-xs font-bold truncate">${sk.name}</div>
                    <div class="text-[10px] text-amber-400 font-extrabold">Cấp ${sk.level}</div>
                </div>
            `;
            skillsGrid.appendChild(card);
        }
    });

    const fusionContainer = document.getElementById('fusionRecipesContainer');
    fusionContainer.innerHTML = '';
    fusionRecipes.forEach(rec => {
        const sk1 = player.skills[rec.req1.id];
        const sk2 = player.skills[rec.req2.id];
        const isUnlocked = player.skills[rec.id].level > 0;

        const item = document.createElement('div');
        item.className = `p-3 rounded-2xl border ${
            isUnlocked ? 'bg-cyan-950/80 border-cyan-400' : 'bg-slate-900/60 border-slate-800'
        } flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs`;

        item.innerHTML = `
            <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-base">
                    <i class="fa-solid ${rec.icon}"></i>
                </div>
                <div>
                    <div class="font-black text-cyan-300">${rec.name}</div>
                    <div class="text-[10px] text-gray-400">${rec.desc}</div>
                </div>
            </div>
            <div class="flex items-center gap-2 text-[10px] font-bold">
                <span class="${sk1.level >= rec.req1.level ? 'text-emerald-400' : 'text-slate-500'}">${rec.req1.name} (Lv.${sk1.level}/${rec.req1.level})</span>
                <span class="text-slate-600">+</span>
                <span class="${sk2.level >= rec.req2.level ? 'text-emerald-400' : 'text-slate-500'}">${rec.req2.name} (Lv.${sk2.level}/${rec.req2.level})</span>
            </div>
        `;
        fusionContainer.appendChild(item);
    });

    document.getElementById('pauseModal').classList.remove('hidden');
}

document.getElementById('pauseBtn').addEventListener('click', () => { if (gameState === 'PLAYING') openPauseModal(); });
document.getElementById('resumeBtn').addEventListener('click', () => {
    document.getElementById('pauseModal').classList.add('hidden');
    gameState = 'PLAYING';
});

function triggerGameOver(win = false) {
    if (gameState === 'GAMEOVER' || gameState === 'REVIVE') return;
    if (!win && !gameOverForced && reviveAvailable()) { showRevivePrompt(); return; }
    gameState = 'GAMEOVER';
    const E = CONFIG.economy, gold = Math.floor(player.gold || 0);
    const earn = Math.floor(gold / (gameMode === 'tower' ? (win ? E.coinDivWin : E.coinDivLose) : E.coinDivSurvival));
    SAVE.coins = (SAVE.coins || 0) + earn; persist();
    document.getElementById('coinReward').innerText = `🪙 +${earn} xu (từ ${gold} vàng) • Tổng: ${SAVE.coins}`;
    if (gameMode === 'tower') {
        if (!modRun) SAVE.bestFloor = win ? TOWER_MAX : Math.max(SAVE.bestFloor || 0, towerFloor);
        if (win && !modRun) SAVE.adminUnlocked = true;
        SAVE.run = null; persist(); applyAdminVisibility();
    }
    document.getElementById('finalLevel').innerText = `LV ${player.level}`;
    document.getElementById('finalKills').innerText = killCount;
    const t = document.getElementById('gameOverTitle'), sub = document.getElementById('gameOverSub');
    if (win) {
        t.innerText = 'CHIẾN THẮNG!'; t.className = 'text-2xl sm:text-3xl font-black text-amber-400 tracking-tight mb-1';
        sub.innerText = `Bạn đã chinh phục toàn bộ ${TOWER_MAX} tầng của Tòa Tháp!${modRun ? ' (chế độ Modify)' : ' 🔓 Đã mở khoá Admin Panel (trong menu Tạm dừng).'}`;
    } else {
        t.innerText = 'BẠN ĐÃ HY SINH!'; t.className = 'text-2xl sm:text-3xl font-black text-red-500 tracking-tight mb-1';
        sub.innerText = gameMode === 'tower' ? `Bạn gục ngã ở tầng ${towerFloor}/${TOWER_MAX}...` : 'Đấu trường đã nuốt chửng linh hồn bạn...';
    }
    document.getElementById('gameOverOverlay').classList.remove('hidden');
}

// ===== Tower logic =====
function onLevelUp() {
    player.mana = player.maxMana;
    if (gameMode === 'tower' && !MOD.skillPoints) {
        playSound('levelup');
    } else if (gameMode === 'tower') {
        player.skillPoints += CONFIG.stats.pointsPerLevel;
        playSound('levelup');
        createFloatingText(player.x, player.y - 30, `+${CONFIG.stats.pointsPerLevel} ĐIỂM KỸ NĂNG`, '#facc15', 16);
        updateStatsBtn();
    } else {
        triggerLevelUp();
    }
}

function showBanner(title, sub) {
    document.getElementById('floorBannerTitle').innerText = title;
    document.getElementById('floorBannerSub').innerHTML = sub;
    document.getElementById('floorBanner').classList.remove('hidden');
}

function startFloor(n, eventId) {
    towerFloor = n;
    floorEvent = eventId || null; statues = []; portals = []; merchant = null; altar = null; pendingStatue = null; floorCleared = false;
    if (n > buffTickFloor) { buffTickFloor = n; tickBuffs(); }
    buildArena(n);
    player.x = 0; player.y = 0; player.stunT = 0;
    enemies = []; projectiles = []; bossProjectiles = []; xpGems = []; goldDrops = []; hazards = []; playerStrikes = [];
    floorActive = false; respawnQueue = []; iceZones = []; fireTrails = [];
    introTimer = Math.round(CONFIG.tower.introSec * 60);
    const lines = [], isBoss = isBossFloor(n);
    floorAffixes = eventId ? [] : rollAffixes(n);     // hiệu ứng đặc biệt RANDOM
    if (eventId) {
        floorColor = '#e879f9';
        lines.push(`<span style="color:#e879f9">${EVENTS[eventId].icon} SỰ KIỆN: ${EVENTS[eventId].name}</span><br><span class="text-fuchsia-200 text-xs">${EVENTS[eventId].desc}</span>`);
    } else if (isBoss) {
        const bi = bossInfo(n);
        floorColor = bi.color;
        lines.push(`<span style="color:${bi.color}">⚠ ${bi.name}</span><br><span class="text-red-300 text-xs">${bi.desc}</span>`);
    } else {
        floorColor = floorAffixes.length ? AFFIX[floorAffixes[0]].color : '#38bdf8';
        floorAffixes.forEach(k => lines.push(`<span style="color:${AFFIX[k].color}">${AFFIX[k].name}: ${AFFIX[k].desc}</span>`));
    }
    if (MOD.reviveEnabled && MOD.checkpoint && n >= MOD.checkpointFloor && !runState.checkpointReached) {
        runState.checkpointReached = true;
        lines.push(`<span style="color:#fbbf24">✦ ĐIỂM HỒI SINH kích hoạt (còn ${runState.revivesLeft} lần)</span>`);
    }
    showBanner(`TẦNG ${n}`, lines.join('<br>') || 'Chuẩn bị chiến đấu!');
    playSound('boss');
    saveRun(n);   // tự lưu mỗi đầu tầng
}

function spawnFloor() {
    if (floorEvent) { spawnEventObjects(); return; }      // tầng sự kiện: không có quái
    const f = towerFloor, isBoss = isBossFloor(f);
    const types = [];
    if (MOD.enemies.slime !== false) types.push('slime');
    Object.keys(CONFIG.tower.unlockFloor).forEach(t => { if (f >= CONFIG.tower.unlockFloor[t] && MOD.enemies[t] !== false) types.push(t); });
    let n = CONFIG.tower.firstFloorMonsters + Math.round((f - 1) * CONFIG.tower.monstersPerFloor);
    if (isBoss) n = Math.round(n * CONFIG.tower.bossFloorMonsterRatio);
    n = Math.min(n, CONFIG.tower.maxMonsters);
    if (!types.length) n = 0;
    const affix = isBoss ? null : floorAffixes;
    for (let i = 0; i < n; i++) {
        const sp = spawnPoint(30);
        const type = types[Math.floor(Math.random() * types.length)];
        enemies.push(new Enemy(sp.x, sp.y, type, affix));
    }
    if (isBoss) {
        const bsp = hitsObs(0, -ARENA_R * 0.6, 70) ? spawnPoint(60) : { x: 0, y: -ARENA_R * 0.6 };
        const boss = new Enemy(bsp.x, bsp.y, 'boss');
        enemies.push(boss);
        activeBoss = boss;
        screenShakeTime = 15;
        document.getElementById('bossHpContainer').classList.remove('hidden');
        document.getElementById('bossName').innerText = boss.name;
    }
    floorActive = true;
}

function onFloorClear() {
    floorActive = false;
    xpGems.forEach(g => { player.xp += g.value * player.xpMultiplier; });
    xpGems = [];
    const goldGain = goldDrops.reduce((a, g) => a + g.value, 0);
    player.gold += goldGain; goldDrops = [];
    if (goldGain > 0) createFloatingText(player.x, player.y - 50, `+${goldGain} vàng`, '#fbbf24', 15);
    while (player.xp >= player.nextXp) {
        player.xp -= player.nextXp;
        player.level++;
        player.nextXp = Math.floor(player.nextXp * CONFIG.player.xpGrowth);
        onLevelUp();
    }
    bossProjectiles = []; projectiles = []; hazards = []; playerStrikes = [];
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * CONFIG.tower.healOnClear);
    player.mana = player.maxMana;
    if (towerFloor >= TOWER_MAX) { triggerGameOver(true); return; }   // tầng cuối: thắng ngay, không tượng/shop
    floorCleared = true;
    spawnClearObjects();                                              // tượng thẻ (+ thương nhân ở tầng có shop)
}

function afterCardResolved() {
    if (!pendingStatue) return;
    const st = pendingStatue; pendingStatue = null; st.used = true;
    statues = statues.filter(x => !x.used);
    if (statues.length) towerToast('🗿 Còn một tượng thẻ nữa!', 2500);
    else if (!(altar && !altar.used)) openPortals();
}



// ===== SKIN UI =====
let skinTab = 'color', skinPreviewWeapon = 'sword', skinRAF = 0, tryOn = { acc: [], ws: {} }, skinSpin = true, skinFace = 0;
function openSkin() {
    document.getElementById('skinModal').classList.remove('hidden');
    renderSkin();
    cancelAnimationFrame(skinRAF);
    const loop = () => { drawSkinPreview(); skinRAF = requestAnimationFrame(loop); };
    loop();
}
function closeSkin() { document.getElementById('skinModal').classList.add('hidden'); cancelAnimationFrame(skinRAF); tryOn = { acc: [], ws: {} }; refreshMenu(); }
function mergedSkin() {
    return {
        color: SAVE.skin.color,
        accessories: SAVE.skin.accessories.concat(tryOn.acc.filter(x => !SAVE.skin.accessories.includes(x))),
        weaponSkins: Object.assign({}, SAVE.skin.weaponSkins, tryOn.ws)
    };
}
function drawSkinPreview() {
    const cv = document.getElementById('skinPreview'), c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    if (skinSpin) skinFace += 0.025;
    c.save(); c.translate(cv.width / 2 - 4, cv.height / 2 + 4); c.scale(2, 2);
    const sw = (Math.sin(Date.now() / 330) + 1) / 2 * 9;
    viewSkin = mergedSkin();
    try { drawPlayerSprite(c, skinFace, sw, skinPreviewWeapon); } finally { viewSkin = null; }
    c.restore();
    document.getElementById('skinPreviewLabel').innerText = WEAPONS[skinPreviewWeapon].name;
}
function skinMsg(t) { const el = document.getElementById('skinMsg'); el.innerText = t; setTimeout(() => { el.innerText = ''; }, 1800); }
function buyItem(kind, it) {
    if (isOwned(kind, it)) return true;
    if ((SAVE.coins || 0) < it.price) { skinMsg('Không đủ xu!'); return false; }
    SAVE.coins -= it.price; SAVE.owned.push(kind + ':' + it.id); persist(); skinMsg('Đã mua ' + it.name + '!');
    return true;
}
function renderSkin() {
    document.getElementById('skinCoins').innerText = SAVE.coins || 0;
    document.querySelectorAll('#skinTabs .skin-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === skinTab));
    const box = document.getElementById('skinContent'); box.innerHTML = '';
    const chip = (label, on, fn) => { const b = document.createElement('button'); b.className = 'chip' + (on ? ' on' : ''); b.innerText = label; b.onclick = fn; return b; };
    if (skinTab === 'color') {
        const wrap = document.createElement('div'); wrap.className = 'flex flex-wrap gap-2';
        (ASSETS.skinColors || []).forEach(col => {
            const b = document.createElement('button');
            b.className = 'swatch' + (SAVE.skin.color.toLowerCase() === col.toLowerCase() ? ' on' : '');
            b.style.background = col;
            b.onclick = () => { SAVE.skin.color = col; persist(); renderSkin(); };
            wrap.appendChild(b);
        });
        box.appendChild(wrap);
        const row = document.createElement('div'); row.className = 'skin-row';
        row.innerHTML = '<span class="text-xs font-bold text-gray-300 flex-1">Màu tự chọn</span>';
        const inp = document.createElement('input'); inp.type = 'color'; inp.value = SAVE.skin.color;
        inp.style.cssText = 'width:44px;height:30px;background:none;border:none';
        inp.oninput = () => { SAVE.skin.color = inp.value; persist(); };
        inp.onchange = () => renderSkin();
        row.appendChild(inp); box.appendChild(row);
    } else if (skinTab === 'acc') {
        const list = ASSETS.accessories || [];
        if (!list.length) box.innerHTML = '<div class="text-xs text-gray-400">Chưa có phụ kiện. Thêm vào assets/assets.json.</div>';
        list.forEach(a => {
            const owned = isOwned('acc', a), eq = SAVE.skin.accessories.includes(a.id), tr = tryOn.acc.includes(a.id);
            const row = document.createElement('div'); row.className = 'skin-row' + (eq || tr ? ' on' : '');
            row.innerHTML = `<img src="${a.src}" style="width:40px;height:34px;object-fit:contain" alt=""><div class="flex-1" style="min-width:0"><div class="text-sm font-bold text-white">${a.name}</div>${owned ? '' : `<div class="text-[11px] text-amber-300">🪙 ${a.price}</div>`}</div>`;
            if (owned) {
                row.appendChild(chip(eq ? 'Đang đeo' : 'Đeo', eq, () => {
                    const i = SAVE.skin.accessories.indexOf(a.id);
                    if (i >= 0) SAVE.skin.accessories.splice(i, 1); else SAVE.skin.accessories.push(a.id);
                    persist(); renderSkin();
                }));
            } else {
                row.appendChild(chip(tr ? 'Bỏ thử' : 'Thử', tr, () => { const i = tryOn.acc.indexOf(a.id); if (i >= 0) tryOn.acc.splice(i, 1); else tryOn.acc.push(a.id); renderSkin(); }));
                row.appendChild(chip('Mua', true, () => {
                    if (buyItem('acc', a)) { tryOn.acc = tryOn.acc.filter(x => x !== a.id); SAVE.skin.accessories.push(a.id); persist(); }
                    renderSkin();
                }));
            }
            box.appendChild(row);
        });
    } else {
        Object.keys(WEAPONS).forEach(id => {
            const row = document.createElement('div'); row.className = 'skin-row' + (skinPreviewWeapon === id ? ' on' : '');
            row.style.flexWrap = 'wrap';
            const head = document.createElement('button'); head.className = 'flex items-center gap-2';
            head.innerHTML = `<img src="${weaponIconURL(id)}" style="width:34px;height:34px" alt=""><span class="text-sm font-bold text-white">${WEAPONS[id].name}</span>`;
            head.onclick = () => { skinPreviewWeapon = id; renderSkin(); };
            row.appendChild(head);
            const chips = document.createElement('div'); chips.className = 'flex gap-1.5 flex-wrap ml-auto';
            chips.appendChild(chip('Mặc định', !SAVE.skin.weaponSkins[id] && !tryOn.ws[id], () => {
                delete SAVE.skin.weaponSkins[id]; delete tryOn.ws[id]; persist(); delete _wIconCache[id]; skinPreviewWeapon = id; updateWeaponUI(); renderSkin();
            }));
            (ASSETS.weaponSkins || []).filter(x => x.weapon === id).forEach(x => {
                const owned = isOwned('ws', x);
                if (owned) {
                    chips.appendChild(chip(x.name, SAVE.skin.weaponSkins[id] === x.id, () => {
                        SAVE.skin.weaponSkins[id] = x.id; delete tryOn.ws[id]; persist(); delete _wIconCache[id]; skinPreviewWeapon = id; updateWeaponUI(); renderSkin();
                    }));
                } else {
                    chips.appendChild(chip(`${x.name} 🪙${x.price}`, tryOn.ws[id] === x.id, () => { tryOn.ws[id] = x.id; skinPreviewWeapon = id; renderSkin(); }));
                    if (tryOn.ws[id] === x.id) chips.appendChild(chip('Mua', true, () => {
                        if (buyItem('ws', x)) { SAVE.skin.weaponSkins[id] = x.id; delete tryOn.ws[id]; persist(); delete _wIconCache[id]; updateWeaponUI(); }
                        renderSkin();
                    }));
                }
            });
            row.appendChild(chips); box.appendChild(row);
        });
    }
}
document.querySelectorAll('.open-skin').forEach(b => b.addEventListener('click', openSkin));
document.getElementById('skinCloseBtn').addEventListener('click', closeSkin);
document.getElementById('skinPreview').addEventListener('click', () => { skinSpin = !skinSpin; });
document.querySelectorAll('#skinTabs .skin-tab').forEach(b => b.addEventListener('click', () => { skinTab = b.dataset.tab; renderSkin(); }));

// ===== LƯU / TIẾP TỤC THÁP =====
const RUN_FIELDS = ['level', 'xp', 'nextXp', 'hp', 'maxHp', 'mana', 'maxMana', 'manaRegen', 'speed', 'regen', 'magnetRadius', 'xpMultiplier', 'defense', 'skillPoints', 'skillPower', 'statAtk', 'gold', 'weapon'];
function saveRun(floor) {
    if (gameMode !== 'tower') return;
    const o = { floor, kills: killCount, fields: {}, statLv: Object.assign({}, player.statLv), skills: {}, activeSlots: player.activeSlots.slice(), mod: MOD, modRun, revives: runState.revivesLeft, cp: runState.checkpointReached, buffs: (player.buffs || []).map(b => Object.assign({}, b)) };
    RUN_FIELDS.forEach(k => { o.fields[k] = player[k]; });
    Object.keys(player.skills).forEach(k => { if (player.skills[k].level > 0) o.skills[k] = player.skills[k].level; });
    SAVE.run = o; if (!modRun) SAVE.bestFloor = Math.max(SAVE.bestFloor || 0, floor);
    persist();
}
function refreshMenu() {
    const r = SAVE.run, btn = document.getElementById('continueTowerBtn');
    btn.classList.toggle('hidden', !r);
    if (r) document.getElementById('continueLabel').innerText = `TIẾP TỤC THÁP (TẦNG ${r.floor})`;
    document.getElementById('bestFloorTxt').innerText = `🪙 ${SAVE.coins || 0} xu` + (SAVE.bestFloor ? ` • 🏆 Tầng cao nhất: ${SAVE.bestFloor}/${CONFIG.tower.maxFloor}` : '');
}
function applyAdminVisibility() { document.getElementById('adminBtn').style.display = SAVE.adminUnlocked ? '' : 'none'; }
function continueTower() {
    const r = SAVE.run; if (!r) return;
    pendingMod = r.mod ? normalizeMod(r.mod) : null; modRun = !!r.modRun;
    resetGame('tower');
    if (r.revives != null) runState.revivesLeft = r.revives;
    runState.checkpointReached = !!r.cp;
    player.buffs = r.buffs || []; buffTickFloor = r.floor; refreshBuffHud();
    Object.assign(player, r.fields);
    player.statLv = Object.assign({ hp: 0, def: 0, atk: 0, skill: 0, mana: 0 }, r.statLv);
    Object.keys(player.skills).forEach(k => { player.skills[k].level = r.skills[k] || 0; });
    player.activeSlots = r.activeSlots.slice();
    player.hp = Math.max(player.hp, player.maxHp * 0.5);
    killCount = r.kills || 0;
    updateWeaponUI(); updateActiveSkillsBar(); updateActiveButtonsUI(); updateStatsBtn();
    startFloor(r.floor);
}
document.getElementById('continueTowerBtn').addEventListener('click', continueTower);
document.getElementById('saveQuitBtn').addEventListener('click', () => {
    saveRun(towerFloor);
    ['pauseModal', 'shopModal', 'statsModal', 'floorBanner', 'bossHpContainer'].forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('startOverlay').classList.remove('hidden');
    gameState = 'START';
    refreshMenu();
});

// ===== CÀI ĐẶT (UI) =====
function refreshSettingsUI() {
    document.getElementById('toggleLowEnd').classList.toggle('on', !!settings.lowEnd);
    document.getElementById('toggleNoShake').classList.toggle('on', !!settings.noShake);
}
document.querySelectorAll('.open-settings').forEach(b => b.addEventListener('click', () => {
    refreshSettingsUI();
    document.getElementById('settingsModal').classList.remove('hidden');
}));
document.getElementById('settingsCloseBtn').addEventListener('click', () => document.getElementById('settingsModal').classList.add('hidden'));
document.getElementById('toggleLowEnd').addEventListener('click', () => { settings.lowEnd = !settings.lowEnd; saveSettings(); applySettings(); refreshSettingsUI(); });
document.getElementById('toggleNoShake').addEventListener('click', () => { settings.noShake = !settings.noShake; saveSettings(); refreshSettingsUI(); });
refreshSettingsUI();

// ===== ADMIN PANEL =====
function recalcPassives() {
    const L = k => player.skills[k].level;
    player.speed = CONFIG.player.speed * Math.pow(CONFIG.passives.moveSpeedMult, L('move_speed'));
    player.maxHp = CONFIG.player.maxHp + CONFIG.passives.maxHpPerLevel * L('max_hp') + CONFIG.stats.hp * player.statLv.hp;
    player.hp = Math.min(player.hp, player.maxHp);
    player.magnetRadius = CONFIG.player.magnetRadius + CONFIG.passives.magnetPerLevel * L('magnet');
    player.xpMultiplier = CONFIG.player.xpMultiplier + CONFIG.passives.xpPerLevel * L('more_xp');
    player.regen = CONFIG.player.regen + CONFIG.passives.regenPerLevel * L('regen');
}
function refreshAfterAdmin() {
    updateActiveButtonsUI(); updateActiveSkillsBar(); updateWeaponUI(); updateStatsBtn(); renderAdmin();
}
function adminSetLevel(id, lv) {
    const sk = player.skills[id];
    sk.level = Math.max(0, Math.min(sk.maxLevel, lv));
    if (sk.type === 'active') {
        const idx = player.activeSlots.indexOf(id);
        if (sk.level === 0 && idx !== -1) player.activeSlots[idx] = null;
        if (sk.level > 0 && idx === -1) {
            let e = player.activeSlots.indexOf(null);
            if (e === -1) { e = 1; const old = player.activeSlots[e]; if (old) player.skills[old].level = 0; }
            player.activeSlots[e] = id; player.activeCdTimers[e] = 0;
        }
    }
    recalcPassives(); refreshAfterAdmin();
}
function adminEquip(id, slot) {
    const sk = player.skills[id];
    if (sk.level === 0) sk.level = 1;
    const cur = player.activeSlots.indexOf(id), displaced = player.activeSlots[slot];
    if (cur !== -1) player.activeSlots[cur] = displaced;
    else if (displaced) player.skills[displaced].level = 0;
    player.activeSlots[slot] = id;
    player.activeCdTimers[slot] = 0;
    refreshAfterAdmin();
}
function renderAdmin() {
    const body = document.getElementById('adminBody');
    body.innerHTML = '';
    const sec = t => { const h = document.createElement('div'); h.className = 'text-[11px] font-black uppercase tracking-wider text-amber-400 mt-1'; h.innerText = t; body.appendChild(h); };
    const btn = (label, on, fn, cls = '') => {
        const b = document.createElement('button');
        b.innerHTML = label;
        b.className = `px-2.5 py-1.5 rounded-lg text-[11px] font-black border ${on ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-200 border-slate-600'} ${cls}`;
        b.addEventListener('click', fn);
        return b;
    };
    const row = () => { const d = document.createElement('div'); d.className = 'flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900/80 border border-slate-700'; return d; };
    const lvCtl = (id) => {
        const sk = player.skills[id], w = document.createElement('div');
        w.className = 'flex items-center gap-1.5';
        w.appendChild(btn('−', false, () => adminSetLevel(id, sk.level - 1)));
        const span = document.createElement('span');
        span.className = 'text-xs font-black text-white w-10 text-center'; span.innerText = `${sk.level}/${sk.maxLevel}`;
        w.appendChild(span);
        w.appendChild(btn('+', false, () => adminSetLevel(id, sk.level + 1)));
        return w;
    };

    sec('Vũ khí');
    const wr = document.createElement('div'); wr.className = 'flex flex-wrap gap-1.5';
    Object.keys(WEAPONS).forEach(k => wr.appendChild(btn(`<img src="${weaponIconURL(k)}" style="width:20px;height:20px;display:inline-block;vertical-align:middle"> ${WEAPONS[k].name}`, player.weapon === k, () => {
        player.weapon = k; player.comboStep = 0; player.comboTimer = 0; refreshAfterAdmin();
    })));
    body.appendChild(wr);

    sec('Kỹ năng chủ động (Ô1 / Ô2)');
    ['dagger', 'lightning', 'laser', 'nova', 'meteor', 'shield', 'thrust'].forEach(id => {
        const sk = player.skills[id], r = row();
        const nm = document.createElement('div'); nm.className = 'text-xs font-bold text-white min-w-0 truncate'; nm.innerHTML = `<i class="fa-solid ${sk.icon} text-amber-400"></i> ${sk.name}`;
        r.appendChild(nm);
        const c = document.createElement('div'); c.className = 'flex items-center gap-1.5 flex-none';
        c.appendChild(lvCtl(id));
        [0, 1].forEach(slot => c.appendChild(btn(`Ô${slot + 1}`, player.activeSlots[slot] === id, () => adminEquip(id, slot))));
        r.appendChild(c); body.appendChild(r);
    });

    sec('Kỹ năng nội tại');
    Object.values(player.skills).filter(k => k.type === 'passive').forEach(sk => {
        const r = row();
        const nm = document.createElement('div'); nm.className = 'text-xs font-bold text-white min-w-0 truncate'; nm.innerHTML = `<i class="fa-solid ${sk.icon} text-slate-300"></i> ${sk.name}`;
        r.appendChild(nm); r.appendChild(lvCtl(sk.id)); body.appendChild(r);
    });

    sec('Thần Thoại (Cyan)');
    Object.values(player.skills).filter(k => k.type === 'fusion').forEach(sk => {
        const r = row();
        const nm = document.createElement('div'); nm.className = 'text-xs font-bold text-cyan-300 min-w-0 truncate'; nm.innerHTML = `<i class="fa-solid ${sk.icon}"></i> ${sk.name}`;
        r.appendChild(nm);
        r.appendChild(btn(sk.level > 0 ? 'ĐANG BẬT' : 'BẬT', sk.level > 0, () => adminSetLevel(sk.id, sk.level > 0 ? 0 : 1)));
        body.appendChild(r);
    });

    sec('Tiện ích');
    const u = document.createElement('div'); u.className = 'flex flex-wrap gap-1.5';
    u.appendChild(btn('+1000 💰', false, () => { player.gold += 1000; refreshAfterAdmin(); }));
    u.appendChild(btn('+1000 xu skin', false, () => { SAVE.coins += 1000; persist(); refreshAfterAdmin(); }));
    u.appendChild(btn('+10 điểm KN', false, () => { player.skillPoints += 10; refreshAfterAdmin(); }));
    u.appendChild(btn('Hồi đầy HP/Mana', false, () => { player.hp = player.maxHp; player.mana = player.maxMana; refreshAfterAdmin(); }));
    u.appendChild(btn('Max mọi nội tại', false, () => {
        Object.values(player.skills).filter(k => k.type === 'passive').forEach(k => k.level = k.maxLevel);
        recalcPassives(); refreshAfterAdmin();
    }));
    body.appendChild(u);
}
document.getElementById('adminBtn').addEventListener('click', () => {
    renderAdmin();
    document.getElementById('adminModal').classList.remove('hidden');
});
document.getElementById('adminCloseBtn').addEventListener('click', () => {
    document.getElementById('adminModal').classList.add('hidden');
    openPauseModal();
});

// ===== CỬA HÀNG =====
let shopTimeLeft = 0, pendingVictory = false, lastFrameTs = 0;
const shopItems = [
    { kind: 'weapon', weapon: 'sword',  price: 250, desc: 'Đâm thẳng → chém cung → đâm rộng. Tầm xa, sát thương cao.' },
    { kind: 'weapon', weapon: 'hammer', price: 300, desc: 'Đập vùng tròn nhỏ → chém cung → xoay vòng quanh người.' },
    { kind: 'weapon', weapon: 'dual',   price: 350, desc: 'Chém cung → chém chữ X → chém trước & sau. Đánh nhanh.' },
    { kind: 'weapon', weapon: 'bow',    price: 250, desc: 'Bắn rất xa, mũi tên xuyên mục tiêu, sát thương cao, có vệt sáng.' },
    { kind: 'weapon', weapon: 'spear',  price: 300, desc: 'Đâm xa → quét cung dài → đâm 3 hướng.' },
    { kind: 'weapon', weapon: 'axe',    price: 320, desc: 'Chém cung → bổ vùng tròn → quét cung gần 270°.' },
    { kind: 'weapon', weapon: 'staff',  price: 350, desc: 'Cầu phép → 3 cầu phép → nổ phép vùng lớn lên mục tiêu.' },
    { kind: 'hp', name: 'Thuốc Hồi Máu', emoji: '🧪', price: 60, desc: 'Hồi 60% máu tối đa.' },
    { kind: 'mp', name: 'Thuốc Hồi Mana', emoji: '💧', price: 60, desc: 'Hồi đầy mana.' }
];

shopItems.forEach(it => {
    if (it.kind === 'weapon') it.price = CONFIG.shop.prices[it.weapon];
    else if (it.kind === 'hp') { it.price = CONFIG.shop.hpPotion.price; it.desc = `Hồi ${Math.round(CONFIG.shop.hpPotion.heal * 100)}% máu tối đa.`; }
    else if (it.kind === 'mp') it.price = CONFIG.shop.mpPotion.price;
});

function openShop() {
    gameState = 'SHOP';
    shopTimeLeft = CONFIG.tower.shopSeconds;
    renderShop();
    document.getElementById('shopModal').classList.remove('hidden');
}

function closeShop() {
    document.getElementById('shopModal').classList.add('hidden');
    merchant = null;                 // shop chỉ dùng 1 lần mỗi tầng
    gameState = 'PLAYING';
}

function renderShop() {
    document.getElementById('shopGold').innerText = player.gold;
    const box = document.getElementById('shopItems');
    box.innerHTML = '';
    shopItems.forEach(it => {
        const isW = it.kind === 'weapon';
        const w = isW ? WEAPONS[it.weapon] : null;
        const name = isW ? w.name : it.name, emoji = isW ? w.emoji : it.emoji;
        const owned = isW && player.weapon === it.weapon;
        const full = (it.kind === 'hp' && player.hp >= player.maxHp - 0.5) || (it.kind === 'mp' && player.mana >= player.maxMana - 0.5);
        const canBuy = !owned && !full && player.gold >= it.price;
        const el = document.createElement('div');
        el.className = 'p-2.5 rounded-2xl bg-slate-900/80 border flex flex-col gap-1';
        el.style.borderColor = isW ? w.color + '99' : '#334155';
        el.innerHTML = `<div class="flex items-center gap-2">${isW ? `<img src="${weaponIconURL(it.weapon)}" style="width:38px;height:38px" alt="">` : `<span class="text-2xl">${emoji}</span>`}
            <div class="min-w-0"><div class="text-xs font-black text-white">${name}</div>
            ${isW ? `<div class="text-[9px] text-gray-400">Sát thương ${w.dmg} • Hồi ${w.cd}s</div>` : ''}</div></div>
            <div class="text-[10px] text-slate-300 leading-snug flex-1">${it.desc}</div>`;
        const b = document.createElement('button');
        b.disabled = !canBuy;
        b.className = 'w-full py-1.5 rounded-xl font-black text-[11px] uppercase ' + (canBuy ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-500');
        b.innerText = owned ? 'ĐANG DÙNG' : (full ? 'ĐÃ ĐẦY' : `💰 ${it.price}`);
        b.addEventListener('click', () => {
            if (!canBuy) return;
            player.gold -= it.price;
            if (isW) { player.weapon = it.weapon; player.comboStep = 0; player.comboTimer = 0; updateWeaponUI(); }
            else if (it.kind === 'hp') player.hp = Math.min(player.maxHp, player.hp + player.maxHp * CONFIG.shop.hpPotion.heal);
            else player.mana = player.maxMana;
            playSound('gem');
            renderShop();
        });
        el.appendChild(b);
        box.appendChild(el);
    });
}
document.getElementById('shopLeaveBtn').addEventListener('click', closeShop);

// ===== Stats (điểm kỹ năng) =====
const statDefs = [
    { key: 'hp', name: 'Máu', icon: 'fa-heart', color: 'text-rose-400', desc: () => `+${CONFIG.stats.hp} HP tối đa (hiện ${player.maxHp})`, apply: () => { player.maxHp += CONFIG.stats.hp; player.hp += CONFIG.stats.hp; } },
    { key: 'def', name: 'Thủ', icon: 'fa-shield', color: 'text-slate-300', desc: () => `Giảm ~8% sát thương nhận (Thủ ${player.defense})`, apply: () => { player.defense += CONFIG.stats.def; } },
    { key: 'atk', name: 'Công', icon: 'fa-hand-fist', color: 'text-orange-400', desc: () => `+${Math.round(CONFIG.stats.atk * 100)}% sát thương mọi đòn (hiện +${Math.round(player.statAtk * CONFIG.stats.atk * 100)}%)`, apply: () => { player.statAtk += 1; } },
    { key: 'skill', name: 'Kỹ năng', icon: 'fa-wand-magic-sparkles', color: 'text-cyan-400', desc: () => `+${Math.round(CONFIG.stats.skill * 100)}% sát thương kỹ năng chủ động (x${player.skillPower.toFixed(1)})`, apply: () => { player.skillPower += CONFIG.stats.skill; } },
    { key: 'mana', name: 'Mana', icon: 'fa-droplet', color: 'text-sky-400', desc: () => `+${CONFIG.stats.mana} mana tối đa, +${CONFIG.stats.manaRegen} hồi/giây (${player.maxMana})`, apply: () => { player.maxMana += CONFIG.stats.mana; player.manaRegen += CONFIG.stats.manaRegen; } }
];
function updateStatsBtn() {
    document.getElementById('statsBadge').innerText = player.skillPoints;
    document.getElementById('statsBtn').classList.toggle('animate-pulse', player.skillPoints > 0);
}
function renderStats() {
    document.getElementById('statsPoints').innerText = player.skillPoints;
    const box = document.getElementById('statsRows');
    box.innerHTML = '';
    statDefs.forEach(d => {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-900/80 border border-slate-700';
        row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-slate-800 ${d.color} flex items-center justify-center"><i class="fa-solid ${d.icon}"></i></div>
            <div class="min-w-0"><div class="text-xs font-black text-white">${d.name} <span class="text-amber-400">Lv.${player.statLv[d.key]}</span></div>
            <div class="text-[10px] text-gray-400">${d.desc()}</div></div></div>`;
        const b = document.createElement('button');
        b.innerText = '+';
        b.disabled = player.skillPoints <= 0;
        b.className = 'w-9 h-9 rounded-xl font-black text-lg flex-none ' + (b.disabled ? 'bg-slate-800 text-slate-600' : 'bg-amber-500 text-slate-950');
        b.addEventListener('click', () => {
            if (player.skillPoints <= 0) return;
            player.skillPoints--; player.statLv[d.key]++; d.apply();
            updateStatsBtn(); renderStats();
        });
        row.appendChild(b);
        box.appendChild(row);
    });
}
document.getElementById('statsBtn').addEventListener('click', () => {
    if (gameState !== 'PLAYING') return;
    gameState = 'STATS';
    renderStats();
    document.getElementById('statsModal').classList.remove('hidden');
});
document.getElementById('statsCloseBtn').addEventListener('click', () => {
    document.getElementById('statsModal').classList.add('hidden');
    gameState = 'PLAYING';
});

function resetGame(mode) {
    if (typeof mode === 'string') gameMode = mode;
    if (gameMode === 'tower') { MOD = pendingMod || (modRun && lastModUsed) || DEFAULT_MOD(); lastModUsed = MOD; }
    else { MOD = DEFAULT_MOD(); modRun = false; }
    pendingMod = null;
    TOWER_MAX = gameMode === 'tower' ? MOD.floors : CONFIG.tower.maxFloor;
    runState = { revivesLeft: MOD.reviveUses, checkpointReached: false };
    respawnQueue = []; iceZones = []; fireTrails = [];
    statues = []; portals = []; merchant = null; altar = null; floorEvent = null; pendingStatue = null; floorCleared = false;
    player.buffs = []; buffTickFloor = 0; refreshBuffHud();
    player.springT = 0; player.blastUsed = false; player.iceCd = 0; player.orbitOn = true; player.auraOn = true;
    player.thrust = null; player.ccImmuneT = 0; player.orbT = null;
    player.x = gameMode === 'tower' ? 0 : canvas.width / 2;
    player.y = gameMode === 'tower' ? 0 : canvas.height / 2;
    player.hp = CONFIG.player.maxHp;
    player.maxHp = CONFIG.player.maxHp;
    player.level = 1;
    player.xp = 0;
    player.nextXp = CONFIG.player.firstLevelXp;
    player.speed = CONFIG.player.speed;
    player.regen = CONFIG.player.regen;
    player.magnetRadius = CONFIG.player.magnetRadius;
    player.xpMultiplier = CONFIG.player.xpMultiplier;
    player.lastBossSpawnLevel = 0; // Reset boss tracker

    player.activeSlots = ['dagger', null];
    player.activeCdTimers = [0, 0];

    Object.keys(player.skills).forEach(k => {
        player.skills[k].level = (k === 'dagger') ? 1 : 0;
    });

    enemies = []; projectiles = []; bossProjectiles = []; xpGems = []; particles = []; damageTexts = []; slashFx = []; skillFx = []; goldDrops = []; hazards = []; playerStrikes = []; resetFusionState(); player.shield = 0; player.shieldTimer = 0; player.stunT = 0; player.stunImmune = 0; player.swingT = 0; floorAffixes = []; floorColor = '#38bdf8';
    activeBoss = null; gameTime = 0; killCount = 0;

    document.getElementById('bossHpContainer').classList.add('hidden');
    document.getElementById('gameOverOverlay').classList.add('hidden');
    document.getElementById('startOverlay').classList.add('hidden');
    document.getElementById('pauseModal').classList.add('hidden');
    document.getElementById('swapSkillModal').classList.add('hidden');

    player.mana = CONFIG.player.mana; player.maxMana = CONFIG.player.mana; player.manaRegen = CONFIG.player.manaRegen;
    player.defense = 0; player.skillPoints = 0; player.skillPower = 1; player.statAtk = 0;
    player.statLv = { hp: 0, def: 0, atk: 0, skill: 0, mana: 0 };
    floorActive = false; pendingNextFloor = false; introTimer = 0; towerFloor = 1;
    arena = { shape: 'circle', obstacles: [], pattern: 'none' }; ARENA_R = CONFIG.tower.arenaRadius;
    pendingVictory = false; player.gold = 0;
    player.weapon = (k => k[Math.floor(Math.random() * k.length)])(Object.keys(WEAPONS));
    player.comboStep = 0; player.comboTimer = 0;
    document.getElementById('shopModal').classList.add('hidden');
    updateWeaponUI();
    document.getElementById('statsModal').classList.add('hidden');
    document.getElementById('floorBanner').classList.add('hidden');
    const isTower = gameMode === 'tower';
    document.getElementById('statsBtn').style.display = (isTower && MOD.skillPoints) ? 'flex' : 'none';
    document.getElementById('towerInfo').style.display = isTower ? 'block' : 'none';
    updateStatsBtn();

    updateActiveSkillsBar();
    updateActiveButtonsUI();
    gameState = 'PLAYING';
    if (isTower) startFloor(1);
}

function gameLoop(ts) {
    const dt = lastFrameTs ? Math.min(0.1, (ts - lastFrameTs) / 1000) : 0;
    lastFrameTs = ts;
    if (gameState === 'SHOP') {
        shopTimeLeft -= dt;
        document.getElementById('shopTimer').innerText = Math.max(0, Math.ceil(shopTimeLeft));
        if (shopTimeLeft <= 0) closeShop();
    }
    updateGame();
    render();
    requestAnimationFrame(gameLoop);
}

document.getElementById('startBtn').addEventListener('click', () => { modRun = false; resetGame('survival'); });
document.getElementById('startTowerBtn').addEventListener('click', () => { modRun = false; pendingMod = null; resetGame('tower'); });
(function () {   // nút MODIFY (tạo bằng JS) ngay dưới nút Leo Tháp
    const sl = document.getElementById('shopLeaveBtn'); if (sl) sl.innerText = 'Rời cửa hàng';
    const tb = document.getElementById('startTowerBtn');
    if (!tb || document.getElementById('modifyTowerBtn')) return;
    const b = document.createElement('button'); b.id = 'modifyTowerBtn'; b.className = tb.className;
    b.style.background = 'linear-gradient(to right,#c026d3,#7c3aed)';
    b.innerHTML = '<i class="fa-solid fa-sliders"></i> LEO THÁP (MODIFY)';
    b.addEventListener('click', openModifyModal);
    tb.insertAdjacentElement('afterend', b);
})();
document.getElementById('restartBtn').addEventListener('click', () => resetGame(gameMode));
document.getElementById('menuBtn').addEventListener('click', () => {
    document.getElementById('gameOverOverlay').classList.add('hidden');
    document.getElementById('startOverlay').classList.remove('hidden');
    gameState = 'START';
    refreshMenu();
});

window.onload = () => {
    applyAdminVisibility(); refreshMenu(); loadAssets();
    requestAnimationFrame(gameLoop);
};
    
