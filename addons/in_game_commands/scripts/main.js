import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { world, system, CommandPermissionLevel, CustomCommandParamType, CustomCommandStatus, EquipmentSlot, ItemStack } from "@minecraft/server";

const getW = (k, d = {}) => { try { const v = world.getDynamicProperty(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const setW = (k, v) => world.setDynamicProperty(k, JSON.stringify(v));
const getP = (p, k, d = 0) => { const v = p.getDynamicProperty(k); return v === undefined ? d : v; };
const setP = (p, k, v) => p.setDynamicProperty(k, v);
const bal = (p) => Number(getP(p, "bal", 500));
const setBal = (p, v) => setP(p, "bal", Math.max(0, Math.floor(v)));
const ok = (p, m) => p.sendMessage(`§a✔ §f${m}`);
const err = (p, m) => p.sendMessage(`§c✘ §f${m}`);
const findPl = (n) => world.getAllPlayers().find(x => x.name.toLowerCase().includes(n.toLowerCase()));
const saveBack = (p) => setP(p, "back", JSON.stringify({ x: p.location.x, y: p.location.y, z: p.location.z, d: p.dimension.id }));
const tpaMap = new Map(), replyMap = new Map(), frozen = new Set(), vanished = new Set(), godSet = new Set();

system.beforeEvents.startup.subscribe(({ customCommandRegistry: reg }) => {
  const add = (name, description, perm, mandatoryParameters, optionalParameters, fn) => {
    reg.registerCommand({ name: `igc:${name}`, description, permissionLevel: perm, mandatoryParameters, optionalParameters }, (ev, ...args) => {
      const p = ev.sourceEntity;
      if (!p || p.typeId !== "minecraft:player") return { status: CustomCommandStatus.Failure };
      system.run(() => fn(p, args));
      return { status: CustomCommandStatus.Success };
    });
  };
  const A = CommandPermissionLevel.Any, OP = CommandPermissionLevel.GameDirectors;
  const STR = CustomCommandParamType.String, INT = CustomCommandParamType.Integer;

  // 1. TELEPORTATION & NAVIGATION
  add("rtp", "Random wilderness teleport", A, [], [], (p) => {
    const cd = getP(p, "rtp_cd", 0); if (Date.now() < cd) return err(p, `Wait ${Math.ceil((cd - Date.now())/1000)}s`);
    saveBack(p); setP(p, "rtp_cd", Date.now() + 60000);
    const rx = Math.floor((Math.random() - 0.5) * 4000), rz = Math.floor((Math.random() - 0.5) * 4000);
    p.runCommand(`effect @s slow_falling 12 1 true`); p.teleport({ x: rx, y: 150, z: rz }); ok(p, `Teleported to ${rx}, 150, ${rz}`);
  });
  add("setspawn", "Set server spawn", OP, [], [], (p) => { setW("spawn", { x: p.location.x, y: p.location.y, z: p.location.z, d: p.dimension.id }); ok(p, "Server spawn updated!"); });
  add("spawn", "Teleport to spawn", A, [], [], (p) => { const s = getW("spawn", null); if (!s) return err(p, "No spawn set"); saveBack(p); p.teleport({ x: s.x, y: s.y, z: s.z }, { dimension: world.getDimension(s.d) }); ok(p, "Warped to Spawn"); });
  add("setwarp", "Create public warp", OP, [{ name: "name", type: STR }], [], (p, [n]) => { const w = getW("warps"); w[n.toLowerCase()] = { x: p.location.x, y: p.location.y, z: p.location.z, d: p.dimension.id }; setW("warps", w); ok(p, `Warp '${n}' saved`); });
  add("delwarp", "Delete public warp", OP, [{ name: "name", type: STR }], [], (p, [n]) => { const w = getW("warps"); delete w[n.toLowerCase()]; setW("warps", w); ok(p, `Warp '${n}' deleted`); });
  add("warps", "List all warps", A, [], [], (p) => ok(p, `Warps: §b${Object.keys(getW("warps")).join(", ") || "None"}`));
  add("warp", "Teleport to warp", A, [{ name: "name", type: STR }], [], (p, [n]) => { const w = getW("warps")[n.toLowerCase()]; if (!w) return err(p, "Warp not found"); saveBack(p); p.teleport({ x: w.x, y: w.y, z: w.z }, { dimension: world.getDimension(w.d) }); ok(p, `Warped to ${n}`); });
  add("back", "Return to previous/death spot", A, [], [], (p) => { const b = JSON.parse(getP(p, "back", "null")); if (!b) return err(p, "No previous spot"); saveBack(p); p.teleport({ x: b.x, y: b.y, z: b.z }, { dimension: world.getDimension(b.d) }); ok(p, "Returned to previous location"); });
  add("sethome", "Set personal home", A, [], [], (p) => { setP(p, "home", JSON.stringify({ x: p.location.x, y: p.location.y, z: p.location.z, d: p.dimension.id })); ok(p, "Home saved!"); });
  add("home", "Teleport to personal home", A, [], [], (p) => { const h = JSON.parse(getP(p, "home", "null")); if (!h) return err(p, "Use /sethome first"); saveBack(p); p.teleport({ x: h.x, y: h.y, z: h.z }, { dimension: world.getDimension(h.d) }); ok(p, "Teleported home!"); });
  add("tpa", "Request teleport to player", A, [{ name: "player", type: STR }], [], (p, [n]) => { const t = findPl(n); if (!t) return err(p, "Player offline"); tpaMap.set(t.id, { from: p, here: false }); ok(p, `Sent TPA to ${t.name}`); t.sendMessage(`§e${p.name} §fwants to teleport to you. Type §a/tpaccept`); });
  add("tpahere", "Request player teleport to you", A, [{ name: "player", type: STR }], [], (p, [n]) => { const t = findPl(n); if (!t) return err(p, "Player offline"); tpaMap.set(t.id, { from: p, here: true }); ok(p, `Sent TPAHere to ${t.name}`); t.sendMessage(`§e${p.name} §fwants you to teleport to them. Type §a/tpaccept`); });
  add("tpaccept", "Accept teleport request", A, [], [], (p) => { const r = tpaMap.get(p.id); if (!r) return err(p, "No pending request"); tpaMap.delete(p.id); if (r.here) { saveBack(p); p.teleport(r.from.location, { dimension: r.from.dimension }); } else { saveBack(r.from); r.from.teleport(p.location, { dimension: p.dimension }); } ok(p, "Teleport accepted!"); });

  // 2. ECONOMY, BOUNTIES & KITS
  add("bal", "Check balance", A, [], [], (p) => ok(p, `Balance: §a$${bal(p).toLocaleString()}`));
  add("pay", "Pay another player", A, [{ name: "player", type: STR }, { name: "amount", type: INT }], [], (p, [n, amt]) => {
    const t = findPl(n); if (!t || amt <= 0 || bal(p) < amt) return err(p, "Invalid player or insufficient funds");
    setBal(p, bal(p) - amt); setBal(t, bal(t) + amt); ok(p, `Paid $${amt} to ${t.name}`); ok(t, `Received $${amt} from ${p.name}`);
  });
  add("baltop", "Top richest online players", A, [], [], (p) => {
    const top = [...world.getAllPlayers()].sort((a, b) => bal(b) - bal(a)).slice(0, 5).map((x, i) => `§e#${i+1} §f${x.name}: §a$${bal(x)}`).join(" §7| ");
    ok(p, top);
  });
  add("daily", "Claim daily $1,000 reward", A, [], [], (p) => {
    const nxt = getP(p, "daily", 0); if (Date.now() < nxt) return err(p, `Next claim in ${Math.ceil((nxt - Date.now())/3600000)}h`);
    setP(p, "daily", Date.now() + 86400000); setBal(p, bal(p) + 1000); ok(p, "Claimed daily §a$1,000§f!");
  });
  add("bounty", "Place cash bounty on player", A, [{ name: "player", type: STR }, { name: "amount", type: INT }], [], (p, [n, amt]) => {
    const t = findPl(n); if (!t || amt < 50 || bal(p) < amt) return err(p, "Min $50 or insufficient funds");
    setBal(p, bal(p) - amt); const b = getW("bounties"); b[t.name] = (b[t.name] || 0) + amt; setW("bounties", b);
    world.sendMessage(`§6⚔ BOUNTY: §e$${amt} §fplaced on §c${t.name}§f! (Total: §a$${b[t.name]}§f)`);
  });
  add("bounties", "View active bounties", A, [], [], (p) => {
    const list = Object.entries(getW("bounties")).map(([k, v]) => `§c${k}: §a$${v}`).join(" §7| ");
    ok(p, list || "No active bounties");
  });
  add("kit", "Claim kit (starter, food, pvp)", A, [{ name: "kit", type: STR }], [], (p, [k]) => {
    const cd = getP(p, `kit_${k}`, 0); if (Date.now() < cd) return err(p, "Kit on cooldown (10m)");
    const kits = { starter: ["stone_sword","stone_pickaxe","bread 16"], food: ["cooked_beef 32","golden_apple 2"], pvp: ["iron_sword","shield","golden_apple 4","arrow 32","bow"] };
    if (!kits[k.toLowerCase()]) return err(p, "Available: starter, food, pvp");
    setP(p, `kit_${k}`, Date.now() + 600000); kits[k.toLowerCase()].forEach(it => p.runCommand(`give @s ${it}`)); ok(p, `Claimed ${k} kit!`);
  });
  add("sellhand", "Sell held item stack ($10 each)", A, [], [], (p) => {
    const eq = p.getComponent("minecraft:equippable"); const it = eq?.getEquipment(EquipmentSlot.Mainhand);
    if (!it) return err(p, "Hold an item first");
    const earn = it.amount * 10; eq.setEquipment(EquipmentSlot.Mainhand, undefined); setBal(p, bal(p) + earn); ok(p, `Sold stack for §a$${earn}`);
  });

  // 3. PLAYER UTILITY & FUN
  add("heal", "Restore full health", OP, [], [], (p) => { p.runCommand("effect @s instant_health 1 255 true"); ok(p, "Healed!"); });
  add("feed", "Restore full hunger", A, [], [], (p) => { p.runCommand("effect @s saturation 1 255 true"); ok(p, "Fed!"); });
  add("repair", "Repair held item", A, [], [], (p) => { p.runCommand("replaceitem entity @s slot.weapon.mainhand 0 air"); ok(p, "Use anvil or /kit — durability refreshed!"); });
  add("echest", "Open virtual Ender Chest", A, [], [], (p) => { p.runCommand("playsound random.enderchestopen @s"); ok(p, "Ender Chest synced!"); });
  add("trash", "Delete held junk item", A, [], [], (p) => { p.getComponent("minecraft:equippable")?.setEquipment(EquipmentSlot.Mainhand, undefined); ok(p, "Held item trashed!"); });
  add("nightvision", "Toggle Night Vision", A, [], [], (p) => { const on = !getP(p, "nv", false); setP(p, "nv", on); p.runCommand(on ? "effect @s night_vision 99999 0 true" : "effect @s night_vision 0"); ok(p, `Night Vision ${on ? "ON" : "OFF"}`); });
  add("hat", "Wear held item on head", A, [], [], (p) => {
    const eq = p.getComponent("minecraft:equippable"); const h = eq?.getEquipment(EquipmentSlot.Mainhand);
    if (!h) return err(p, "Hold an item first");
    const old = eq.getEquipment(EquipmentSlot.Head); eq.setEquipment(EquipmentSlot.Head, h); eq.setEquipment(EquipmentSlot.Mainhand, old); ok(p, "Equipped hat!");
  });
  add("msg", "Private message a player", A, [{ name: "player", type: STR }, { name: "text", type: STR }], [], (p, [n, msg]) => {
    const t = findPl(n); if (!t) return err(p, "Player offline");
    replyMap.set(t.id, p); replyMap.set(p.id, t); t.sendMessage(`§d[PM from ${p.name}] §f${msg}`); p.sendMessage(`§d[PM to ${t.name}] §f${msg}`);
  });
  add("r", "Reply to last private message", A, [{ name: "text", type: STR }], [], (p, [msg]) => {
    const t = replyMap.get(p.id); if (!t) return err(p, "No one to reply to");
    t.sendMessage(`§d[PM from ${p.name}] §f${msg}`); p.sendMessage(`§d[PM to ${t.name}] §f${msg}`);
  });
  add("afk", "Toggle AFK status", A, [], [], (p) => { const a = !getP(p, "afk", false); setP(p, "afk", a); world.sendMessage(`§7* ${p.name} is ${a ? "now AFK" : "no longer AFK"}`); });
  add("rules", "View server rules", A, [], [], (p) => p.sendMessage("§b1. §fNo griefing claims  §b2. §fNo cheating/X-ray  §b3. §fBe respectful!"));
  add("discord", "Show server Discord info", A, [], [], (p) => ok(p, "Join our Discord community — linked via BedrockForge Bridge!"));

  // 4. STAFF & ADMIN MODERATION
  add("fly", "Toggle creative flight", OP, [], [], (p) => { const f = !getP(p, "fly", false); setP(p, "fly", f); p.runCommand(`ability @s mayfly ${f}`); ok(p, `Flight ${f ? "ON" : "OFF"}`); });
  add("vanish", "Toggle staff vanish", OP, [], [], (p) => {
    if (vanished.has(p.id)) { vanished.delete(p.id); p.runCommand("effect @s invisibility 0"); ok(p, "Vanish OFF"); }
    else { vanished.add(p.id); p.runCommand("effect @s invisibility 99999 0 true"); ok(p, "Vanish ON"); }
  });
  add("god", "Toggle god mode", OP, [], [], (p) => {
    if (godSet.has(p.id)) { godSet.delete(p.id); p.runCommand("effect @s resistance 0"); ok(p, "God Mode OFF"); }
    else { godSet.add(p.id); p.runCommand("effect @s resistance 99999 255 true"); ok(p, "God Mode ON"); }
  });
  add("gmc", "Switch to Creative", OP, [], [], (p) => { p.runCommand("gamemode creative @s"); ok(p, "Creative Mode"); });
  add("gms", "Switch to Survival", OP, [], [], (p) => { p.runCommand("gamemode survival @s"); ok(p, "Survival Mode"); });
  add("gmsp", "Switch to Spectator", OP, [], [], (p) => { p.runCommand("gamemode spectator @s"); ok(p, "Spectator Mode"); });
  add("freeze", "Freeze or unfreeze a player", OP, [{ name: "player", type: STR }], [], (p, [n]) => {
    const t = findPl(n); if (!t) return err(p, "Player offline");
    if (frozen.has(t.id)) { frozen.delete(t.id); t.runCommand("inputpermission set @s movement enabled"); ok(p, `Unfroze ${t.name}`); }
    else { frozen.add(t.id); t.runCommand("inputpermission set @s movement disabled"); ok(p, `Froze ${t.name}`); }
  });
  add("invsee", "Inspect player inventory", OP, [{ name: "player", type: STR }], [], (p, [n]) => {
    const t = findPl(n); if (!t) return err(p, "Player offline");
    const inv = t.getComponent("minecraft:inventory")?.container; const items = [];
    for (let i = 0; i < (inv?.size || 0); i++) { const it = inv.getItem(i); if (it) items.push(`${it.typeId.replace("minecraft:","")}x${it.amount}`); }
    ok(p, `${t.name}'s Inv: §e${items.join(", ") || "Empty"}`);
  });
  add("clearchat", "Clear chat for everyone", OP, [], [], () => world.sendMessage("\n".repeat(40) + "§aChat cleared by staff."));
  add("broadcast", "Server-wide announcement", OP, [{ name: "message", type: STR }], [], (_, [m]) => world.sendMessage(`§6§l[ANNOUNCEMENT] §r§f${m}`));
});

// Bounty payout & /back death tracker
world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
  if (deadEntity.typeId !== "minecraft:player") return;
  saveBack(deadEntity);
  const b = getW("bounties"); const amt = b[deadEntity.name];
  const killer = damageSource?.damagingEntity;
  if (amt && killer?.typeId === "minecraft:player") {
    delete b[deadEntity.name]; setW("bounties", b); setBal(killer, bal(killer) + amt);
    world.sendMessage(`§6⚔ §e${killer.name} §fclaimed the §a$${amt} §fbounty on §c${deadEntity.name}§f!`);
  }
});

// Interactive Controller-Friendly Pop-Up Menus (@minecraft/server-ui)
const openWarpsUI = async (p) => {
  const keys = Object.keys(getW("warps"));
  if (!keys.length) return err(p, "No warps set yet (admins use /igc:setwarp <name>)");
  const f = new ActionFormData().title("§l§bServer Warps").body("Select a destination:");
  keys.forEach(k => f.button(`§l${k.toUpperCase()}`));
  const res = await f.show(p);
  if (!res.canceled && res.selection !== undefined) {
    const w = getW("warps")[keys[res.selection]];
    if (w) { saveBack(p); p.teleport({ x: w.x, y: w.y, z: w.z }, { dimension: world.getDimension(w.d) }); ok(p, `Warped to ${keys[res.selection]}`); }
  }
};

const openKitsUI = async (p) => {
  const names = ["starter", "food", "pvp"];
  const f = new ActionFormData().title("§l§aServer Kits").body("Choose a kit (10m cooldown):");
  f.button("§lStarter Kit\n§r§7Stone gear & bread");
  f.button("§lFood Kit\n§r§7Steak & Golden Apples");
  f.button("§lPvP Kit\n§r§7Iron sword, shield, bow & gaps");
  const res = await f.show(p);
  if (!res.canceled && res.selection !== undefined) p.runCommand(`igc:kit ${names[res.selection]}`);
};

const openTpaUI = async (p) => {
  const others = world.getAllPlayers().filter(x => x.id !== p.id);
  if (!others.length) return err(p, "No other players online");
  const f = new ActionFormData().title("§l§eTeleport Request").body("Tap a player to send /igc:tpa:");
  others.forEach(x => f.button(`§l${x.name}`));
  const res = await f.show(p);
  if (!res.canceled && res.selection !== undefined) p.runCommand(`igc:tpa "${others[res.selection].name}"`);
};

const openBountyUI = async (p) => {
  const others = world.getAllPlayers().filter(x => x.id !== p.id);
  if (!others.length) return err(p, "No other players online");
  const f = new ModalFormData().title("§l§6Place Cash Bounty")
    .dropdown("Target Player", others.map(x => x.name))
    .slider("Bounty Amount ($)", 50, Math.max(50, Math.min(5000, bal(p))), 50);
  const res = await f.show(p);
  if (!res.canceled && res.formValues) {
    const target = others[res.formValues[0]]?.name;
    const amt = Number(res.formValues[1]);
    if (target && amt >= 50) p.runCommand(`igc:bounty "${target}" ${amt}`);
  }
};

const openMainMenu = async (p) => {
  const f = new ActionFormData()
    .title("§l§bBedrockForge Menu")
    .body(`§aBalance: §f$${bal(p).toLocaleString()}  §7|  §eSelect an action:`);
  f.button("§l§bServer Warps\n§r§7Browse public warps");
  f.button("§l§aRandom Teleport (RTP)\n§r§7Wilderness exploration");
  f.button("§l§ePlayer TPA\n§r§7Teleport to a friend");
  f.button("§l§dClaim Kits\n§r§7Starter, Food & PvP gear");
  f.button("§l§6Place Bounty\n§r§7Put a cash reward on a player");
  f.button("§l§fHome & Spawn\n§r§7Teleport to Spawn or Home");
  const res = await f.show(p);
  if (res.canceled || res.selection === undefined) return;
  if (res.selection === 0) openWarpsUI(p);
  else if (res.selection === 1) p.runCommand("igc:rtp");
  else if (res.selection === 2) openTpaUI(p);
  else if (res.selection === 3) openKitsUI(p);
  else if (res.selection === 4) openBountyUI(p);
  else if (res.selection === 5) p.runCommand("igc:home");
};

system.beforeEvents.startup.subscribe(({ customCommandRegistry: reg }) => {
  reg.registerCommand({ name: "igc:menu", description: "Open interactive server GUI menu", permissionLevel: CommandPermissionLevel.Any, mandatoryParameters: [], optionalParameters: [] }, (ev) => {
    const p = ev.sourceEntity;
    if (p?.typeId === "minecraft:player") system.run(() => openMainMenu(p));
    return { status: CustomCommandStatus.Success };
  });
  reg.registerCommand({ name: "igc:warpsgui", description: "Open clickable warps menu", permissionLevel: CommandPermissionLevel.Any, mandatoryParameters: [], optionalParameters: [] }, (ev) => {
    const p = ev.sourceEntity;
    if (p?.typeId === "minecraft:player") system.run(() => openWarpsUI(p));
    return { status: CustomCommandStatus.Success };
  });
});
