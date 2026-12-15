import { world, system, CommandPermissionLevel } from "@minecraft/server";
const getC=()=>{try{return JSON.parse(world.getDynamicProperty("claims")||"[]")}catch{return[]}};
system.beforeEvents.startup.subscribe(({customCommandRegistry})=>{
  customCommandRegistry.registerCommand({name:"bf:claim",description:"Claim land",permissionLevel:CommandPermissionLevel.Any},o=>{
    const p=o.sourceEntity; if(p) system.run(()=>{const c=getC();c.push({owner:p.name,x:Math.floor(p.location.x),z:Math.floor(p.location.z),dim:p.dimension.id});world.setDynamicProperty("claims",JSON.stringify(c));p.sendMessage("§a[Claim] §fClaimed 32x32 area!");});
  });
});
world.beforeEvents.playerBreakBlock.subscribe(e=>{
  const c=getC().find(x=>x.dim===e.block.dimension.id&&Math.abs(e.block.location.x-x.x){
  const atk=e.damageSource?.damagingEntity,t=e.hurtEntity; if(!atk||atk.typeId!=="minecraft:player") return;
  const hp=t.getComponent("minecraft:health"); if(hp) atk.onScreenDisplay.setActionBar(`§c♥ ${t.typeId.replace("minecraft:","")} §f${Math.max(0,Math.ceil(hp.currentValue))}/${hp.effectiveMax} HP`);
});
