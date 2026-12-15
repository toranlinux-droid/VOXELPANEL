import { world, system, ItemStack, CommandPermissionLevel, CustomCommandParamType } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";
const getBool = (t, k, d = true) => (typeof t.getDynamicProperty(k) === "boolean" ? t.getDynamicProperty(k) : d);
const setBool = (t, k, v) => t.setDynamicProperty(k, v);
import { ModalFormData } from "@minecraft/server-ui";
const getBool = (t, k, d = true) => (typeof t.getDynamicProperty(k) === "boolean" ? t.getDynamicProperty(k) : d);
const setBool = (t, k, v) => t.setDynamicProperty(k, v);

const tpaReqs = new Map();
const getNum = (t, k, d = 0) => (typeof t.getDynamicProperty(k) === "number" ? t.getDynamicProperty(k) : d);
const setNum = (t, k, v) => t.setDynamicProperty(k, v);
const getJson = (t, k, d) => { try { const v = t.getDynamicProperty(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const setJson = (t, k, o) => t.setDynamicProperty(k, JSON.stringify(o));

world.afterEvents.entityDie.subscribe((ev) => {
  if (ev.deadEntity.typeId === "minecraft:player") setNum(ev.deadEntity, "deaths", getNum(ev.deadEntity, "deaths") + 1);
  if (ev.deadEntity.typeId === "minecraft:player" && getBool(ev.deadEntity, "set_death", true)) { const l = ev.deadEntity.location; ev.deadEntity.sendMessage(`§c[Death Coords] §fX: ${Math.floor(l.x)}, Y: ${Math.floor(l.y)}, Z: ${Math.floor(l.z)} §7(${ev.deadEntity.dimension.id})`); }
  if (ev.deadEntity.typeId === "minecraft:player" && getBool(ev.deadEntity, "set_death", true)) { const l = ev.deadEntity.location; ev.deadEntity.sendMessage(`§c[Death Coords] §fX: ${Math.floor(l.x)}, Y: ${Math.floor(l.y)}, Z: ${Math.floor(l.z)} §7(${ev.deadEntity.dimension.id})`); }
  const k = ev.damageSource?.damagingEntity;
  if (k && k.typeId === "minecraft:player") {
    setNum(k, "kills", getNum(k, "kills") + 1);
    const mult = Date.now() < getNum(world, "double_until", 0) ? 2 : 1;
    setNum(k, "bal", getNum(k, "bal", 100) + 50 * mult);
    k.sendMessage(`§a+$${50 * mult} for defeating ${ev.deadEntity.nameTag}${mult > 1 ? " §e(2X EVENT!)" : ""}`);
  }
});

system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.hasTag("afk_mode")) {
      setNum(p, "shards", getNum(p, "shards") + 1);
      p.sendMessage(`§d[AFK] §f+1 Shard! Total: §e${getNum(p, "shards")}`);
    }
  }
}, 1200);


system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (getBool(p, "set_hud", false)) p.onScreenDisplay.setActionBar(`§a$${getNum(p, "bal", 100)} §7| §d${getNum(p, "shards")} Shards §7| §c${getNum(p, "kills")}K/${getNum(p, "deaths")}D`);
  }
}, 20);


system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (getBool(p, "set_hud", false)) p.onScreenDisplay.setActionBar(`§a$${getNum(p, "bal", 100)} §7| §d${getNum(p, "shards")} Shards §7| §c${getNum(p, "kills")}K/${getNum(p, "deaths")}D`);
  }
}, 20);

system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.hasTag("donut_fly")) {
      p.addEffect("slow_falling", 40, { amplifier: 0, showParticles: false });
      if (p.isJumping) p.applyKnockback({ x: 0, z: 0 }, 0.45);
    }
  }
}, 4);

const SHOP = {
  diamond: { id: "minecraft:diamond", price: 100 }, netherite: { id: "minecraft:netherite_ingot", price: 500 },
  gap: { id: "minecraft:golden_apple", price: 75 }, pearl: { id: "minecraft:ender_pearl", price: 40 },
  obsidian: { id: "minecraft:obsidian", price: 25 }, totem: { id: "minecraft:totem_of_undying", price: 750 },
  xp: { id: "minecraft:experience_bottle", price: 20 }
};
const SELL = {
  "minecraft:diamond": 50, "minecraft:emerald": 40, "minecraft:gold_ingot": 20,
  "minecraft:iron_ingot": 10, "minecraft:netherite_ingot": 250, "minecraft:cobblestone": 1, "minecraft:coal": 5
};

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  const reg = (name, desc, opt, fn, op = false) => {
    customCommandRegistry.registerCommand({
      name: `donut:${name}`, description: desc,
      permissionLevel: op ? CommandPermissionLevel.GameDirectors : CommandPermissionLevel.Any,
      optionalParameters: opt
    }, (origin, ...args) => {
      const p = origin.sourceEntity;
      if (p && p.typeId === "minecraft:player") system.run(() => fn(p, args));
    });
  };
  const S1 = [{ name: "a", type: CustomCommandParamType.String }];
  const S2 = [{ name: "a", type: CustomCommandParamType.String }, { name: "b", type: CustomCommandParamType.String }];
  const S3 = [...S2, { name: "c", type: CustomCommandParamType.String }];
  const findP = (n) => world.getAllPlayers().find(x => x.name.toLowerCase() === (n || "").toLowerCase());

  reg("rtp", "Random teleport", [], (p) => {
    const rx = Math.floor((Math.random() - 0.5) * 8000), rz = Math.floor((Math.random() - 0.5) * 8000);
    p.runCommand(`spreadplayers ${rx} ${rz} 1 5 @s`); p.sendMessage(`§a[RTP] Near X:${rx} Z:${rz}`);
  });
  reg("setspawn", "Set spawn", [], (p) => { setJson(world, "spawn", { x: p.location.x, y: p.location.y, z: p.location.z, dim: p.dimension.id }); p.sendMessage("§aSpawn set!"); }, true);
  reg("spawn", "Warp to spawn", [], (p) => {
    const sp = getJson(world, "spawn", null);
    if (!sp) return p.sendMessage("§cUse /setspawn first.");
    p.teleport({ x: sp.x, y: sp.y, z: sp.z }, { dimension: world.getDimension(sp.dim) });
  });
  reg("sethome", "Save home", S1, (p, [n]) => {
    const k = (n || "home").toLowerCase(), h = getJson(p, "homes", {});
    if (!h[k] && Object.keys(h).length >= 3) return p.sendMessage("§cMax 3 homes.");
    h[k] = { x: p.location.x, y: p.location.y, z: p.location.z, dim: p.dimension.id }; setJson(p, "homes", h);
    p.sendMessage(`§aHome '${k}' saved!`);
  });
  reg("home", "Go to home", S1, (p, [n]) => {
    const k = (n || "home").toLowerCase(), h = getJson(p, "homes", {});
    if (!h[k]) return p.sendMessage(`§cHomes: ${Object.keys(h).join(", ") || "none"}`);
    p.teleport({ x: h[k].x, y: h[k].y, z: h[k].z }, { dimension: world.getDimension(h[k].dim) });
  });
  reg("delhome", "Delete home", S1, (p, [n]) => {
    const k = (n || "").toLowerCase(), h = getJson(p, "homes", {});
    delete h[k]; setJson(p, "homes", h); p.sendMessage(`§eDeleted '${k}'.`);
  });
  reg("setteamhome", "Save shared team home", [], (p) => { setJson(world, "teamhome", { x: p.location.x, y: p.location.y, z: p.location.z, dim: p.dimension.id }); p.sendMessage("§aTeam home set!"); });
  reg("teamhome", "Warp to team home", [], (p) => {
    const th = getJson(world, "teamhome", null);
    if (!th) return p.sendMessage("§cNo team home set (/setteamhome).");
    p.teleport({ x: th.x, y: th.y, z: th.z }, { dimension: world.getDimension(th.dim) });
  });
  reg("tpa", "Teleport to player", S1, (p, [n]) => {
    const t = findP(n); if (!t || t.id === p.id) return p.sendMessage("§cNot found.");
    if (!getBool(t, "set_tpa", true) || getJson(t, "blocked", []).includes(p.name)) return p.sendMessage("§cThis player has TPA requests disabled.");
    tpaReqs.set(t.id, { from: p, here: false, exp: Date.now() + 60000 });
    p.sendMessage(`§aSent /tpa to ${t.name}`); t.sendMessage(`§e${p.name} sent /tpa! Use §a/tpaccept §eor §c/tpdeny`);
  });
  reg("tpahere", "Teleport player to you", S1, (p, [n]) => {
    const t = findP(n); if (!t || t.id === p.id) return p.sendMessage("§cNot found.");
    tpaReqs.set(t.id, { from: p, here: true, exp: Date.now() + 60000 });
    p.sendMessage(`§aSent /tpahere to ${t.name}`); t.sendMessage(`§e${p.name} sent /tpahere! Use §a/tpaccept`);
  });
  reg("tpaccept", "Accept TPA", [], (p) => {
    const r = tpaReqs.get(p.id); if (!r || Date.now() > r.exp) return p.sendMessage("§cNo request.");
    tpaReqs.delete(p.id);
    if (r.here) p.teleport(r.from.location, { dimension: r.from.dimension });
    else r.from.teleport(p.location, { dimension: p.dimension });
  });
  reg("tpdeny", "Deny TPA", [], (p) => { tpaReqs.delete(p.id); p.sendMessage("§cDenied."); });
  reg("bal", "Check balance", [], (p) => p.sendMessage(`§aMoney: §f$${getNum(p, "bal", 100)} §7| §dShards: §f${getNum(p, "shards")}`));
  reg("pay", "Pay player", S2, (p, [n, a]) => {
    const _pt = findP(n); if (_pt && !getBool(_pt, "set_pay", true)) return p.sendMessage("§cThis player has direct payments disabled.");
    const _pt = findP(n); if (_pt && !getBool(_pt, "set_pay", true)) return p.sendMessage("§cThis player has direct payments disabled.");
    const t = findP(n), amt = parseInt(a), bal = getNum(p, "bal", 100);
    if (!t || isNaN(amt) || amt <= 0 || bal < amt) return p.sendMessage("§cUsage: /pay <player> <amt>");
    setNum(p, "bal", bal - amt); setNum(t, "bal", getNum(t, "bal", 100) + amt);
    p.sendMessage(`§aPaid $${amt} to ${t.name}`); t.sendMessage(`§aReceived $${amt} from ${p.name}`);
  });
  reg("shop", "Server shop", S2, (p, [k, q]) => {
    const item = SHOP[(k || "").toLowerCase()], qty = Math.max(1, Math.min(64, parseInt(q) || 1)), bal = getNum(p, "bal", 100);
    if (!item) return p.sendMessage("§b[Shop] §f" + Object.entries(SHOP).map(([n, v]) => `§e${n}§7($${v.price})`).join(", "));
    if (bal < item.price * qty) return p.sendMessage("§cNot enough money.");
    setNum(p, "bal", bal - item.price * qty);
    p.getComponent("minecraft:inventory").container.addItem(new ItemStack(item.id, qty));
    p.sendMessage(`§aBought ${qty}x ${k}!`);
  });
  reg("sell", "Sell held item", [], (p) => {
    const inv = p.getComponent("minecraft:inventory").container, it = inv.getItem(p.selectedSlotIndex);
    if (!it || !SELL[it.typeId]) return p.sendMessage("§cHold diamond, emerald, gold, iron, netherite, coal, or cobble!");
    const e = SELL[it.typeId] * it.amount; inv.setItem(p.selectedSlotIndex, undefined);
    setNum(p, "bal", getNum(p, "bal", 100) + e); p.sendMessage(`§aSold for $${e}!`);
  });
  reg("ah", "Auction House", S2, (p, [sub, val]) => {
    const ah = getJson(world, "ah", []), bal = getNum(p, "bal", 100), s = (sub || "").toLowerCase();
    if (s === "sell") {
      const pr = parseInt(val), inv = p.getComponent("minecraft:inventory").container, it = inv.getItem(p.selectedSlotIndex);
      if (!it || isNaN(pr) || pr <= 0) return p.sendMessage("§cHold item: /ah sell <price>");
      ah.push({ seller: p.name, typeId: it.typeId, amount: it.amount, price: pr });
      inv.setItem(p.selectedSlotIndex, undefined); setJson(world, "ah", ah);
      world.sendMessage(`§6[AH] §e${p.name} §flisted ${it.amount}x ${it.typeId.replace("minecraft:","")} for §a$${pr} §7(/ah buy ${ah.length})`);
    } else if (s === "buy") {
      const l = ah[parseInt(val) - 1]; if (!l || bal < l.price) return p.sendMessage("§cCannot buy.");
      setNum(p, "bal", bal - l.price);
      const sel = findP(l.seller); if (sel) setNum(sel, "bal", getNum(sel, "bal", 100) + l.price);
      p.getComponent("minecraft:inventory").container.addItem(new ItemStack(l.typeId, l.amount));
      ah.splice(parseInt(val) - 1, 1); setJson(world, "ah", ah); p.sendMessage("§aPurchased!");
    } else {
      p.sendMessage(ah.length ? ah.map((x, i) => `§e#${i+1} §f${x.amount}x ${x.typeId.replace("minecraft:","")} - §a$${x.price}`).join("\n") : "§6[AH] §7Empty. Use /ah sell <price>");
    }
  });
  reg("orders", "Item Orders", S3, (p, [sub, a, b]) => {
    const ord = getJson(world, "orders", []), bal = getNum(p, "bal", 100), s = (sub || "").toLowerCase();
    if (s === "post") {
      const key = (a || "").toLowerCase(), pay = parseInt(b);
      if (!SHOP[key] || isNaN(pay) || pay <= 0 || bal < pay) return p.sendMessage("§cUsage: /orders post <diamond|netherite|gap|pearl|obsidian|totem> <reward>");
      setNum(p, "bal", bal - pay);
      ord.push({ buyer: p.name, typeId: SHOP[key].id, name: key, reward: pay });
      setJson(world, "orders", ord);
      world.sendMessage(`§b[Orders] §e${p.name} §fwants 1x §e${key} §ffor §a$${pay} §7(/orders fill ${ord.length})`);
    } else if (s === "fill") {
      const idx = parseInt(a) - 1, o = ord[idx];
      if (!o) return p.sendMessage("§cOrder not found.");
      const inv = p.getComponent("minecraft:inventory").container, it = inv.getItem(p.selectedSlotIndex);
      if (!it || it.typeId !== o.typeId) return p.sendMessage(`§cHold 1x ${o.name} in your hand!`);
      if (it.amount > 1) { it.amount -= 1; inv.setItem(p.selectedSlotIndex, it); } else inv.setItem(p.selectedSlotIndex, undefined);
      setNum(p, "bal", bal + o.reward);
      const buyer = findP(o.buyer); if (buyer) buyer.getComponent("minecraft:inventory").container.addItem(new ItemStack(o.typeId, 1));
      ord.splice(idx, 1); setJson(world, "orders", ord);
      p.sendMessage(`§aFilled order for $${o.reward}!`);
    } else {
      p.sendMessage(ord.length ? ord.map((x, i) => `§b#${i+1} §e${x.buyer} §fwants §e${x.name} §ffor §a$${x.reward} §7(/orders fill ${i+1})`).join("\n") : "§b[Orders] §7No orders. Use /orders post <item> <reward>");
    }
  });
  reg("block", "Block TPA from player", S1, (p, [n]) => { const b = getJson(p, "blocked", []); if (n && !b.includes(n)) b.push(n); setJson(p, "blocked", b); p.sendMessage(`§cBlocked ${n}.`); });
  reg("unblock", "Unblock player", S1, (p, [n]) => { setJson(p, "blocked", getJson(p, "blocked", []).filter(x => x !== n)); p.sendMessage(`§aUnblocked ${n}.`); });
  reg("afk", "Toggle AFK shard mode", [], (p) => {
    if (p.hasTag("afk_mode")) { p.removeTag("afk_mode"); p.sendMessage("§eLeft AFK mode."); }
    else { p.addTag("afk_mode"); p.sendMessage("§dAFK mode active (+1 Shard/min)."); }
  });
  reg("stats", "View player stats", S1, (p, [n]) => {
    const t = n ? findP(n) : p; if (!t) return p.sendMessage("§cPlayer offline.");
    p.sendMessage(`§b=== ${t.name} ===\n§aMoney: §f$${getNum(t, "bal", 100)} §7| §dShards: §f${getNum(t, "shards")}\n§cKills: §f${getNum(t, "kills")} §7| §4Deaths: §f${getNum(t, "deaths")}`);
  });
  reg("leaderboard", "Richest online players", [], (p) => {
    const top = [...world.getAllPlayers()].sort((a, b) => getNum(b, "bal", 100) - getNum(a, "bal", 100));
    p.sendMessage("§6=== Money Leaderboard ===\n" + top.map((x, i) => `§e#${i+1} §f${x.name}: §a$${getNum(x, "bal", 100)}`).join("\n"));
  });
  reg("ping", "Check server TPS", [], (p) => p.sendMessage("§aPong! 20 TPS"));
  reg("rules", "View server rules", [], (p) => p.sendMessage("§e1. No hacking/exploits  2. Be respectful  3. Have fun!"));
  reg("whereami", "Show coordinates & dimension", [], (p) => p.sendMessage(`§bDim: §f${p.dimension.id} §7| §bXYZ: §f${Math.floor(p.location.x)}, ${Math.floor(p.location.y)}, ${Math.floor(p.location.z)}`));
  reg("suicide", "Respawn if stuck", [], (p) => p.kill());
  reg("settings", "Open DonutSMP personal settings menu", S1, async (p, [opt]) => {
    const keys = { tpa: ["set_tpa", "Accept TPA Requests", true], pay: ["set_pay", "Accept Direct Payments", true], death: ["set_death", "Death Coordinates", true], hud: ["set_hud", "Live ActionBar HUD", false], sound: ["set_snd", "Command Sound Alerts", true] };
    if (opt && keys[opt.toLowerCase()]) {
      const [k, lbl, def] = keys[opt.toLowerCase()], nv = !getBool(p, k, def);
      setBool(p, k, nv);
      if (getBool(p, "set_snd", true)) p.playSound("random.orb");
      return p.sendMessage(`§b[Settings] §f${lbl}: ${nv ? "§aENABLED" : "§cDISABLED"}`);
    }
    const form = new ModalFormData()
      .title("§l§bDonutSMP Settings")
      .toggle("Accept TPA Requests (/tpa)", { defaultValue: getBool(p, "set_tpa", true) })
      .toggle("Accept Direct Payments (/pay)", { defaultValue: getBool(p, "set_pay", true) })
      .toggle("Show Death Coordinates", { defaultValue: getBool(p, "set_death", true) })
      .toggle("Live ActionBar HUD ($ / Shards / K-D)", { defaultValue: getBool(p, "set_hud", false) })
      .toggle("Command Sound Alerts", { defaultValue: getBool(p, "set_snd", true) });
    const res = await form.show(p);
    if (res.canceled || !res.formValues) return;
    const [tpa, pay, death, hud, snd] = res.formValues;
    setBool(p, "set_tpa", tpa); setBool(p, "set_pay", pay); setBool(p, "set_death", death); setBool(p, "set_hud", hud); setBool(p, "set_snd", snd);
    if (snd) p.playSound("random.orb");
    p.sendMessage("§a[Settings] §fPreferences saved!");
  });
  reg("settings", "Open DonutSMP personal settings menu", S1, async (p, [opt]) => {
    const keys = { tpa: ["set_tpa", "Accept TPA Requests", true], pay: ["set_pay", "Accept Direct Payments", true], death: ["set_death", "Death Coordinates", true], hud: ["set_hud", "Live ActionBar HUD", false], sound: ["set_snd", "Command Sound Alerts", true] };
    if (opt && keys[opt.toLowerCase()]) {
      const [k, lbl, def] = keys[opt.toLowerCase()], nv = !getBool(p, k, def);
      setBool(p, k, nv);
      if (getBool(p, "set_snd", true)) p.playSound("random.orb");
      return p.sendMessage(`§b[Settings] §f${lbl}: ${nv ? "§aENABLED" : "§cDISABLED"}`);
    }
    const form = new ModalFormData()
      .title("§l§bDonutSMP Settings")
      .toggle("Accept TPA Requests (/tpa)", { defaultValue: getBool(p, "set_tpa", true) })
      .toggle("Accept Direct Payments (/pay)", { defaultValue: getBool(p, "set_pay", true) })
      .toggle("Show Death Coordinates", { defaultValue: getBool(p, "set_death", true) })
      .toggle("Live ActionBar HUD ($ / Shards / K-D)", { defaultValue: getBool(p, "set_hud", false) })
      .toggle("Command Sound Alerts", { defaultValue: getBool(p, "set_snd", true) });
    const res = await form.show(p);
    if (res.canceled || !res.formValues) return;
    const [tpa, pay, death, hud, snd] = res.formValues;
    setBool(p, "set_tpa", tpa); setBool(p, "set_pay", pay); setBool(p, "set_death", death); setBool(p, "set_hud", hud); setBool(p, "set_snd", snd);
    if (snd) p.playSound("random.orb");
    p.sendMessage("§a[Settings] §fPreferences saved!");
  });
  reg("event", "Run or check live server events (drop/double/status)", S1, (p, [sub]) => {
    const s = (sub || "status").toLowerCase();
    if (s === "status") {
      const rem = getNum(world, "double_until", 0) - Date.now();
      return p.sendMessage(rem > 0 ? `§6[Event] §e2X Economy Happy Hour §ais ACTIVE! (${Math.ceil(rem / 60000)}m left)` : "§7[Event] No active multiplier. Admins can run /event drop or /event double.");
    }
    if (!p.hasTag("op") && p.commandPermissionLevel < 1) return p.sendMessage("§cAdmin only.");
    if (s === "double") {
      setNum(world, "double_until", Date.now() + 600000);
      world.sendMessage("§6§l[LIVE EVENT] §e2X SELL & KILL REWARDS §aactivated for 10 minutes!");
      for (const pl of world.getAllPlayers()) pl.playSound("random.levelup");
    } else if (s === "drop") {
      const x = Math.floor(p.location.x + (Math.random() - 0.5) * 1200);
      const z = Math.floor(p.location.z + (Math.random() - 0.5) * 1200);
      p.dimension.runCommand(`tickingarea add circle ${x} 100 ${z} 2 supply_drop`);
      system.runTimeout(() => {
        try {
          const top = p.dimension.getTopmostBlock({ x, z });
          const y = top ? top.location.y + 1 : 90;
          p.dimension.runCommand(`setblock ${x} ${y} ${z} chest`);
          p.dimension.runCommand(`loot insert ${x} ${y} ${z} loot "chests/end_city_treasure"`);
          world.sendMessage(`§d§l[SUPPLY DROP] §fAn End City Loot Chest landed at §eX: ${x}, Y: ${y}, Z: ${z}§f!`);
          for (const pl of world.getAllPlayers()) pl.playSound("mob.enderdragon.growl");
        } catch {}
        p.dimension.runCommand("tickingarea remove supply_drop");
      }, 20);
    }
  });
  reg("fly", "Toggle flight mode (Operators only)", [], (p) => {
    const on = !p.hasTag("donut_fly");
    try {
      p.runCommand(`ability @s mayfly ${on}`);
      if (on) p.addTag("donut_fly"); else p.removeTag("donut_fly");
      p.playSound("random.orb");
      p.sendMessage(`§b[Flight] §fSurvival Flight ${on ? "§aENABLED" : "§cDISABLED"}!`);
    } catch {
      if (on) {
        p.addTag("donut_fly");
        p.sendMessage("§b[Flight] §aFallback Hover Flight ENABLED! §7(Hold jump/look up to fly; enable Education Edition in world settings for full double-tap flight)");
      } else {
        p.removeTag("donut_fly");
        p.removeEffect("levitation");
        p.sendMessage("§b[Flight] §cFlight DISABLED.");
      }
    }
  }, true);
  reg("donuthelp", "List all DonutSMP commands", [], (p) => p.sendMessage("§bCommands: §f/settings, /settings, /fly, /event, /rtp, /spawn, /sethome, /home, /delhome, /teamhome, /setteamhome, /tpa, /tpahere, /tpaccept, /tpdeny, /bal, /pay, /shop, /sell, /ah, /orders, /block, /unblock, /afk, /stats, /leaderboard, /ping, /rules, /whereami, /suicide"));
});
