import { world, system } from "@minecraft/server";
system.runInterval(()=>{for(const p of world.getAllPlayers()){if(p.isSleeping){world.setTimeOfDay(1000);world.sendMessage(`§e[Sleep] §f${p.name} slept — skipping night!`);break;}}},60);
