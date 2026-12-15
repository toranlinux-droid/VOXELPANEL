import { world, system } from "@minecraft/server";
const ORES=new Set(["minecraft:coal_ore","minecraft:iron_ore","minecraft:gold_ore","minecraft:diamond_ore","minecraft:emerald_ore","minecraft:redstone_ore","minecraft:lapis_ore","minecraft:ancient_debris"]);
world.afterEvents.playerBreakBlock.subscribe(e=>{
  const p=e.player,id=e.brokenBlockPermutation.type.id; if(!p.isSneaking||!ORES.has(id)) return;
  const dim=p.dimension,vis=new Set(),q=Array.of(e.block.location);
  system.run(()=>{let c=0;while(q.length&&c<24){const cur=q.shift(),k=`${cur.x},${cur.y},${cur.z}`;if(vis.has(k))continue;vis.add(k);const b=dim.getBlock(cur);if(b&&b.typeId===id||c===0){if(c>0)dim.runCommand(`setblock ${cur.x} ${cur.y} ${cur.z} air destroy`);c++;for(const dx of Array.of(-1,0,1))for(const dy of Array.of(-1,0,1))for(const dz of Array.of(-1,0,1))q.push({x:cur.x+dx,y:cur.y+dy,z:cur.z+dz});}}});
});
