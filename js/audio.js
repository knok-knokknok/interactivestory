export class Sound{
 constructor(){this.music=new Audio(new URL('../assets/audio/evening.wav?v=20261212-panels-v16',import.meta.url));this.music.loop=true;this.music.volume=.12;this.effect=new Audio(new URL('../assets/audio/page.wav?v=20261212-panels-v16',import.meta.url));this.effect.volume=.12;this.settings={};this.silent=false;this.hidden=false;this.error=false;document.addEventListener('visibilitychange',()=>{this.hidden=document.hidden;this.sync();});}
 async sync(){if(this.settings.music&&!this.silent&&!this.hidden){try{await this.music.play();this.error=false;}catch{this.error=true;}}else this.music.pause();}
 set(settings){this.settings=settings;this.sync();}
 mute(value){this.silent=value;if(value){this.effect.pause();this.effect.currentTime=0;}this.sync();}
 page(){if(this.settings.sfx&&!this.silent&&!this.hidden){this.effect.currentTime=0;this.effect.play().catch(()=>{});}}
}
