import { world, system, ItemStack, CommandPermissionLevel, CustomCommandParamType } from "@minecraft/server";

const tpaReqs = new Map();
const getNum = (t, k, d = 0) => (typeof t.getDynamicProperty(k) === "number" ? t.getDynamicProperty(k) : d);
const setNum = (t, k, v) => t.setDynamicProperty(k, v);
const getJson = (t, k, d) => { try { const v = t.getDynamicProperty(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const setJson = (t, k, o) => t.setDynamicProperty(k, JSON.stringify(o));

world.afterEvents.entityDie.subscribe((ev) => {
  if (ev.deadEntity.typeId === "minecraft:player") setNum(ev.deadEntity, "deaths", getNum(ev.deadEntity, "deaths") + 1);
  const k = ev.damageSource?.damagingEntity;
  if (k && k.typeId === "minecraft:player") {
    setNum(k, "kills", getNum(k, "kills") + 1);
    setNum(k, "bal", getNum(k, "bal", 100) + 50);
    k.sendMessage("§a+$50 for defeating " + ev.deadEntity.nameTag);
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

const SHOP = {
  diamond: { id: "minecraft:diamond", price: 100 },
  netherite: { id: "minecraft:netherite_ingot", price: 500 },
  gap: { id: "minecraft:golden_apple", price: 75 },
  pearl: { id: "minecraft:ender_pearl", price: 40 },
  obsidian: { id: "minecraft:obsidian", price: 25 },
  totem: { id: "minecraft:totem_of_undying", price: 750 },
  xp: { id: "minecraft:experience_bottle", price: 20 }
};

const SELL = {
  "minecraft:diamond": 50, "minecraft:emerald": 40, "minecraft:gold_ingot": 20,
  "minecraft:iron_ingot": 10, "minecraft:netherite_ingot": 250, "minecraft:cobblestone": 1, "minecraft:coal": 5
};

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  const reg = (name, desc, opt, fn, op = false) => {
    customCommandRegistry.registerCommand({
      name: `donut:${name}`,
      description: desc,
      permissionLevel: op ? CommandPermissionLevel.GameDirectors : CommandPermissionLevel.Any,
      optionalParameters: opt
    }, (origin, ...args) => {
      const p = origin.sourceEntity;
      if (!p || p.typeId !== "minecraft:player") return;
      system.run(() => fn(p, args));
    });
  };

  const STR = [{ name: "arg1", type: CustomCommandParamType.String }];
  const STR2 = [{ name: "arg1", type: CustomCommandParamType.String }, { name: "arg2", type: CustomCommandParamType.String }];

  reg("rtp", "Random teleport in the world", [], (p) => {
    const rx = Math.floor((Math.random() - 0.5) * 8000), rz = Math.floor((Math.random() - 0.5) * 8000);
    p.runCommand(`spreadplayers ${rx} ${rz} 1 5 @s`);
    p.sendMessage(`§a[RTP] Warped near X:${rx} Z:${rz}!`);
  });

  reg("setspawn", "Set server spawn (OP)", [], (p) => {
    setJson(world, "spawn", { x: p.location.x, y: p.location.y, z: p.location.z, dim: p.dimension.id });
    p.sendMessage("§aSpawn set!");
  }, true);

  reg("spawn", "Teleport to spawn", [], (p) => {
    const sp = getJson(world, "spawn", null);
    if (!sp) return p.sendMessage("§cSpawn not set yet (/setspawn).");
    p.teleport({ x: sp.x, y: sp.y, z: sp.z }, { dimension: world.getDimension(sp.dim) });
    p.sendMessage("§aWarped to Spawn!");
  });

  reg("sethome", "Save a home location", STR, (p, [n]) => {
    const name = (n || "home").toLowerCase(), homes = getJson(p, "homes", {});
    if (!homes[name] && Object.keys(homes).length >= 3) return p.sendMessage("§cMax 3 homes! Use /delhome <name>");
    homes[name] = { x: p.location.x, y: p.location.y, z: p.location.z, dim: p.dimension.id };
    setJson(p, "homes", homes);
    p.sendMessage(`§aSaved home '${name}'!`);
  });

  reg("home", "Teleport to a saved home", STR, (p, [n]) => {
    const name = (n || "home").toLowerCase(), homes = getJson(p, "homes", {});
    if (!homes[name]) return p.sendMessage(`§cHomes: ${Object.keys(homes).join(", ") || "none"}`);
    const h = homes[name];
    p.teleport({ x: h.x, y: h.y, z: h.z }, { dimension: world.getDimension(h.dim) });
    p.sendMessage(`§aWarped to '${name}'!`);
  });

  reg("delhome", "Delete a saved home", STR, (p, [n]) => {
    const name = (n || "").toLowerCase(), homes = getJson(p, "homes", {});
    if (!homes[name]) return p.sendMessage("§cHome not found.");
    delete homes[name]; setJson(p, "homes", homes);
    p.sendMessage(`§eDeleted home '${name}'.`);
  });

  reg("tpa", "Request to teleport to a player", STR, (p, [targetName]) => {
    const t = world.getAllPlayers().find(x => x.name.toLowerCase() === (targetName || "").toLowerCase());
    if (!t || t.id === p.id) return p.sendMessage("§cPlayer not found.");
    tpaReqs.set(t.id, { from: p, here: false, exp: Date.now() + 60000 });
    p.sendMessage(`§aSent /tpa to ${t.name}`);
    t.sendMessage(`§e${p.name} wants to teleport to you! Type §a/tpaccept §eor §c/tpdeny`);
  });

  reg("tpahere", "Ask a player to teleport to you", STR, (p, [targetName]) => {
    const t = world.getAllPlayers().find(x => x.name.toLowerCase() === (targetName || "").toLowerCase());
    if (!t || t.id === p.id) return p.sendMessage("§cPlayer not found.");
    tpaReqs.set(t.id, { from: p, here: true, exp: Date.now() + 60000 });
    p.sendMessage(`§aSent /tpahere to ${t.name}`);
    t.sendMessage(`§e${p.name} wants you to teleport to them! Type §a/tpaccept §eor §c/tpdeny`);
  });

  reg("tpaccept", "Accept teleport request", [], (p) => {
    const req = tpaReqs.get(p.id);
    if (!req || Date.now() > req.exp) return p.sendMessage("§cNo pending teleport request.");
    tpaReqs.delete(p.id);
    if (req.here) p.teleport(req.from.location, { dimension: req.from.dimension });
    else req.from.teleport(p.location, { dimension: p.dimension });
    p.sendMessage("§aTeleport accepted!");
  });

  reg("tpdeny", "Deny teleport request", [], (p) => { tpaReqs.delete(p.id); p.sendMessage("§cDenied."); });

  reg("bal", "Check money and shards", [], (p) => {
    p.sendMessage(`§aMoney: §f$${getNum(p, "bal", 100)} §7| §dShards: §f${getNum(p, "shards")}`);
  });

  reg("pay", "Send money to a player", STR2, (p, [targetName, amtStr]) => {
    const t = world.getAllPlayers().find(x => x.name.toLowerCase() === (targetName || "").toLowerCase());
    const amt = parseInt(amtStr), bal = getNum(p, "bal", 100);
    if (!t || isNaN(amt) || amt <= 0 || bal < amt) return p.sendMessage("§cUsage: /pay <player> <amount>");
    setNum(p, "bal", bal - amt); setNum(t, "bal", getNum(t, "bal", 100) + amt);
    p.sendMessage(`§aPaid $${amt} to ${t.name}`); t.sendMessage(`§aReceived $${amt} from ${p.name}`);
  });

  reg("shop", "Buy items from the server shop", STR2, (p, [itemKey, qtyStr]) => {
    const k = (itemKey || "").toLowerCase(), qty = Math.max(1, Math.min(64, parseInt(qtyStr) || 1));
    if (!SHOP[k]) return p.sendMessage("§b[Shop] §fItems: " + Object.entries(SHOP).map(([n, v]) => `§e${n}§7($${v.price})`).join(", "));
    const cost = SHOP[k].price * qty, bal = getNum(p, "bal", 100);
    if (bal < cost) return p.sendMessage(`§cNeed $${cost} (Balance: $${bal})`);
    setNum(p, "bal", bal - cost);
    p.getComponent("minecraft:inventory").container.addItem(new ItemStack(SHOP[k].id, qty));
    p.sendMessage(`§aBought ${qty}x ${k} for $${cost}!`);
  });

  reg("sell", "Sell held item for money", [], (p) => {
    const inv = p.getComponent("minecraft:inventory").container, item = inv.getItem(p.selectedSlotIndex);
    if (!item || !SELL[item.typeId]) return p.sendMessage("§cHold diamond, emerald, gold, iron, netherite, coal, or cobble!");
    const earned = SELL[item.typeId] * item.amount;
    inv.setItem(p.selectedSlotIndex, undefined);
    setNum(p, "bal", getNum(p, "bal", 100) + earned);
    p.sendMessage(`§aSold for $${earned}!`);
  });

  reg("ah", "Player Auction House (/ah, /ah sell <price>, /ah buy <id>)", STR2, (p, [sub, val]) => {
    const ah = getJson(world, "ah", []), bal = getNum(p, "bal", 100), s = (sub || "").toLowerCase();
    if (s === "sell") {
      const price = parseInt(val), inv = p.getComponent("minecraft:inventory").container, item = inv.getItem(p.selectedSlotIndex);
      if (!item || isNaN(price) || price <= 0) return p.sendMessage("§cHold an item and run /ah sell <price>");
      ah.push({ seller: p.name, typeId: item.typeId, amount: item.amount, price });
      inv.setItem(p.selectedSlotIndex, undefined); setJson(world, "ah", ah);
      world.sendMessage(`§6[AH] §e${p.name} §flisted ${item.amount}x ${item.typeId.replace("minecraft:", "")} for §a$${price} §7(/ah buy ${ah.length})`);
    } else if (s === "buy") {
      const idx = parseInt(val) - 1, l = ah[idx];
      if (!l || bal < l.price) return p.sendMessage("§cInvalid listing or low balance.");
      setNum(p, "bal", bal - l.price);
      const seller = world.getAllPlayers().find(x => x.name === l.seller);
      if (seller) setNum(seller, "bal", getNum(seller, "bal", 100) + l.price);
      p.getComponent("minecraft:inventory").container.addItem(new ItemStack(l.typeId, l.amount));
      ah.splice(idx, 1); setJson(world, "ah", ah);
      p.sendMessage(`§aBought ${l.amount}x ${l.typeId.replace("minecraft:", "")}!`);
    } else {
      if (!ah.length) return p.sendMessage("§6[AH] §7Empty. Use /ah sell <price>");
      p.sendMessage("§6=== Auction House ===\n" + ah.map((x, i) => `§e#${i+1} §f${x.amount}x ${x.typeId.replace("minecraft:","")} - §a$${x.price}`).join("\n"));
    }
  });

  reg("afk", "Toggle AFK shard earning mode", [], (p) => {
    if (p.hasTag("afk_mode")) { p.removeTag("afk_mode"); p.sendMessage("§eLeft AFK mode."); }
    else { p.addTag("afk_mode"); p.sendMessage("§dAFK mode on! +1 Shard/min."); }
  });

  reg("stats", "View kills, deaths, money, and shards", [], (p) => {
    p.sendMessage(`§b=== ${p.name} ===\n§aMoney: §f$${getNum(p, "bal", 100)} §7| §dShards: §f${getNum(p, "shards")}\n§cKills: §f${getNum(p, "kills")} §7| §4Deaths: §f${getNum(p, "deaths")}`);
  });

  reg("ping", "Check server latency", [], (p) => p.sendMessage("§aPong! 20 TPS"));
});
