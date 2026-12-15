import { world, system } from "@minecraft/server";
world.afterEvents.playerBreakBlock.subscribe(e=>{
  const p=e.player,id=e.brokenBlockPermutation.type.id; if(!p.isSneaking||!id.endsWith("_log")) return;
  const dim=p.dimension,loc=e.block.location;
  system.run(()=>{for(let y=1;y{
  const p=e.deadEntity; if(p.typeId!=="minecraft:player") return;
  const x=Math.floor(p.location.x),y=Math.floor(p.location.y),z=Math.floor(p.location.z),dim=p.dimension;
  system.run(()=>{try{dim.runCommand(`setblock ${x} ${y} ${z} chest`);p.sendMessage(`§e[Grave] §fDied at §bX:${x} Y:${y} Z:${z}`);}catch{}});
});
