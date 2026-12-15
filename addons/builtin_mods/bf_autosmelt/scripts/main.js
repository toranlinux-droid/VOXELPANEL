import { world, system, ItemStack } from "@minecraft/server";
const MAP={"minecraft:iron_ore":"minecraft:iron_ingot","minecraft:gold_ore":"minecraft:gold_ingot","minecraft:copper_ore":"minecraft:copper_ingot"};
world.afterEvents.playerBreakBlock.subscribe(e=>{
  const id=e.brokenBlockPermutation.type.id; if(!e.player.isSneaking||!MAP[id]) return;
  const l=e.block.location,dim=e.block.dimension;
  system.run(()=>{dim.runCommand(`kill @e[type=item,x=${l.x},y=${l.y},z=${l.z},r=2]`);dim.spawnItem(new ItemStack(MAP[id],1),{x:l.x+0.5,y:l.y+0.5,z:l.z+0.5});});
});
