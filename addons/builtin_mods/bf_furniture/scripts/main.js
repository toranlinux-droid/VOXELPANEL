import { world, system, CommandPermissionLevel } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
system.beforeEvents.startup.subscribe(({customCommandRegistry})=>{
  customCommandRegistry.registerCommand({name:"bf:furniture",description:"Furniture UI",permissionLevel:CommandPermissionLevel.Any},o=>{
    const p=o.sourceEntity; if(!p) return;
    system.run(async()=>{
      const f=new ActionFormData().title("Furniture").button("Oak Chair").button("Quartz Table").button("Floor Lamp").button("Fireplace");
      const r=await f.show(p); if(r.canceled) return;
      const d=p.getViewDirection(),x=Math.floor(p.location.x+d.x*2),y=Math.floor(p.location.y),z=Math.floor(p.location.z+d.z*2),dim=p.dimension;
      if(r.selection===0){dim.runCommand(`setblock ${x} ${y} ${z} oak_stairs`);dim.runCommand(`summon minecart ${x+0.5} ${y+0.1} ${z+0.5}`);}
      else if(r.selection===1) dim.runCommand(`fill ${x-1} ${y} ${z} ${x+1} ${y} ${z} quartz_slab["top_slot_bit"=true]`);
      else if(r.selection===2){dim.runCommand(`setblock ${x} ${y} ${z} end_rod`);dim.runCommand(`setblock ${x} ${y+1} ${z} shroomlight`);}
      else if(r.selection===3){dim.runCommand(`fill ${x-1} ${y} ${z} ${x+1} ${y+2} ${z} bricks`);dim.runCommand(`setblock ${x} ${y} ${z} campfire`);}
    });
  });
});
